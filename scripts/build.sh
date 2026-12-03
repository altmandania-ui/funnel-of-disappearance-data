#!/bin/sh
# `npm run build`. On the laptop: build the site. On the online host (render.com sets RENDER):
# the site cannot be built there, because the photos, sounds and film are not in git, so the
# ready-made bundle is downloaded instead (see pack-online.sh).
set -e
cd "$(dirname "$0")/.."
if [ -n "$RENDER" ]; then sh scripts/fetch-online.sh; else npx vite build web; fi
