#!/bin/sh
# On the host: download the bundle made by pack-online.sh and unpack it over the checkout.
set -e
cd "$(dirname "$0")/.."
URL=${ONLINE_BUNDLE_URL:-https://github.com/altmandania-ui/funnel-of-disappearance-data/releases/download/online/online-bundle.tar.gz}
curl -fL --retry 3 "$URL" -o /tmp/online-bundle.tar.gz
tar -xzf /tmp/online-bundle.tar.gz
rm /tmp/online-bundle.tar.gz
ls -lh web/public/film web/public/film/branches
