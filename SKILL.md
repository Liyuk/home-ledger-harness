---
name: home-ledger-harness
description: Operate the local-first household ledger & SKU-level grocery price radar — onboard a household, ingest receipt photos with $0.00 deterministic reconciliation, run reverse flyer filtering against the proven whitelist, update fixed base costs, and rebuild the standalone interactive HTML dashboard.
---

# Home Ledger Harness Skill

Read [`AGENTS.md`](./AGENTS.md) for the complete architecture, philosophy, and exact commands.

## When to Trigger
- The user wants to set up a local household budget / expense tracker without bank sync.
- The user drops receipt photos or order screenshots into `inbox/` (or chat) for line-item ingestion.
- The user asks to check online weekly grocery ads (or drops a flyer / promo email) and wants Reverse Flyer Filtering against `whitelist_prices.json` via `app/scripts/filter_flyer.py --stdin`.
- The user wants to update fixed monthly/annual bills (`base_costs.json`), simulate What-If savings, or inspect `$/lb` grocery price trends.

## Required Workflow
1. Validate JSON edits against `schemas/*.schema.json`.
2. Run `python3 app/scripts/core.py` (or `--demo`) to enforce `$0.00` reconciliation and math invariants.
3. Run `python3 app/scripts/build_site.py` (or `--demo`) to rebuild the standalone dashboard.
4. Keep `data/`, `inbox/`, and `outputs/` strictly local and never commit real user data.
