#!/usr/bin/env bash
# Starts a throwaway official Pi-hole container, installs the overlay with install.sh, runs tests/browser.mjs against it.
# Usage: bash tests/browser.sh   (needs docker + node + playwright; PIHOLE_IMAGE / PORT override defaults)
set -euo pipefail
IMG="${PIHOLE_IMAGE:-pihole/pihole:2026.11.0}"; PORT="${PORT:-18080}"; NAME="pha-browser-$$"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; PW="ci-$RANDOM$RANDOM$RANDOM"
docker run -d --name "$NAME" -e TZ=UTC -e FTLCONF_webserver_api_password="$PW" -p "127.0.0.1:$PORT:80" "$IMG" >/dev/null
trap 'docker rm -f "$NAME" >/dev/null 2>&1 || true' EXIT
for _ in $(seq 1 60); do [ "$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$PORT/admin/login" || true)" = 200 ] && break; sleep 2; done
docker cp "$ROOT" "$NAME:/tmp/Pi-hole-Arabic"
docker exec -u root "$NAME" bash /tmp/Pi-hole-Arabic/install.sh | tail -1
PIHOLE_URL="http://127.0.0.1:$PORT/admin" PIHOLE_PASSWORD="$PW" node "$ROOT/tests/browser.mjs"
