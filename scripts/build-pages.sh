#!/bin/sh
# Build the static copy of the installation for GitHub Pages into web/dist-pages.
# GitHub Pages cannot run the data server, so this takes a snapshot of every API route the
# site reads (from the local cache, no outbound requests) and builds the site against it.
set -e
cd "$(dirname "$0")/.."
PORT=${SNAPSHOT_PORT:-3999}
OUT=web/public/data
mkdir -p "$OUT"

NO_REFRESH=1 PORT=$PORT npx tsx src/server.ts >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER 2>/dev/null || true' EXIT
for i in 1 2 3 4 5 6 7 8 9 10; do curl -sf "http://localhost:$PORT/api/health" >/dev/null && break; sleep 1; done

fetch() { curl -sf "http://localhost:$PORT$2" -o "$OUT/$1.json"; echo "  $1.json  $(wc -c < "$OUT/$1.json" | tr -d ' ') bytes"; }
echo "Snapshot of the API:"
fetch funnel    "/api/funnel"
fetch us        "/api/funnel?country=USA"
fetch detected  "/api/detected"
fetch detected-isr "/api/detected?country=ISR"
fetch cases     "/api/cases?limit=2000"
fetch news      "/api/news?hours=24&limit=300"
fetch survivors "/api/survivors"
fetch origins   "/api/origins"
date -u +"%Y-%m-%dT%H:%M:%SZ" > "$OUT/snapshot.txt"

npx vite build web --mode pages
# the film itself is not for the public site, and one file is larger than GitHub allows
rm -rf web/dist-pages/film/*.mp4 web/dist-pages/film/*.m4a web/dist-pages/film/branches
# watch.html, the solo version, plays the lighter web copy of the film (clips/web, under GitHub's 100 MB limit)
if [ -f clips/web/404-main.mp4 ]; then
  mkdir -p web/dist-pages/film/branches
  cp clips/web/404-main.mp4 web/public/film/outro_ironic.m4a web/dist-pages/film/
  cp web/public/film/branches/*.mp4 web/dist-pages/film/branches/
  cp web/src/film/graph.json web/dist-pages/film/graph.json
fi
# the front page of the public site is the guide; the data piece (index.html in the source) becomes art.html
mv web/dist-pages/index.html web/dist-pages/art.html
mv web/dist-pages/guide.html web/dist-pages/index.html
touch web/dist-pages/.nojekyll
echo "Built web/dist-pages"
