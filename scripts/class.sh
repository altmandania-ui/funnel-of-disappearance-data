#!/bin/sh
# One command for a class screening: opens a public https address for this laptop (a Cloudflare
# quick tunnel, no account), builds, and starts the server with that address in the QR code.
# Stop everything with Ctrl+C.
set -e
cd "$(dirname "$0")/.."
command -v cloudflared >/dev/null || { echo "cloudflared is missing: brew install cloudflared"; exit 1; }
KEY="${CONTROL_KEY:-$(node -e 'console.log(require("crypto").randomBytes(4).toString("hex"))')}"
LOG="$(mktemp -t tunnel)"
cloudflared tunnel --url http://localhost:3000 >"$LOG" 2>&1 &
TUNNEL=$!
trap 'kill $TUNNEL 2>/dev/null' EXIT INT TERM
echo "Opening the public address…"
URL=""
for i in $(seq 1 40); do
  URL=$(grep -o 'https://[a-z0-9-]*\.trycloudflare\.com' "$LOG" | head -1)
  [ -n "$URL" ] && break
  sleep 1
done
[ -n "$URL" ] || { echo "No address from cloudflared. Is the laptop online? Log: $LOG"; exit 1; }
npm run build >/dev/null
echo ""
echo "  PROJECTOR (open on this laptop, full screen, click once):  http://localhost:3000/film?key=$KEY"
echo "  CONTROL   (second tab or second laptop/phone):              $URL/control?key=$KEY"
echo "  PHONES    scan the QR code on the projector"
echo ""
echo "  Start this 5 minutes before class: a new address is slow for its first minute."
echo ""
PUBLIC_URL="$URL" CONTROL_KEY="$KEY" TESTIMONIES_URL="${TESTIMONIES_URL:-https://altmandania-ui.github.io/funnel-of-disappearance-data/testimonies.html}" npx tsx src/server.ts
