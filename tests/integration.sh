#!/usr/bin/env bash
# Integration test: real install / reinstall / uninstall inside a throwaway official Pi-hole container.
# Usage: bash tests/integration.sh   (needs docker; PIHOLE_IMAGE overrides the image)
set -euo pipefail
IMG="${PIHOLE_IMAGE:-pihole/pihole:2026.11.0}"
NAME="pha-ci-$$"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
FILES="scripts/lua/header.lp scripts/lua/sidebar.lp scripts/lua/footer.lp login.lp"
ADMIN=/var/www/html/admin
fail() { echo "FAIL: $*" >&2; exit 1; }
ex() { docker exec "$NAME" bash -c "$1"; }

docker run -d --name "$NAME" -e TZ=UTC -e FTLCONF_webserver_api_password="ci-$RANDOM$RANDOM" "$IMG" >/dev/null
trap 'docker rm -f "$NAME" >/dev/null 2>&1 || true' EXIT

for _ in $(seq 1 60); do
  [ "$(ex "curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1/admin/login" || true)" = 200 ] && break; sleep 2
done
[ "$(ex "curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1/admin/login")" = 200 ] || fail "Pi-hole web did not come up"
WEBV="$(ex "git -C $ADMIN describe --tags 2>/dev/null || sed -n s/^WEB_VERSION=//p /etc/pihole/versions")"
echo "web version: $WEBV"
[ -z "${EXPECT_WEB:-}" ] || [ "$WEBV" = "$EXPECT_WEB" ] || fail "image has web $WEBV, expected $EXPECT_WEB (fix patches/<ver>/IMAGE)"

orig="$(ex "cd $ADMIN && sha256sum $FILES")"
docker cp "$ROOT" "$NAME:/tmp/pha"

ex "bash /tmp/pha/install.sh"
grep -q 'soc/css/soc.css' <<<"$(ex "curl -s http://127.0.0.1/admin/login")" || fail "login page does not load soc.css"
for a in soc/css/soc.css soc/js/boot.js soc/i18n/ar.js soc/img/lion.svg; do
  [ "$(ex "curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1/admin/$a")" = 200 ] || fail "$a not served"
done
[ "$(ex "cd $ADMIN && sha256sum $FILES")" != "$orig" ] || fail "install changed nothing"
echo "PASS install"

ex "bash /tmp/pha/install.sh" >/dev/null || fail "reinstall not idempotent"
echo "PASS reinstall"

ex "bash /tmp/pha/uninstall.sh"
[ "$(ex "cd $ADMIN && sha256sum $FILES")" = "$orig" ] || fail "uninstall did not restore original files"
ex "test ! -e $ADMIN/soc" || fail "soc/ still present after uninstall"
grep -q 'soc/css/soc.css' <<<"$(ex "curl -s http://127.0.0.1/admin/login")" && fail "login page still references soc.css"
echo "PASS uninstall (originals byte-identical)"

grep -q . <<<"$(ex "dig @127.0.0.1 pi.hole +short +time=2 +tries=2")" || fail "DNS did not answer"
echo "PASS DNS still answering"
