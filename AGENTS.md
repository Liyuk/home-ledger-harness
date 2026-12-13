# AGENTS.md — AI Harness Operating Manual for `home-ledger-harness`

Welcome! This repository is an **AI-Harness-Native, Local-First Household Ledger & SKU-Level Grocery Price Radar** designed to be operated directly by any AI coding agent or personal agent harness (Antigravity, Claude Code, Cursor, Codex, etc.).

There is **no cloud backend**, **no Plaid/bank-sync**, and **no database server**. All personal data lives locally in `data/` (gitignored), validated by deterministic Python (`app/scripts/core.py`), and bundled into a single zero-dependency interactive HTML dashboard (`outputs/site/index.html` or `docs/index.html` for demo mode).

---

## 1. Core Philosophy (Read First)

1. **Local-First & Zero Bank Sync**:
   - Never ask the user to connect bank APIs or import raw credit-card CSVs unless they explicitly override `household_config.json`.
   - Receipts (`inbox/` photos → `data/receipts/YYYY-MM.json`) give **SKU-level weight (`$/lb`) and item truth** that bank statements can never see.
   - Base costs (`data/base_costs.json`) capture fixed bills (rent, loans, utilities, insurance, subscriptions) with time-aware `effective_from` / `effective_to` and `monthly_actuals_override`.
2. **Strict `$0.00` Reconciliation**:
   - Every receipt MUST balance to the cent: `round(sum(item.line_total) + tax + tip, 2) == round(total, 2)` (within `$0.02` tolerance only when a receipt explicitly has rounding/bag/CRV quirks, otherwise `$0.00`).
   - One-off durable goods (`>= durable_big_item_threshold_usd` in `日用家居个护`) and travel/road-trip receipts (`scope: "road_trip"`) are automatically separated from regular monthly living expenses so they never distort the true monthly baseline.
3. **3-Step Cost Ladder**:
   - **Step 1 (Monthly Cash Outflow)**: Regular monthly fixed bills + regular variable daily spending (excluding prepaid semi-annual/annual bills).
   - **Step 2 (True Amortized Baseline)**: Step 1 + monthly amortization of semi-annual/annual prepaid bills (auto insurance, annual prepaid mobile, etc.).
   - **Step 3 (Isolated Special Buckets)**: One-off durables & travel trips tracked in their own bucket, never averaged into regular monthly food/living costs.
4. **Proven Whitelist & Reverse Flyer Filtering**:
   - Do not push noisy weekly flyer spam. Maintain `data/whitelist_prices.json` containing the household's proven, repeat-buy SKUs and their normal everyday prices across local stores.
   - When the user shares a grocery flyer or promo email, run **Reverse Flyer Filtering** (Section 4 below).
5. **No Bloat**:
   - Keep `app/scripts/` pure Python 3 standard library (zero pip dependencies).
   - Keep the UI a single standalone HTML bundle compiled from strict, framework-free Pure TypeScript (`app/web/src/*.ts`, `typescript` as the sole `devDependency`) + Chart.js CDN.

---

## 2. Repository File Map

| Path | Purpose | Committed to Git? |
|---|---|---|
| `AGENTS.md` | Master operating manual for all AI agents & harnesses | Yes |
| `CLAUDE.md` | Lightweight pointer for Claude Code | Yes |
| `SKILL.md` | Agent skill definition for Antigravity / generic harnesses | Yes |
| `schemas/*.schema.json` | Formal JSON Schemas for all 5 data files | Yes |
| `app/scripts/core.py` | Data loader, rollup engine, `$0.00` reconciliation validator (`--demo` supported) | Yes |
| `package.json` / `tsconfig.json` | Strict Pure TypeScript (`strict: true`, `typescript` only) & build scripts | Yes |
| `.github/workflows/ci.yml` | GitHub Actions CI (`typecheck`, `build:web`, `core.py --demo`, `build_site.py --demo`, `node --check`) | Yes |
| `app/scripts/build_site.py` | Auto-compiles `app/web/src/*.ts` → `app/web/compiled/` & bundles standalone HTML (`--demo` outputs `docs/index.html`) | Yes |
| `app/scripts/export_csv.py` | Exports receipts & line items to UTF-8-SIG CSVs | Yes |
| `app/scripts/generate_demo_data.py` | Reproducible synthetic 6-month demo generator | Yes |
| `app/scripts/serve.sh` | Local HTTP preview server with automatic live-reload | Yes |
| `app/web/src/` | Strict TypeScript source (`types.ts`, `themes.ts`, `components.ts`, `share.ts`, `tabs/*.ts`) + `app/web/styles.css` + `app/web/themes.css` | Yes |
| `app/web/compiled/` | Compiled JS output from `tsc` (auto-built by `build_site.py`) | **NO (gitignored)** |
| `demo_data/` | 100% synthetic 6-month dataset (`2026-07` to `2026-12`) | Yes |
| `docs/index.html` | Pre-built interactive demo site for GitHub Pages | Yes |
| `data/` | **User's real personal ledger** (created during onboarding) | **NO (gitignored)** |
| `inbox/` | **User's raw receipt photos / flyers** | **NO (gitignored)** |
| `outputs/` | **User's generated dashboard & CSVs** | **NO (gitignored)** |

---

## 3. Onboarding Workflow (First-Time User Setup)

When a user starts using this repo for their own household (and `data/` does not exist yet):

1. **Create directories**: `mkdir -p data/receipts inbox outputs`
2. **Interview the user briefly** (1–2 quick turns, never overwhelming):
   - Household name/region, member/payer labels (e.g. `["Jordan", "Taylor"]` or `["我", "伴侣"]`), durable threshold (default `$95`), and favorite local grocery stores.
   - Core fixed monthly & semi-annual/annual bills (rent/mortgage, car loan/insurance, utilities, internet, mobile plan, subscriptions) → write `data/base_costs.json` conforming to `schemas/base_costs.schema.json`.
   - Optional independent asset/liability or savings goal notes (e.g. a high-yield savings reserve with net `$0` local spending impact) → write `data/assets_liabilities.json` conforming to `schemas/assets_liabilities.schema.json`.
   - Household grocery principles & initial staple SKUs → write `data/household_config.json` and `data/whitelist_prices.json`.
3. **Validate & build**:
   ```bash
   python3 app/scripts/core.py
   python3 app/scripts/build_site.py
   bash app/scripts/serve.sh
   ```
   The browser preview auto-reloads every 2.5 seconds via HTTP HEAD polling whenever you rebuild `outputs/site/index.html`!

---

## 4. Two-Stage Expense & Receipt Ingestion Pipeline (Photo OR Verbal Chat Entry)

Users can log household expenses in **two ways**:
1. **Receipt Photos / PDFs**: Drop receipt images into `inbox/` or paste them in chat.
2. **Quick Verbal / Chat Entries (`VERBAL_ENTRY`)**: Casually tell the agent in chat when there is no paper receipt (e.g., *"口头记一笔：剪头发 $45 / 朋友婚礼红包 $150 / 换机油 $89 / 孩子游泳课 $120"*). For verbal entries, create a valid receipt record in `data/receipts/YYYY-MM.json` with a unique `image_file` like `"VERBAL_ENTRY_2026_10"` (or `"VERBAL_ENTRY_202610_01"`), `receipt_type: "verbal_note"` (or `"service"` / `"gift"` / `"entertainment"`), `tax: 0`, `tip: 0` (or explicit tip), and exact `$0.00` line-item arithmetic.

### Stage 1 — Fast VLM Extraction or Chat Parsing
- Parse each receipt image or verbal note into a JSON object matching `schemas/receipt.schema.json`:
  - Normalize `store_std` using `data/household_config.json` (`store_normalization_aliases`).
  - Expand abbreviated receipt names into clear `product_name_zh` and `product_name_en`, keeping the exact `raw_name`.
  - Capture `weight_lb` whenever an item is priced by weight (`unit_type: "lb"`), and `discount` whenever a line has an instant savings or clearance markdown.
  - Assign `scope`: `daily_grocery`, `daily_household`, `daily_dining`, `road_trip`, `special_refund_or_zero`, or `duplicate`.
  - Assign `receipt_type`: `grocery`, `household`, `household_retail`, `dining`, `pet`, `pharmacy`, `travel_rental`, `gas`, `entertainment`, `service`, `gift`, `verbal_note`, or `other`.
  - Assign `status`: `active`, `cancelled_pair` (same-day buy+return offset), `duplicate_merged` (credit-card slip merged into itemized receipt), or `special_excluded` (large refund or $0 voucher).
- **Full 10-Pillar Life-Service Taxonomy (`items[].category`)**:
  - **Grocery SKUs (8)**: `肉禽`, `海鲜`, `蔬菜`, `水果`, `蛋奶豆制品`, `主食粮油调味`, `熟食速食冷冻`, `零食饮料烘焙`
  - **Life Services & Non-Grocery (13)**: `日用家居个护`, `服饰鞋包`, `理发美容`, `餐饮外卖`, `加油租车出行`, `车辆保养停车`, `育儿与教育`, `医疗与药房`, `玩乐票务`, `宠物用品医疗`, `人情送礼`, `税费押金袋子`, `其他`
- Append the parsed receipts into `data/receipts/YYYY-MM.json` (matching the receipt's `date[:7]`).

### Stage 2 — Deterministic Python Reconciliation (`$0.00` Gate)
- Run `python3 app/scripts/core.py`.
- `core.py` deterministically verifies:
  - Schema & required fields across all files.
  - Date-to-file consistency (`YYYY-MM.json`) and zero duplicate `image_file` IDs.
  - Exact line-item arithmetic (`sum(line_total) + tax + tip == total`).
  - Base cost & monthly rollup invariants.
- **Escalation rule**: Only escalate `<5%` of receipts that fail reconciliation or have illegible/ambiguous lines to a stronger vision pass or ask the user to confirm. Never silently fudge totals!

### Stage 3 — Rebuild & Verify
```bash
python3 app/scripts/core.py
python3 app/scripts/build_site.py
```
If the user already has `serve.sh` running in their browser, the dashboard will automatically refresh within 2.5 seconds while preserving the active tab.

---

## 5. Reverse Flyer Filtering Workflow

Supports **3 flyer input channels** (prefer online search first so the user never has to photograph paper circulars):
1. **Proactive Web Fetch (Default Zero-Effort)**: Search online weekly ads for the stores listed in `data/whitelist_prices.json` (e.g., Flipp, Costco Monthly Savings / Coupon Book, or local store weekly circular pages), normalize deals to `Store | Item | Price | Unit | Promo Note`, and pipe directly into `python3 app/scripts/filter_flyer.py --stdin` (or `--data-dir <dir> --stdin`).
2. **User-Uploaded Photo / Screenshot**: Paper circular or app screenshot dropped into `inbox/` or chat.
3. **Promo Email / Text Paste**: Marketing email text pasted directly into chat.

Steps:
1. **Load `data/whitelist_prices.json`** first.
2. **Filter out 95% of flyer noise**: Ignore any promoted item NOT in the household's proven whitelist (unless the user explicitly asks to evaluate a new item).
3. **Compute true post-tax / CRV / per-lb unit price** for every matched whitelist SKU.
4. **Flag fake sales vs. real deals**:
   - Compare the flyer price against `household_actual.price` and `market_prices` in `whitelist_prices.json`.
   - Highlight **Real Deals** (meaningfully below normal everyday price, e.g. `>= 15%` off or beating the household's best everyday store).
   - Call out **Fake Sales** (flyer "sale" price is equal to or higher than another local store's everyday price).
5. Output a concise 3–5 bullet shopping action list — never a wall of flyer spam.

---

## 6. Build, Test & Verification Commands

```bash
# 0. One-time install of TypeScript devDependency (zero UI framework bloat)
npm install

# 1. Strict TypeScript typecheck & compile frontend (app/web/src -> app/web/compiled)
npm run typecheck
npm run build:web

# 2. Validate personal data (auto-falls back to demo_data/ if data/ does not exist)
python3 app/scripts/core.py

# 3. Validate 6-month synthetic demo data explicitly
python3 app/scripts/core.py --demo

# 4. Build personal dashboard -> outputs/site/index.html (auto-runs tsc if stale)
python3 app/scripts/build_site.py

# 5. Build public demo dashboard -> docs/index.html (runs tsc + build_site.py --demo)
npm run build:demo

# 6. Export CSVs -> outputs/
python3 app/scripts/export_csv.py

# 7. Verify zero JS syntax errors in built HTML (node --check)
node -e '
const fs = require("fs");
const html = fs.readFileSync("docs/index.html", "utf8");
const m = html.match(/<script>([\s\S]*?)<\/script>/);
if (!m) throw new Error("No inline script found");
fs.writeFileSync("/tmp/dashboard_inline.js", m[1], "utf8");
' && node --check /tmp/dashboard_inline.js && echo "JS syntax check PASSED"

# 8. Regenerate 6-month synthetic demo dataset (deterministic seed)
python3 app/scripts/generate_demo_data.py

# 9. Start local preview server with live-reload
bash app/scripts/serve.sh
# Or preview the demo site:
bash app/scripts/serve.sh --demo
```
