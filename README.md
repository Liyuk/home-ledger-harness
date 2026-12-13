# 🧾 Home Ledger Harness

**Local-First, AI-Harness-Native Household Ledger & SKU-Level Grocery Price Radar.**  
*Zero bank sync. Zero cloud SaaS. Strict `$0.00` reconciliation. Built to be driven by any AI coding agent.*

[![Live 6-Month Demo](https://img.shields.io/badge/Live_Demo-6--Month_Interactive_Dashboard-2563eb?style=for-the-badge)](https://liyuk.github.io/home-ledger-harness/)
[![Release v1.0.0](https://img.shields.io/badge/Release-v1.0.0-0f172a?style=for-the-badge)](https://github.com/Liyuk/home-ledger-harness/releases/tag/v1.0.0)
[![Zero Dependencies](https://img.shields.io/badge/Python_3-Stdlib_Only-059669?style=for-the-badge)](#quickstart)
[![Pure TypeScript](https://img.shields.io/badge/TypeScript-Strict_Framework--Free-3178c6?style=for-the-badge)](#quickstart)
[![Themes](https://img.shields.io/badge/Themes-12_Skins_%C3%97_3_Layouts-0d9488?style=for-the-badge)](#5--12-skin--3-layout-theme-engine)
[![License: MIT](https://img.shields.io/badge/License-MIT-7c3aed?style=for-the-badge)](./LICENSE)

👉 **[Explore the Live 6-Month Interactive Demo (100% Synthetic Data)](https://liyuk.github.io/home-ledger-harness/)**  
📖 **[Deep Dive & Blog Story: Why We Built This & Comparison vs. Firefly III / Actual Budget / Beancount](./docs/PROJECT_STORY.md)**

---

## Screenshots / Preview

Rendered directly from the built-in 6-month synthetic Seattle demo (`2026-07` – `2026-12`, 164 receipts, 601 line items, 22 whitelist SKUs, `Seed = 20261213`, 0% personal data):

### 0. Interactive Walkthrough (Theme Switching · Share Center · Pre-Grocery Checklist)
*14-second loop cycling through Swiss Fintech Light, Morandi Clay, Hobonichi Dot-Grid, Dark Aurora Glass, Retro Classic Mac OS, E-Ink Monochrome, the local-first Share Center modal, and the 30-second Pre-Grocery Quick Checklist.*

![Home Ledger Interactive Walkthrough](docs/screenshots/demo-walkthrough.gif)

### 1. Overview & 6-Month Before/After Reconciliation (`📊 1. 总账与大头`)
*Demo banner, 4 Hero KPI cards, `$0.00`-reconciled monthly ledger table, isolated HYSA reserve, and 6-month Before (`Jul–Sep`: `$1,797/mo` regular daily / `$7,698/mo` regular cash outflow) vs. After (`Oct–Dec`: `$1,220/mo` regular daily / `$7,054/mo` regular cash outflow — saving `~$644/mo` / `~$7,700/yr`).*

![Tab 1: Overview & 6-Month Reconciliation](docs/screenshots/tab1-overview.png)

### 2. Grocery Price Radar, Dining Monitor & Travel/Ticket Summary (`🛒 2. 日常开销与超市`)
*5 sub-tabs including store profile cards, cross-store `$/lb` comparison, 22-SKU whitelist baseline for Reverse Flyer Filtering, plus Dining Restaurant Monitor (`÷3` / `÷2` per-person modes) & Travel/Flight/Hotel/Ticket summary.*

![Tab 2: Grocery Price Radar & 22-SKU Whitelist](docs/screenshots/tab2-grocery.png)

### 3. Fixed Base, 3-Step Cost Ladder & What-If Simulator (`🏠 3. 基础大开销（固定支出）`)
*3-Step Cost Ladder separating monthly cash outflow, prepaid amortization, and special buckets, balanced Jordan/Taylor split, and live What-If subscription toggles.*

![Tab 3: Fixed Base, 3-Step Cost Ladder & What-If Simulator](docs/screenshots/tab3-cashflow.png)

### 4. Local-First Share Center & Mobile Responsive View
*Built-in `📤 分享中心` generates 5 types of 2× Retina PNG cards locally (with privacy masking & percent-only mode), while narrow viewports automatically turn wide tables into scannable cards with a 2×2 KPI grid.*

<p>
  <img src="docs/screenshots/share-center.png" alt="Share Center Modal with 5 Card Templates" width="66%" />
  <img src="docs/screenshots/mobile-view.png" alt="Mobile Responsive View" width="28%" />
</p>

---

## Why This Exists

Most personal finance apps force you into a painful trade-off:
- **Heavy SaaS trackers** (Mint/Monarch/Copilot) demand bank credentials via Plaid, break when banks rotate MFA, and only tell you *"You spent \$142.30 at Costco"* — never what you actually bought, what the `$/lb` price was, or whether a one-off pair of headphones or camping tent just distorted your monthly food budget.
- **Manual spreadsheets** die after week 2 because typing 40 grocery line items by hand is miserable.

**`home-ledger-harness` is not another SaaS — it is an AI-Harness-Native Starter Kit.**  
Clone the repo, drop receipt photos into `inbox/`, and let your AI coding agent (**Antigravity**, **Claude Code**, **Cursor**, **Codex**, etc.) read [`AGENTS.md`](./AGENTS.md), extract line items with formal JSON Schemas, verify **`$0.00` reconciliation** via deterministic Python, and rebuild your local standalone HTML dashboard with automatic browser live-reload.

---

## Architecture

```mermaid
flowchart LR
    A["📸 Receipt Photos & Flyers\n(inbox/ · gitignored)"] --> B["🤖 Stage 1: Fast VLM\nExtract SKU, $/lb & Discounts\n(schemas/*.schema.json)"]
    B --> C["⚙️ Stage 2: core.py\nStrict $0.00 Reconciliation\n& Math Invariant Gate"]
    C -- "<5% Mismatch" --> D["🔍 Escalate to Strong Pass\nor User Confirmation"]
    D --> C
    C -- "100% Reconciled" --> E["📁 Local JSON Ledger\n(data/ · gitignored)"]
    E --> F["🏗️ build_site.py\nZero-Dependency HTML Bundle"]
    F --> G["📊 Local 3-Tab Dashboard\n(Auto-Reload via serve.sh)"]
```

---

## Key Features

### 1. 🪜 3-Step Cost Ladder & What-If Simulator
Stop letting semi-annual car insurance, annual prepaid phone bills, or a one-off road trip distort your monthly living baseline:
- **Step 1 — Monthly Cash Outflow**: Regular monthly fixed bills + regular variable daily spending.
- **Step 2 — True Amortized Baseline**: Step 1 + monthly amortization of semi-annual/annual prepaid bills.
- **Step 3 — Isolated Special Buckets**: One-off durable goods (e.g., camping tent, standing desk converter, noise-canceling headphones) and travel/road-trip receipts are automatically separated and indexed for warranty/return tracking.
- **What-If Simulator**: Toggle any recurring subscription on/off in the browser to instantly see monthly & annual savings propagate across the entire 3-Step Cost Ladder.

### 2. 📈 SKU-Level `$/lb` Inflation & Price Radar
Bank statements cannot track grocery inflation. Receipt line items can:
- Automatically detects recurring SKUs across months and plots **traceable time-price curves** (every data point links back to its exact receipt ID and raw line text).
- Tracks seasonal shifts (e.g., wild sockeye salmon rising `+29%` in winter while local Honeycrisp apples drop `-48%` during October harvest, and organic 24ct eggs staying `0.0%` flat).
- Includes a sortable **All Weighted (`$/lb`) Produce & Meat Table** and automatic **Restock Cadence Estimator**.

### 3. 🎯 Proven Whitelist, Dining/Travel Monitor & Dual-Mode Ingestion
- **10-Pillar Life-Service Taxonomy (21 Subcategories) & Dual-Mode Entry**: Ingest either receipt photos (`inbox/`) or quick verbal chat notes (`VERBAL_ENTRY`) across groceries, dining, gas, auto care, childcare/education, medical/pharmacy (`FSA/HSA`), flights/hotels/tickets, apparel, salon, pet vet, and gifts — with strict hygiene tagging (`cancelled_pair`, `special_excluded`, `duplicate_merged`).
- **Dining & Travel/Ticket Monitor (`🥗 饮食优化`)**: Tracks restaurant visits with `÷3` / `÷2` headcount estimates and aggregates flights, hotel nights, transit, and zoo/museum/national park tickets in one place.
- **Reverse Flyer Filtering**: Maintain `data/whitelist_prices.json` with your household's proven, repeat-buy SKUs and everyday store prices. Your AI agent can **fetch weekly circulars directly from the web** (Flipp, Costco Monthly Savings, local store ads — no need to photograph paper flyers) or read a dropped screenshot/email, pipe deals into `python3 app/scripts/filter_flyer.py --stdin`, filter out **95% of irrelevant noise**, and flag **Real Deals vs. Fake Sales**.

### 4. 🔒 100% Privacy-First Local Architecture
- `data/`, `inbox/`, and `outputs/` are **gitignored by default** — your personal receipts and bills never leave your machine.
- Pure Python 3 standard library (`app/scripts/*.py`) + strict, framework-free Pure TypeScript (`app/web/src/*.ts`, zero React/Vue/Webpack bloat) + Chart.js. Zero database servers, zero pip installs, zero telemetry.

### 5. 🎨 12-Skin × 3-Layout Theme Engine
- Ships with **Swiss Fintech Light (`classic`)** as the clean, zero-distraction default, plus **11 additional independent skins** grouped across 5 real-world scenarios:
  - **☀️ 日常清晰**: Swiss Fintech Light · Notion Minimal Doc · Light Liquid Glass
  - **🏡 居家生活**: Morandi Clay · Hobonichi Dot-Grid (with dot-grid paper texture) · Nordic Sage & Pine
  - **📰 报刊专注**: FT Retro Ledger (serif + double-rule rules) · E-Ink Monochrome (100% grayscale)
  - **🌙 夜间暗黑**: Linear Dark · Dark Aurora Glass
  - **🎨 个性出圈**: Neo-Brutalism Pop · Retro Classic Mac OS (System 7 pinstripe window frame)
- Independently switchable across **3 structural layout modes** (`classic`, `bento`, `editorial`) with automatic Chart.js palette syncing and `localStorage` persistence — 100% token-abstracted inside `app/web/themes.css` and `app/web/src/themes.ts`.

### 6. 📤 Local-First Share Center & Mobile Card-Table UI
- **Built-in `📤 分享中心` (Share Center)**: Generates **5 publication-grade 2× Retina PNG cards** (`Monthly Overview`, `Grocery Radar`, `Trip Ledger`, `Fixed Cost Ladder`, `Dining Monitor`) locally via HTML5 Canvas — zero external CDN libraries, zero server uploads.
- **Privacy & Ratio Controls**: Inherit or swap any of the 12 skins, export in **`3:4` (Xiaohongshu / mobile)** or **`16:9` (blog / X)**, toggle **default privacy masking** (hides city/store/payer names), or enable **percent-only mode** (hides dollar totals).
- **Mobile-Ready Responsive UI (`<= 720px`)**: Wide record/catalog tables automatically transform into scannable **key-value cards** (hiding noisy `#` / raw-OCR columns), reconciliation/matrix tables use a **sticky first column**, KPIs collapse into a compact **2×2 grid**, and search/select controls avoid iOS Safari auto-zoom.

### 7. 🛍️ 30-Second Pre-Grocery Checklist & Cross-Year Filter
- **Quick Shopping Checklist (`Tab 2 → 🔁 补货 · 宠物 · 质保`)**: Aggregates restock cadence, whitelist everyday baseline prices, and preferred stores into a single mobile-friendly checklist with store filters, `localStorage` checkbox state, and 1-click copy-to-clipboard grouped by store.
- **Cross-Year Filter (`Tab 1 → 📆 年份`)**: Filter multi-year ledgers (`全部年份 / 2026 / 2027 ...`) so monthly reconciliation tables stay scannable as your history grows.

---

## Quickstart

### Option A: Try the 6-Month Interactive Demo Locally (10 Seconds)

No setup or API keys required — the repo ships with a reproducible 6-month Seattle synthetic dataset (`2026-07` through `2026-12`, 164 receipts, 601 line items, 22 whitelist SKUs, **12 Skins × 3 Layouts**, and the **local PNG Share Center** all active out of the box — see [`demo_data/README.md`](./demo_data/README.md)):

```bash
git clone https://github.com/Liyuk/home-ledger-harness.git
cd home-ledger-harness

# 1. Install TypeScript compiler (only devDependency, zero UI framework bloat)
npm install

# 2. Run strict typecheck & build the standalone demo dashboard -> docs/index.html
npm run typecheck
npm run build:demo

# 3. Run deterministic $0.00 validation & runnable Reverse Flyer Filter demo
python3 app/scripts/core.py --demo
python3 app/scripts/filter_flyer.py --demo

# 4. Preview the interactive dashboard in your browser
bash app/scripts/serve.sh --demo
# Open http://localhost:8766
```

### Option B: Use With Your Own AI Harness (Antigravity / Claude Code / Cursor / Codex)

1. Open this repository in your favorite AI coding agent.
2. Tell the agent:
   > *"Read `AGENTS.md` and onboard my household into `data/`."*
3. Drop receipt photos into `inbox/` and say:
   > *"Ingest the new receipts in `inbox/`, run `core.py` reconciliation, and rebuild the site."*
4. Keep `bash app/scripts/serve.sh` running in a terminal — your browser tab will **auto-reload** within 2.5 seconds every time the agent rebuilds your ledger!

### Option C: Keep Private Data Outside the Git Repo (`--data-dir` / `--out-dir` / `--out-html`)

Prefer keeping your private ledger in a separate folder outside this repository? Point the single upstream engine directly at any external directory:

```bash
python3 app/scripts/core.py --data-dir /path/to/private/data
python3 app/scripts/export_csv.py --data-dir /path/to/private/data --out-dir /path/to/private/outputs
python3 app/scripts/build_site.py --data-dir /path/to/private/data --out-html /path/to/private/outputs/index.html
```

---

## Repository Structure

```text
home-ledger-harness/
├── .github/workflows/ci.yml         # CI: strict tsc + $0.00 demo validation + syntax check
├── package.json                     # Minimal devDependency (typescript only) & build scripts
├── tsconfig.json                    # Strict framework-free TypeScript config (ES2020)
├── AGENTS.md                        # Master operating manual for all AI agents
├── CLAUDE.md                        # Quick pointer for Claude Code
├── SKILL.md                         # Skill definition for Antigravity & harnesses
├── schemas/                         # Formal JSON Schemas (Draft 2020-12)
│   ├── receipt.schema.json
│   ├── base_costs.schema.json
│   ├── whitelist_prices.schema.json
│   ├── household_config.schema.json
│   └── assets_liabilities.schema.json
├── app/
│   ├── scripts/
│   │   ├── core.py                  # Loader, rollup engine, $0.00 validator
│   │   ├── build_site.py            # Auto-compiles TS & bundles standalone HTML
│   │   ├── export_csv.py            # UTF-8-SIG CSV exporter
│   │   ├── filter_flyer.py          # Reverse Flyer Filtering CLI (Real Deal vs Fake Sale)
│   │   ├── generate_demo_data.py    # Deterministic 6-month synthetic generator
│   │   └── serve.sh                 # Local HTTP server with auto-reload
│   └── web/
│       ├── styles.css               # Base layout, Share Center modal & mobile card-table CSS
│       ├── themes.css               # 12 independent [data-theme] skins × 3 [data-layout] modes
│       └── src/                     # Strict TypeScript source
│           ├── types.ts             # Domain & UI types aligned with schemas/
│           ├── themes.ts            # 12-skin × 5-group registry & Chart.js sync
│           ├── components.ts        # Shared helpers, tab nav & mobile table enhancer
│           ├── share.ts             # Local 2× Retina Canvas Share Center (5 card types)
│           └── tabs/                # 7 modular tab renderers
├── demo_data/                       # 100% synthetic 6-month demo dataset
└── docs/
    ├── index.html                   # Pre-built interactive demo for GitHub Pages
    ├── PROJECT_STORY.md             # Deep-dive blog story & ecosystem comparison
    └── screenshots/                 # Retina preview screenshots for README & blog
```

---

## License

MIT © 2026 Home Ledger Harness Contributors
