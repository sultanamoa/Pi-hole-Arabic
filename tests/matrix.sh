#!/usr/bin/env bash
# Prints the CI matrix (JSON) from patches/<web version>/IMAGE (official pihole/pihole image tag per supported web version).
set -euo pipefail
cd "$(dirname "$0")/.."
sep=""; printf '{"include":['
for d in patches/*/; do v=$(basename "$d"); [ -f "$d/IMAGE" ] || continue
  printf '%s{"web":"%s","image":"%s"}' "$sep" "$v" "$(tr -d '[:space:]' < "$d/IMAGE")"; sep=","; done
printf ']}\n'
