#!/bin/sh
# Pack everything the online copy of the screening needs that is not in git, into one file:
# the built site (with the open-licence fonts), the data cache, and the film's web copy
# (clips/web/404-main.mp4, a lighter copy of the main film) with the clips and the song as they are.
# The file is then uploaded to the GitHub release "online"; the host downloads it (fetch-online.sh).
set -e
cd "$(dirname "$0")/.."
[ -f clips/web/404-main.mp4 ] || { echo "clips/web/404-main.mp4 is missing: make the web copy of the film first"; exit 1; }
OPEN_FONTS=1 npx vite build web
STAGE=$(mktemp -d)
mkdir -p "$STAGE/web/public/film/branches"
cp -R web/dist "$STAGE/web/dist"
# the build copies the laptop's full-size film into dist; the server never reads it from there
rm -rf "$STAGE"/web/dist/film/*.mp4 "$STAGE"/web/dist/film/*.m4a "$STAGE/web/dist/film/branches"
cp -R cache "$STAGE/cache"
cp clips/web/404-main.mp4 web/public/film/outro_ironic.m4a "$STAGE/web/public/film/"
cp web/public/film/branches/*.mp4 "$STAGE/web/public/film/branches/"
tar -czf clips/online-bundle.tar.gz -C "$STAGE" web cache
rm -rf "$STAGE"
npx vite build web   # back to the laptop's own build
ls -lh clips/online-bundle.tar.gz
