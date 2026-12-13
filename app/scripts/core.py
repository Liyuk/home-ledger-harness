#!/usr/bin/env python3
"""Core data loader, rollup engine, and $0.00 reconciliation validator for Home Ledger Harness."""

from __future__ import annotations

import argparse
import json
import sys
from collections import defaultdict
from pathlib import Path
from typing import Any

PROJECT_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_DATA_DIR = PROJECT_ROOT / "data"
DEMO_DATA_DIR = PROJECT_ROOT / "demo_data"


def resolve_data_dir(demo: bool = False, data_dir: Path | None = None) -> tuple[Path, bool]:
    """Resolve active data directory. Falls back to demo_data/ if data/ does not exist."""
    if data_dir is not None:
        resolved = Path(data_dir)
        return resolved, (resolved.resolve() == DEMO_DATA_DIR.resolve())
    if demo or not DEFAULT_DATA_DIR.exists():
        return DEMO_DATA_DIR, True
    return DEFAULT_DATA_DIR, False


def _read_json(path: Path) -> Any:
    with path.open("r", encoding="utf-8") as f:
        return json.load(f)


def load_household_config(data_dir: Path | None = None, demo: bool = False) -> dict[str, Any]:
    d, _ = resolve_data_dir(demo=demo, data_dir=data_dir)
    return _read_json(d / "household_config.json")


def load_base_costs(data_dir: Path | None = None, demo: bool = False) -> dict[str, Any]:
    d, _ = resolve_data_dir(demo=demo, data_dir=data_dir)
    return _read_json(d / "base_costs.json")


def load_assets_liabilities(data_dir: Path | None = None, demo: bool = False) -> dict[str, Any]:
    d, _ = resolve_data_dir(demo=demo, data_dir=data_dir)
    path = d / "assets_liabilities.json"
    if not path.exists():
        return {"updated_at": None, "items": []}
    return _read_json(path)


def load_whitelist_prices(
    month: str | None = None,
    data_dir: Path | None = None,
    demo: bool = False,
) -> dict[str, Any]:
    d, _ = resolve_data_dir(demo=demo, data_dir=data_dir)
    raw = _read_json(d / "whitelist_prices.json")
    snapshots = raw.get("snapshots", [])
    target_month = month or raw.get("active_month")
    selected = None
    if target_month:
        for snap in snapshots:
            if snap.get("month") == target_month:
                selected = snap
                break
    if selected is None and snapshots:
        selected = sorted(snapshots, key=lambda s: s.get("month", ""))[-1]

    result = dict(raw)
    result["active_snapshot_month"] = selected.get("month") if selected else None
    result["skus"] = selected.get("skus", []) if selected else []
    return result


def load_receipts(data_dir: Path | None = None, demo: bool = False) -> list[dict[str, Any]]:
    d, _ = resolve_data_dir(demo=demo, data_dir=data_dir)
    receipts_dir = d / "receipts"
    receipts: list[dict[str, Any]] = []
    if not receipts_dir.exists():
        return receipts
    for path in sorted(receipts_dir.glob("*.json")):
        payload = _read_json(path)
        rows = payload.get("receipts", payload if isinstance(payload, list) else [])
        receipts.extend(rows)
    receipts.sort(key=lambda r: (r.get("date", ""), r.get("time", ""), r.get("image_file", "")))
    return receipts


def normalize_store(
    name: str,
    config: dict[str, Any] | None = None,
    data_dir: Path | None = None,
    demo: bool = False,
) -> str:
    cfg = config or load_household_config(data_dir=data_dir, demo=demo)
    n = name.strip()
    nl = n.lower()
    for rule in cfg.get("store_normalization_aliases", []):
        if "all_tokens" in rule:
            if all(tok in nl for tok in rule["all_tokens"]):
                return rule["canonical"]
        elif "any_tokens" in rule:
            if any(tok in nl for tok in rule["any_tokens"]):
                return rule["canonical"]
        elif rule.get("match") and rule["match"] in nl:
            return rule["canonical"]
    return n


def get_active_base_costs(
    month_str: str,
    base_costs: dict[str, Any] | None = None,
    data_dir: Path | None = None,
    demo: bool = False,
) -> list[dict[str, Any]]:
    """Return all base cost items active in month_str ('YYYY-MM'), applying monthly_actuals_override if present."""
    bc = base_costs or load_base_costs(data_dir=data_dir, demo=demo)
    active: list[dict[str, Any]] = []
    for item in bc.get("items", []):
        eff_from = item.get("effective_from") or "0000-00"
        eff_to = item.get("effective_to")
        if eff_from <= month_str and (eff_to is None or month_str <= eff_to):
            overrides = item.get("monthly_actuals_override")
            if isinstance(overrides, dict) and month_str in overrides:
                eff_item = dict(item)
                eff_item["monthly_amount"] = float(overrides[month_str])
                active.append(eff_item)
            else:
                active.append(item)
    return active


def _item_horizon(item: dict[str, Any]) -> str:
    h = item.get("horizon")
    if h in ("mid_term", "long_term", "mid_long_term"):
        return "mid_long_term"
    if h in ("monthly", "variable_tbd"):
        return h
    cadence = item.get("billing_cadence")
    if cadence in ("semi_annual", "annual"):
        return "mid_long_term"
    if cadence == "variable_tbd":
        return "variable_tbd"
    return "monthly"


def _item_annual_usd(item: dict[str, Any]) -> float | None:
    amt = item.get("monthly_amount")
    if amt is None:
        return None
    cadence = item.get("billing_cadence")
    billed = item.get("billed_amount")
    if cadence == "annual" and billed is not None:
        return float(billed)
    if cadence == "semi_annual" and billed is not None:
        return float(billed) * 2.0
    return float(amt) * 12.0


def summarize_base_costs(active_items: list[dict[str, Any]]) -> dict[str, Any]:
    core_monthly = 0.0
    core_annual = 0.0
    ai_monthly = 0.0
    ai_annual = 0.0
    monthly_cash_outflow = 0.0
    monthly_cash_outflow_annual = 0.0
    mid_long_term_amortized = 0.0
    mid_long_term_annual = 0.0

    by_payer: dict[str, float] = defaultdict(float)
    by_payer_annual: dict[str, float] = defaultdict(float)
    outflow_by_payer: dict[str, float] = defaultdict(float)
    mlt_by_payer: dict[str, float] = defaultdict(float)

    for item in active_items:
        amt = item.get("monthly_amount")
        if amt is None:
            continue
        amt_f = float(amt)
        ann_f = _item_annual_usd(item) or (amt_f * 12.0)
        payer = item.get("payer", "Household")
        horizon = _item_horizon(item)

        if item.get("category") == "ai_subscription":
            ai_monthly += amt_f
            ai_annual += ann_f
        else:
            core_monthly += amt_f
            core_annual += ann_f

        if horizon == "mid_long_term":
            mid_long_term_amortized += amt_f
            mid_long_term_annual += ann_f
            mlt_by_payer[payer] += amt_f
        elif horizon == "monthly":
            monthly_cash_outflow += amt_f
            monthly_cash_outflow_annual += ann_f
            outflow_by_payer[payer] += amt_f

        by_payer[payer] += amt_f
        by_payer_annual[payer] += ann_f

    total_base_amortized = monthly_cash_outflow + mid_long_term_amortized
    total_base_annual = monthly_cash_outflow_annual + mid_long_term_annual
    return {
        "core_monthly_usd": round(core_monthly, 2),
        "core_annual_usd": round(core_annual, 2),
        "ai_monthly_usd": round(ai_monthly, 2),
        "ai_annual_usd": round(ai_annual, 2),
        "monthly_cash_outflow": round(monthly_cash_outflow, 2),
        "monthly_cash_outflow_usd": round(monthly_cash_outflow, 2),
        "monthly_cash_outflow_annual_usd": round(monthly_cash_outflow_annual, 2),
        "monthly_cash_outflow_payer_usd": {k: round(v, 2) for k, v in outflow_by_payer.items()},
        "mid_long_term_amortized": round(mid_long_term_amortized, 2),
        "mid_long_term_amortized_usd": round(mid_long_term_amortized, 2),
        "mid_long_term_annual_usd": round(mid_long_term_annual, 2),
        "mid_long_term_payer_usd": {k: round(v, 2) for k, v in mlt_by_payer.items()},
        "total_base_amortized": round(total_base_amortized, 2),
        "total_base_amortized_usd": round(total_base_amortized, 2),
        "total_base_amortized_annual_usd": round(total_base_annual, 2),
        "total_monthly_usd": round(total_base_amortized, 2),
        "total_annual_usd": round(total_base_annual, 2),
        "payer_monthly_usd": {k: round(v, 2) for k, v in by_payer.items()},
        "payer_annual_usd": {k: round(v, 2) for k, v in by_payer_annual.items()},
    }


def get_receipt_durable_items(receipt: dict[str, Any], threshold: float = 95.0) -> list[dict[str, Any]]:
    if not receipt or receipt.get("status") != "active":
        return []
    items = receipt.get("items", [])
    durables = [
        it for it in items
        if float(it.get("line_total", 0) or 0) >= threshold and it.get("category") == "日用家居个护"
    ]
    if not durables:
        return []
    if len(items) == 1:
        return [{"item": durables[0], "amount": round(float(receipt.get("total", 0) or 0), 2)}]

    r_tax = float(receipt.get("tax", 0) or 0)
    r_sub = float(receipt.get("subtotal", 0) or 0)
    taxable_sum = round(
        sum(
            float(it.get("line_total", 0) or 0)
            for it in items
            if it.get("category") == "日用家居个护" and float(it.get("line_total", 0) or 0) > 0
        ),
        2,
    )
    tax_base = taxable_sum if (r_tax > 0 and taxable_sum > 0 and (r_tax / taxable_sum) <= 0.15) else r_sub
    result: list[dict[str, Any]] = []
    for it in durables:
        lt = float(it.get("line_total", 0) or 0)
        alloc_tax = round(r_tax * (lt / tax_base), 2) if (r_tax > 0 and tax_base > 0) else 0.0
        result.append({"item": it, "amount": round(lt + alloc_tax, 2)})
    return result


def get_receipt_durable_amount(receipt: dict[str, Any], threshold: float = 95.0) -> float:
    return round(sum(d["amount"] for d in get_receipt_durable_items(receipt, threshold)), 2)


def compute_monthly_rollup(
    receipts: list[dict[str, Any]],
    base_costs: dict[str, Any],
    durable_threshold: float = 95.0,
) -> dict[str, dict[str, Any]]:
    """Compute monthly cashflow rollup combining time-aware base costs and receipts."""
    months = sorted({r["date"][:7] for r in receipts if r.get("date")})
    rollups: dict[str, dict[str, Any]] = {}

    for m in months:
        m_receipts = [
            r for r in receipts
            if r.get("date", "").startswith(m) and r.get("status") in ("active", "cancelled_pair")
        ]
        active_bc = get_active_base_costs(m, base_costs)
        bc_sum = summarize_base_costs(active_bc)

        rt_spend = sum(r["total"] for r in m_receipts if r.get("scope") == "road_trip")
        daily_receipts = [r for r in m_receipts if r.get("scope") != "road_trip"]
        daily_all = sum(r["total"] for r in daily_receipts)
        durables = sum(get_receipt_durable_amount(r, durable_threshold) for r in daily_receipts)
        daily_regular = daily_all - durables

        g_spend = sum(r["total"] for r in daily_receipts if r.get("scope") == "daily_grocery")
        h_spend = sum(r["total"] for r in daily_receipts if r.get("scope") == "daily_household")
        d_spend = sum(r["total"] for r in daily_receipts if r.get("scope") == "daily_dining")

        g_durables = sum(
            get_receipt_durable_amount(r, durable_threshold)
            for r in daily_receipts if r.get("scope") == "daily_grocery"
        )
        h_durables = sum(
            get_receipt_durable_amount(r, durable_threshold)
            for r in daily_receipts if r.get("scope") == "daily_household"
        )

        rollups[m] = {
            "month": m,
            "receipt_count": len(m_receipts),
            "base_core_monthly": bc_sum["core_monthly_usd"],
            "base_ai_monthly": bc_sum["ai_monthly_usd"],
            "base_monthly_cash_outflow": bc_sum["monthly_cash_outflow"],
            "base_mid_long_term_amortized": bc_sum["mid_long_term_amortized"],
            "base_total_monthly": bc_sum["total_base_amortized"],
            "base_payer_monthly": bc_sum["payer_monthly_usd"],
            "daily_grocery": round(g_spend, 2),
            "daily_grocery_regular": round(g_spend - g_durables, 2),
            "daily_household": round(h_spend, 2),
            "daily_household_regular": round(h_spend - h_durables, 2),
            "daily_dining": round(d_spend, 2),
            "durables": round(durables, 2),
            "road_trip": round(rt_spend, 2),
            "daily_regular": round(daily_regular, 2),
            "regular_cash_outflow_total": round(bc_sum["monthly_cash_outflow"] + daily_regular, 2),
            "full_cash_outflow_total": round(bc_sum["monthly_cash_outflow"] + daily_all + rt_spend, 2),
            "regular_total": round(bc_sum["total_base_amortized"] + daily_regular, 2),
            "full_total": round(bc_sum["total_base_amortized"] + daily_all + rt_spend, 2),
        }

    return rollups


def validate_all(data_dir: Path | None = None, demo: bool = False) -> dict[str, Any]:
    d, is_demo = resolve_data_dir(demo=demo, data_dir=data_dir)
    receipts_dir = d / "receipts"
    errors: list[str] = []

    cfg = load_household_config(data_dir=d)
    if cfg.get("data_sources", {}).get("import_credit_card_statements") is not False:
        errors.append("household_config.data_sources.import_credit_card_statements must be False")
    durable_threshold = float(cfg.get("durable_big_item_threshold_usd", 95))
    if durable_threshold < 0:
        errors.append("household_config.durable_big_item_threshold_usd must be >= 0")

    bc = load_base_costs(data_dir=d)
    allowed_bc_cats = set(cfg.get("category_taxonomy", {}).get("base_cost_categories", {}).keys())
    allowed_cadences = {"monthly", "semi_annual", "annual", "variable_tbd"}
    allowed_horizons = {"monthly", "mid_long_term", "variable_tbd"}
    configured_payers = [
        p["id"] if isinstance(p, dict) else str(p).strip()
        for p in cfg.get("payers", [])
        if (isinstance(p, dict) and p.get("id")) or (isinstance(p, str) and p.strip())
    ]
    allowed_payers = set(configured_payers) if configured_payers else None
    required_bc_fields = {
        "id", "name", "category", "monthly_amount", "billing_cadence",
        "horizon", "billed_amount", "payer", "effective_from", "effective_to",
        "renewal_or_review_date", "removable_for_whatif", "notes",
    }

    seen_ids = set()
    for item in bc.get("items", []):
        missing = required_bc_fields - set(item.keys())
        if missing:
            errors.append(f"base_cost {item.get('id')} missing fields: {sorted(missing)}")
        if item.get("id") in seen_ids:
            errors.append(f"Duplicate base_cost id: {item.get('id')}")
        seen_ids.add(item.get("id"))
        if allowed_bc_cats and item.get("category") not in allowed_bc_cats:
            errors.append(f"Invalid base_cost category for {item.get('id')}: {item.get('category')}")
        if item.get("billing_cadence") not in allowed_cadences:
            errors.append(f"Invalid billing_cadence for {item.get('id')}: {item.get('billing_cadence')}")
        if item.get("horizon") not in allowed_horizons:
            errors.append(f"Invalid horizon for {item.get('id')}: {item.get('horizon')}")
        if allowed_payers and item.get("payer") not in allowed_payers:
            errors.append(f"Invalid payer for {item.get('id')}: {item.get('payer')} (allowed: {sorted(allowed_payers)})")

    as_of_month = bc.get("summary", {}).get("as_of_month") or "2026-12"
    bc_latest = summarize_base_costs(get_active_base_costs(as_of_month, bc))

    if round(bc_latest["monthly_cash_outflow"] + bc_latest["mid_long_term_amortized"], 2) != bc_latest["total_base_amortized"]:
        errors.append("Base costs invariant failed: monthly_cash_outflow + mid_long_term_amortized != total_base_amortized")
    if round(bc_latest["core_monthly_usd"] + bc_latest["ai_monthly_usd"], 2) != bc_latest["total_base_amortized"]:
        errors.append("Base costs invariant failed: core_monthly_usd + ai_monthly_usd != total_base_amortized")
    if round(sum(bc_latest["monthly_cash_outflow_payer_usd"].values()), 2) != bc_latest["monthly_cash_outflow"]:
        errors.append("Base costs invariant failed: payer monthly_cash_outflow sum mismatch")
    if round(sum(bc_latest["payer_monthly_usd"].values()), 2) != bc_latest["total_base_amortized"]:
        errors.append("Base costs invariant failed: payer total_base_amortized sum mismatch")

    bc_summary = bc.get("summary", {})
    if bc_summary.get("monthly_cash_outflow", {}).get("monthly_usd") != bc_latest["monthly_cash_outflow"]:
        errors.append(
            f"base_costs.json summary.monthly_cash_outflow ({bc_summary.get('monthly_cash_outflow', {}).get('monthly_usd')}) "
            f"out of sync with computed {as_of_month} ({bc_latest['monthly_cash_outflow']})"
        )
    if bc_summary.get("total_base_amortized", {}).get("monthly_usd") != bc_latest["total_base_amortized"]:
        errors.append(
            f"base_costs.json summary.total_base_amortized ({bc_summary.get('total_base_amortized', {}).get('monthly_usd')}) "
            f"out of sync with computed {as_of_month} ({bc_latest['total_base_amortized']})"
        )

    wl = load_whitelist_prices(data_dir=d)
    skus = wl.get("skus", [])
    if len(skus) == 0:
        errors.append("whitelist_prices.json has no SKUs")
    if not wl.get("household_principles"):
        errors.append("whitelist_prices.json missing household_principles")

    receipts = load_receipts(data_dir=d)
    item_count = sum(len(r.get("items", [])) for r in receipts)
    seen_imgs = set()
    for path in sorted(receipts_dir.glob("*.json")):
        payload = _read_json(path)
        expected_m = path.stem
        for r in payload.get("receipts", []):
            img = r.get("image_file")
            if not r.get("date", "").startswith(expected_m):
                errors.append(f"Receipt {img} date {r.get('date')} does not match file {path.name}")
            if img in seen_imgs:
                errors.append(f"Duplicate receipt image_file: {img}")
            seen_imgs.add(img)

            # Strict $0.00 line-item reconciliation check
            if r.get("status") in ("active", "cancelled_pair"):
                items_sum = round(sum(float(it.get("line_total", 0) or 0) for it in r.get("items", [])), 2)
                sub = round(float(r.get("subtotal", 0) or 0), 2)
                tax = round(float(r.get("tax", 0) or 0), 2)
                tip = round(float(r.get("tip", 0) or 0), 2)
                total = round(float(r.get("total", 0) or 0), 2)
                if sub > 0 and abs(items_sum - sub) > 0.01:
                    errors.append(f"Receipt {img} subtotal mismatch: sum(items)={items_sum:.2f} vs subtotal={sub:.2f}")
                if abs(round(items_sum + tax + tip, 2) - total) > 0.01:
                    errors.append(
                        f"Receipt {img} $0.00 reconciliation failed: "
                        f"items({items_sum:.2f}) + tax({tax:.2f}) + tip({tip:.2f}) != total({total:.2f})"
                    )

    if len(receipts) == 0 or item_count == 0:
        errors.append(f"No receipts or line items loaded from {receipts_dir}")

    rollups = compute_monthly_rollup(receipts, bc, durable_threshold)
    for m, row in rollups.items():
        if round(row["daily_grocery_regular"] + row["daily_household_regular"] + row["daily_dining"], 2) != row["daily_regular"]:
            errors.append(f"Rollup invariant failed for {m}: daily categories sum != daily_regular")
        if round(row["base_monthly_cash_outflow"] + row["daily_regular"], 2) != row["regular_cash_outflow_total"]:
            errors.append(f"Rollup invariant failed for {m}: cash outflow regular total mismatch")
        if round(row["base_total_monthly"] + row["daily_regular"], 2) != row["regular_total"]:
            errors.append(f"Rollup invariant failed for {m}: amortized regular total mismatch")

    assets_liabilities = load_assets_liabilities(data_dir=d)
    assets_liabilities_items = assets_liabilities.get("items", [])

    if errors:
        raise ValueError("Validation failed:\n  - " + "\n  - ".join(errors))

    return {
        "data_dir": str(d),
        "is_demo": is_demo,
        "as_of_month": as_of_month,
        "receipt_count": len(receipts),
        "item_count": item_count,
        "whitelist_sku_count": len(skus),
        "assets_liabilities_count": len(assets_liabilities_items),
        "base_costs_latest": bc_latest,
        "monthly_rollups": rollups,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Validate household ledger data & $0.00 reconciliation.")
    parser.add_argument("--demo", action="store_true", help="Validate demo_data/ instead of data/")
    parser.add_argument("--data-dir", type=Path, default=None, help="Path to custom data directory (e.g. ../data)")
    args = parser.parse_args()

    try:
        report = validate_all(data_dir=args.data_dir, demo=args.demo)
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        sys.exit(1)

    latest = report["base_costs_latest"]
    mode_tag = "DEMO" if report["is_demo"] else "PERSONAL"
    print(f"=== Home Ledger Validation PASSED [{mode_tag}] ({report['data_dir']}) ===")
    print(f"  Receipts        : {report['receipt_count']} (100% $0.00 reconciled)")
    print(f"  Line Items      : {report['item_count']}")
    print(f"  Whitelist SKUs  : {report['whitelist_sku_count']}")
    print(f"  Asset/Liab Items: {report['assets_liabilities_count']}")
    print(
        f"  Base ({report['as_of_month']})  : Monthly Outflow ${latest['monthly_cash_outflow']:,.2f}/mo "
        f"(${latest['monthly_cash_outflow_annual_usd']:,.0f}/yr) | "
        f"Mid/Long-Term ${latest['mid_long_term_amortized']:,.2f}/mo "
        f"(${latest['mid_long_term_annual_usd']:,.0f}/yr) | "
        f"Amortized Total ${latest['total_base_amortized']:,.2f}/mo (${latest['total_annual_usd']:,.0f}/yr)"
    )
    print(
        f"  Payer Split     : Outflow={latest['monthly_cash_outflow_payer_usd']} | "
        f"Amortized={latest['payer_monthly_usd']}"
    )
    print("  Monthly Rollups :")
    for m, row in sorted(report["monthly_rollups"].items()):
        print(
            f"    {m}: receipts={row['receipt_count']:2d} | cash_out=${row['base_monthly_cash_outflow']:,.0f} | "
            f"amort_base=${row['base_total_monthly']:,.2f} | regular_var=${row['daily_regular']:,.2f} | "
            f"durables=${row['durables']:,.2f} | trip=${row['road_trip']:,.2f} | "
            f"amort_full=${row['full_total']:,.2f}"
        )


if __name__ == "__main__":
    main()
