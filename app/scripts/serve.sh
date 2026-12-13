#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
PORT="${PORT:-8766}"

if [[ "${1:-}" == "--demo" ]] || [[ ! -d "$PROJECT_ROOT/outputs/site" ]]; then
  SERVE_DIR="$PROJECT_ROOT/docs"
else
  SERVE_DIR="$PROJECT_ROOT/outputs/site"
fi

LAN_IP="$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || echo "127.0.0.1")"

echo "Serving Home Ledger Harness dashboard from: $SERVE_DIR"
echo "  Local URL : http://localhost:${PORT}"
echo "  LAN URL   : http://${LAN_IP}:${PORT}"
echo "Auto-reload is enabled (polls every 2.5s). Press Ctrl+C to stop."

exec python3 -m http.server "$PORT" --bind 0.0.0.0 --directory "$SERVE_DIR"
