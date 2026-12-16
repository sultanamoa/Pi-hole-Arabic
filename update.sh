#!/usr/bin/env bash
# Run after `pihole -up`: re-applies the overlay if the new web version is supported. usage: update.sh [--dry-run] [--help]
. "$(dirname "$0")/lib/common.sh"
for a in "$@"; do case "$a" in --dry-run) ;; -h|--help) sed -n '2,2p' "$0"; exit 0;; *) die "unknown option: $a";; esac; done
need_root; detect_admin; detect_version; need_patches   # aborts with a clear message when unsupported
args=("$@"); if [ -f "$ADMIN/soc/INSTALLED" ] && grep -qx 'remove_donate=1' "$ADMIN/soc/INSTALLED"; then args+=(--remove-donate); fi
exec "$REPO/install.sh" "${args[@]}"
