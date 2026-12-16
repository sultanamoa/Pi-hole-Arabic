#!/usr/bin/env bash
# Maintainer tool (needs python3): generate patches/<version>/ from a pristine Pi-hole web checkout.
# usage: tools/build-patches.sh <pristine admin dir> <web version, e.g. v6.6.1>
set -euo pipefail
SRC="${1:?pristine admin dir}"; VER="${2:?version}"
HERE="$(cd "$(dirname "$0")/.." && pwd)"; OUT="$HERE/patches/$VER"; mkdir -p "$OUT"
FILES="header.lp:scripts/lua/header.lp sidebar.lp:scripts/lua/sidebar.lp footer.lp:scripts/lua/footer.lp login.lp:login.lp"
python3 -I "$HERE/tools/patch-header.py" "$SRC/scripts/lua/header.lp" "$OUT/header.lp"
python3 -I "$HERE/tools/patch-brand.py" header "$OUT/header.lp" "$OUT/header.lp"
for k in sidebar footer login; do python3 -I "$HERE/tools/patch-brand.py" "$k" "$SRC/$( [ $k = login ] && echo login.lp || echo scripts/lua/$k.lp )" "$OUT/$k.lp"; done
: > "$OUT/SHA256SUMS.original"; : > "$OUT/SHA256SUMS.patched"
for kf in $FILES; do n=${kf%%:*}; p=${kf#*:}
  (cd "$SRC" && sha256sum "$p") >> "$OUT/SHA256SUMS.original"
  h=$(sha256sum "$OUT/$n" | cut -d' ' -f1); printf '%s  %s\n' "$h" "$p" >> "$OUT/SHA256SUMS.patched"
done
echo "patches/$VER generated"
