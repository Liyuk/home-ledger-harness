#!/usr/bin/env python3
"""Reverse Flyer Filtering CLI: filter noisy weekly grocery flyers against whitelist_prices.json."""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from core import load_whitelist_prices, resolve_data_dir


def parse_flyer_text(raw_text: str) -> list[dict[str, object]]:
    items: list[dict[str, object]] = []
    for raw_line in raw_text.splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue
        parts = [p.strip() for p in line.split("|")]
        if len(parts) < 3:
            continue
        try:
            price = float(parts[2].replace("$", "").strip())
        except ValueError:
            continue
        items.append(
            {
                "store": parts[0],
                "item": parts[1],
                "price": price,
                "unit": parts[3] if len(parts) > 3 else "",
                "promo": parts[4] if len(parts) > 4 else "",
            }
        )
    return items


STOPWORDS = {"organic", "sparkling", "pack", "free", "fresh", "natural", "whole", "style", "sweetened", "unsweetened", "flavored"}


def match_whitelist_sku(item_name: str, skus: list[dict]) -> dict | None:
    needle = item_name.lower()
    needle_tokens = {
        tok for tok in needle.replace("-", " ").split()
        if len(tok) >= 4 and tok not in STOPWORDS
    }
    best_sku = None
    best_score = 0
    for sku in skus:
        name_en = str(sku.get("name_en") or "").lower()
        name_zh = str(sku.get("name_zh") or "").lower()
        if name_en and (name_en in needle or needle in name_en):
            return sku
        if name_zh and name_zh in needle:
            return sku
        sku_tokens = {
            tok for tok in name_en.replace("-", " ").split()
            if len(tok) >= 4 and tok not in STOPWORDS
        }
        overlap = len(needle_tokens & sku_tokens)
        if overlap >= 2 and overlap > best_score:
            best_score = overlap
            best_sku = sku
    return best_sku


def get_sku_baseline(sku: dict) -> tuple[float | None, str]:
    actual = sku.get("household_actual") or {}
    best_store = str(sku.get("best_buy_store") or "")
    if actual.get("price") is not None:
        return float(actual["price"]), str(actual.get("store") or best_store)
    market = sku.get("market_prices") or []
    lows = [float(m["price_low"]) for m in market if m.get("price_low") is not None]
    if lows:
        return min(lows), best_store or str(market[0].get("store") or "")
    return None, best_store


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Filter noisy grocery flyer deals against your proven household whitelist."
    )
    parser.add_argument("--demo", action="store_true", help="Run against demo_data/whitelist_prices.json & sample_weekly_flyer.txt")
    parser.add_argument("--data-dir", type=Path, default=None, help="Path to custom data directory")
    parser.add_argument("--flyer", type=str, default=None, help="Path to flyer text file (or '-' for stdin)")
    parser.add_argument("--stdin", action="store_true", help="Read flyer lines directly from stdin (ideal for web-fetched deals)")
    args = parser.parse_args()

    resolved_data_dir, is_demo = resolve_data_dir(demo=args.demo, data_dir=args.data_dir)
    whitelist_db = load_whitelist_prices(data_dir=resolved_data_dir)
    skus = whitelist_db.get("skus", [])

    if args.stdin or args.flyer == "-":
        flyer_items = parse_flyer_text(sys.stdin.read())
    else:
        flyer_path = Path(args.flyer) if args.flyer else (resolved_data_dir / "sample_weekly_flyer.txt")
        if not flyer_path.exists():
            raise FileNotFoundError(f"Flyer file not found: {flyer_path}")
        flyer_items = parse_flyer_text(flyer_path.read_text(encoding="utf-8"))
    hits = []
    filtered_noise = 0

    for row in flyer_items:
        sku = match_whitelist_sku(str(row["item"]), skus)
        if sku is None:
            filtered_noise += 1
            continue
        baseline, base_store = get_sku_baseline(sku)
        price = float(row["price"])
        if baseline is None or baseline <= 0:
            verdict = "➖ CHECK"
            delta_str = "N/A"
        else:
            diff_pct = ((price - baseline) / baseline) * 100.0
            delta_str = f"{diff_pct:+.1f}%"
            if price < baseline * 0.97:
                verdict = "✅ REAL DEAL"
            elif price > baseline * 1.05:
                verdict = "❌ FAKE SALE"
            else:
                verdict = "➖ NORMAL"
        unit_clean = str(row["unit"]).lstrip("$").strip()
        hits.append(
            {
                "store": str(row["store"]),
                "sku": str(sku.get("name_zh") or sku.get("name_en")),
                "flyer_price": f"${price:.2f}{unit_clean}" if unit_clean.startswith("/") else f"${price:.2f} {unit_clean}".strip(),
                "baseline": f"${baseline:.2f} ({base_store.split(' (')[0]})" if baseline is not None else "—",
                "delta": delta_str,
                "verdict": verdict,
                "promo": str(row["promo"]),
            }
        )

    total = len(flyer_items)
    noise_pct = (filtered_noise / total * 100.0) if total else 0.0
    label = "DEMO" if is_demo else resolved_data_dir.name
    print(f"=== Reverse Flyer Filter [{label}] ===")
    print(f"Flyer lines : {total} | Whitelist hits : {len(hits)} | Filtered noise : {filtered_noise} ({noise_pct:.1f}%)")
    print()
    print("| Verdict | Store | Whitelist SKU | Flyer Price | Everyday Baseline | Delta | Promo Note |")
    print("| --- | --- | --- | ---: | --- | ---: | --- |")
    for h in hits:
        print(
            f"| {h['verdict']} | {h['store']} | {h['sku']} | {h['flyer_price']} | {h['baseline']} | {h['delta']} | {h['promo']} |"
        )


if __name__ == "__main__":
    main()
