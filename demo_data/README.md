# Synthetic Demo Dataset (`demo_data/`)

> **100% Synthetic · Zero Personal Data · Fully Reproducible (`Seed = 20261213`)**

This directory contains a completely synthetic 6-month household dataset generated deterministically by [`app/scripts/generate_demo_data.py`](../app/scripts/generate_demo_data.py) for transparent demonstration of Home Ledger Harness's `$0.00` reconciliation engine, 3-Step Cost Ladder, SKU-level `$/lb` inflation radar, and What-If subscription simulator.

---

## 1. Fictional Household Persona

- **Household**: **Jordan & Taylor** (Family of 3 + 1 Pet + 2 Cars living in **Seattle / Eastside, WA** — 2 Adults + 1 3-Year-Old Toddler)
- **Time Range**: `2026-07` through `2026-12` (6 full months, 153 receipts, 588 line items, 22 whitelist SKUs)
- **Balanced Payer Split (as of `2026-12`)**:
  - **Jordan**: `$3,468.00/mo` (**56.8%** of amortized fixed base) — `$2,850` 2B2B rent, `$460` Car 1 Hybrid SUV loan, `$75` fiber internet, `$48` cloud/music/dev bundle, plus `$35/mo` (`$420/yr`) WA 2-car annual tabs/registration amortization.
  - **Taylor**: `$2,643.00/mo` (**43.2%** of amortized fixed base) — `$1,550` 3-year-old preschool/daycare, `$340` family health/dental/vision insurance, `$265` Car 2 commuter loan, `$145/mo` avg Seattle City Light/water/trash, `$98` gym & family streaming, `$210/mo` (`$1,260/6mo`) 2-car auto insurance amortization, plus `$35/mo` (`$420/yr`) annual 2-line mobile amortization.
  - **Daily Groceries, Toddler & Gas**: Alternating cards (`Jordan · Visa ****3184` vs. `Taylor · Mastercard ****7749`, ~52%/48%).

---

## 2. The "Before vs. After" Story Arc

To illustrate how a household actually uses this ledger to spot leaks and optimize spending without sacrificing quality of life, the 6-month timeline models a realistic transformation:

### Before Phase (`2026-07` – `2026-09`) — *Before Tracking Bills*
- **Forgotten / Overlapping Subscriptions (`+$85/mo`)**:
  - `Forgotten Boutique Fitness App` (`$49/mo`, Jordan) — free trial forgotten on auto-pay.
  - `Overlapping Cloud & Streaming Bundle` (`$36/mo`, Taylor) — duplicated existing plans.
  - Both have `effective_to: "2026-09"` and drop off automatically after the September ledger review.
- **Messy Store Routing & Convenience Leaks (`~$1,578–$1,720/mo` regular variable spend)**:
  - Over-buying staples (eggs, salmon, chicken, bread) at higher-priced **PCC Community Markets** and **QFC / Kroger**.
  - Routine 2-car neighborhood gas fill-ups (~4/mo) at **Shell (Ballard)** and **Chevron (Fremont)** (`$4.69–$4.99/gal`, `~$226–$239/mo`).
  - Toddler essentials (Costco Kirkland diapers/pull-ups, baby wipes, fruit pouches; Target toddler clothes/books; CVS pediatric fever medicine & copays marked `FSA/HSA Eligible`).
  - Late-night convenience snack runs (**Ballard Corner Market**) and occasional same-week duplicate pantry buys.
  - ~6 unplanned casual dining outings per month.

### After Phase (`2026-10` – `2026-12`) — *After Adopting Home Ledger Harness*
- **Canceled Redundant Subscriptions (`-$85/mo` / `-$1,020/yr`)**: Fixed monthly cash outflow drops visibly starting `2026-10` even as winter utility bills tick up.
- **Intentional Store Routing (`~$1,071–$1,209/mo` regular variable spend)**:
  - Bulk proteins, eggs, coffee beans, paper goods, and toddler diapers/pouches shifted to **Costco (Seattle)**, paired with 2-car fill-ups (~4/mo) at **Costco Gas (Seattle)** (`$3.89–$4.19/gal`, `~$183–$191/mo`, saving `~$46/mo`).
  - Small-pack produce, dairy, and zero-waste restocks at **Trader Joe's (Ballard)** and **Uwajimaya (Seattle)**.
  - Convenience leaks and duplicate pantry buys eliminated; dining trimmed to 3 intentional outings/month.

---

## 3. Natural Randomness & Generation Rules

- **PRNG**: `random.Random(20261213)` — deterministic on every run, yet organically varied across months.
- **Shopping Cadence & Timestamps**: Spaced shopping days (2–6 day intervals), realistic weekday evening (`17:00–20:59`) and weekend (`10:00–17:59`) timestamps with random minutes, varied basket sizes, and occasional same-day multi-store errands.
- **Seasonal Price Curves + Micro-Jitter**:
  - **Wild Pacific Sockeye Salmon**: cheaper in Jul–Aug PNW season (`~$11.99/lb`) → rises to `~$15.49/lb` in winter (`+29%`).
  - **Washington Honeycrisp Apples**: higher in summer (`~$2.89/lb`) → drops sharply in Oct harvest (`~$1.49/lb`, `-48%`).
  - **Shanghai Baby Bok Choy**: rises from `~$1.69/lb` in summer to `~$2.55/lb` in winter (`+51%`).
  - **Organic Pasture Eggs (24ct)** at Costco: flat `$8.99` across all 6 months (`0%` volatility contrast).
  - Weighted items (`$/lb`) sample realistic random weights (`0.65 lb` to `4.82 lb`) and occasional store/digital coupons.
- **Isolated Special Buckets**:
  - **One-Off Durables** (exact 10.25% WA sales tax allocation): `REI 2-Person Tent ($279)` in Jul, `Standing Desk Converter ($189)` in Aug, `Sony WH-1000XM5 Headphones ($329 after $70 discount)` in Nov.
  - **PNW Family Trips (Grounded & Itemized)**:
    - `Olympic National Park 2-Day Family Trip` (`$395.00` in Aug: 1 night Port Angeles lodge `$178` + Bainbridge ferry `$34` + gas `$42` + 2 family meals `$111` + National Park pass `$30`).
    - `Vancouver, BC 3-Day Family Trip` (`$625.00` in Oct: 2 nights Burnaby hotel `$318` + gas `$48` + 3 family meals `$184` + Vancouver Aquarium family tickets `$75`).
  - **Data Hygiene Showcase (Dec)**: 1 same-day buy+return `cancelled_pair` (`REI`), 1 isolated online refund `special_excluded` (`Target`), and 1 merged credit-card slip `duplicate_merged` (`Ballard Ramen`).
  - **Independent Goal Memo**: `Emergency HYSA Reserve` (`include_in_local_cashflow: false`).

---

## 4. Regenerate & Verify

```bash
python3 app/scripts/generate_demo_data.py
python3 app/scripts/core.py --demo
python3 app/scripts/build_site.py --demo
```
