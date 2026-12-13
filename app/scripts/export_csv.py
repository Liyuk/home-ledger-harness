#!/usr/bin/env python3
"""Export receipts and line items from data/receipts/*.json (or demo_data/) to CSV files."""

from __future__ import annotations

import argparse
import csv
from pathlib import Path

from core import PROJECT_ROOT, load_receipts, resolve_data_dir


def export_csvs(
    demo: bool = False,
    data_dir: Path | None = None,
    out_dir: Path | None = None,
) -> tuple[Path, Path]:
    resolved_data_dir, _ = resolve_data_dir(demo=demo, data_dir=data_dir)
    target_dir = out_dir or (PROJECT_ROOT / "outputs")
    target_dir.mkdir(parents=True, exist_ok=True)
    receipts = load_receipts(data_dir=resolved_data_dir)

    receipt_csv = target_dir / "receipts_summary.csv"
    with receipt_csv.open("w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        w.writerow([
            "image_file", "status", "scope", "receipt_type", "date", "time",
            "store_std", "store_name", "location", "item_count",
            "subtotal_usd", "tax_usd", "tip_usd", "total_usd", "total_savings_usd",
            "payment_method", "notes",
        ])
        for r in receipts:
            w.writerow([
                r["image_file"], r["status"], r["scope"], r["receipt_type"],
                r["date"], r["time"], r["store_std"], r["store_name"],
                r["store_address_or_city"], len(r["items"]),
                f"{r['subtotal']:.2f}", f"{r['tax']:.2f}", f"{r.get('tip', 0.0):.2f}",
                f"{r['total']:.2f}", f"{r.get('total_savings', 0.0):.2f}",
                r["payment_method"], r.get("notes", ""),
            ])

    item_csv = target_dir / "line_items_all.csv"
    with item_csv.open("w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        w.writerow([
            "image_file", "status", "scope", "date", "store_std", "category",
            "product_name_zh", "product_name_en", "raw_name", "quantity", "weight_lb",
            "unit_price_usd", "unit_type", "price_per_lb", "line_total_usd", "discount_usd",
        ])
        for r in receipts:
            for it in r["items"]:
                w_lb = it.get("weight_lb") or 0
                per_lb = f"{it['line_total'] / w_lb:.2f}" if w_lb > 0 else ""
                w.writerow([
                    r["image_file"], r["status"], r["scope"], r["date"], r["store_std"],
                    it["category"], it["product_name_zh"], it["product_name_en"], it["raw_name"],
                    it["quantity"], w_lb if w_lb else "",
                    f"{it['unit_price']:.2f}" if it.get("unit_price") else "",
                    it["unit_type"], per_lb, f"{it['line_total']:.2f}",
                    f"{it['discount']:.2f}" if it.get("discount") else "",
                ])

    return receipt_csv, item_csv


def main() -> None:
    parser = argparse.ArgumentParser(description="Export receipts and line items to CSV.")
    parser.add_argument("--demo", action="store_true", help="Export from demo_data/")
    parser.add_argument("--data-dir", type=Path, default=None, help="Path to custom data directory (e.g. ../data)")
    parser.add_argument("--out-dir", type=Path, default=None, help="Output directory (default: outputs/)")
    args = parser.parse_args()

    r_path, i_path = export_csvs(demo=args.demo, data_dir=args.data_dir, out_dir=args.out_dir)
    print(f"Exported CSVs:\n  {r_path}\n  {i_path}")


if __name__ == "__main__":
    main()
