#!/usr/bin/env bash
# Maintainer tool (needs git + python3): add support for a new Pi-hole web release.
# usage: tools/add-version.sh <web tag, e.g. v6.7> [pihole docker image tag, e.g. 2027.01.0] [--source <pristine admin dir>]
# 1. fetches the upstream tag from github.com/pi-hole/web (or uses --source)   2. regenerates patches/<tag>/ (+ SHA256SUMS)
# via tools/build-patches.sh, which fails if any anchor is missing   3. records the matching official Docker image in
# patches/<tag>/IMAGE, which CI uses as the test-matrix entry.  Review the diff, run tests/integration.sh, then commit.
set -euo pipefail
VER=""; IMAGE=""; SRC=""
while [ $# -gt 0 ]; do case "$1" in
  --source) SRC="${2:?}"; shift 2;; -h|--help) sed -n '2,6p' "$0"; exit 0;;
  *) if [ -z "$VER" ]; then VER="$1"; elif [ -z "$IMAGE" ]; then IMAGE="$1"; else echo "too many arguments" >&2; exit 2; fi; shift;; esac; done
[ -n "$VER" ] || { echo "usage: $0 <web tag> [docker image tag] [--source dir]" >&2; exit 2; }
case "$VER" in v[0-9]*) ;; *) echo "web tag must look like v6.6.1" >&2; exit 2;; esac
HERE="$(cd "$(dirname "$0")/.." && pwd)"
if [ -z "$SRC" ]; then
  TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
  git ls-remote --exit-code --tags https://github.com/pi-hole/web "refs/tags/$VER" >/dev/null || { echo "tag $VER not found in pi-hole/web" >&2; exit 1; }
  git -c advice.detachedHead=false clone -q --depth 1 --branch "$VER" https://github.com/pi-hole/web "$TMP/web"; SRC="$TMP/web"
fi
for f in scripts/lua/header.lp scripts/lua/sidebar.lp scripts/lua/footer.lp login.lp; do [ -f "$SRC/$f" ] || { echo "missing $f in source" >&2; exit 1; }; done
"$HERE/tools/build-patches.sh" "$SRC" "$VER"
if [ -n "$IMAGE" ]; then printf '%s\n' "$IMAGE" > "$HERE/patches/$VER/IMAGE"; fi
echo "patches/$VER ready. Next: bash tests/integration.sh (PIHOLE_IMAGE=pihole/pihole:<tag> bash tests/integration.sh), review 'git diff', commit."
