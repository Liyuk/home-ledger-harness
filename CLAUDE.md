# CLAUDE.md

Read [`AGENTS.md`](./AGENTS.md) as the authoritative operating manual for this repository.

## Quick Rules for Claude Code
- **Never commit `data/`, `inbox/`, or `outputs/`** — they are gitignored personal household data.
- **Always conform to `schemas/*.schema.json`** when writing or updating JSON files.
- **Always verify after any data or UI edit**:
  1. `python3 app/scripts/core.py` (or `--demo` when working on the demo)
  2. `python3 app/scripts/build_site.py` (or `--demo` to rebuild `docs/index.html`)
  3. Check embedded JavaScript syntax with Node (`new Function(...)`).
- Use the **Two-Stage Receipt Pipeline** (`AGENTS.md` §4) for receipt photos and **Reverse Flyer Filtering** (`AGENTS.md` §5) for grocery flyers.
