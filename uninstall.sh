#!/usr/bin/env bash
# Remove the overlay and restore the original Pi-hole files. Run as root. usage: uninstall.sh [--dry-run] [--help]
. "$(dirname "$0")/lib/common.sh"
DRY=0
for a in "$@"; do case "$a" in --dry-run) DRY=1;; -h|--help) sed -n '2,2p' "$0"; exit 0;; *) die "unknown option: $a";; esac; done
need_root; detect_admin; detect_version; need_patches
ORIG="$BACKUP_ROOT/original-$VER"; GIT=0
[ -e "$ADMIN/.git" ] && command -v git >/dev/null 2>&1 && GIT=1
say "Pi-hole web dir: $ADMIN   version: $VER"
RESTORE=""
for kf in $FILES; do n=${kf%%:*}; p=${kf#*:}
  cur=$(sha "$ADMIN/$p"); orig=$(sum_of "$PDIR/SHA256SUMS.original" "$p")
  [ "$cur" = "$orig" ] && continue
  if [ -f "$ORIG/$p" ] && [ "$(sha "$ORIG/$p")" = "$orig" ]; then RESTORE="$RESTORE $n:backup"
  elif [ "$GIT" = 1 ]; then RESTORE="$RESTORE $n:git"
  else die "$p is not original and no verified backup exists in $ORIG (nothing changed)"; fi
done
say "restore:${RESTORE:- (nothing, files already original)}   remove: $ADMIN/soc"
[ "$DRY" = 1 ] && { say "DRY-RUN: no changes made."; exit 0; }
for r in $RESTORE; do n=${r%%:*}; src=${r#*:}; p=$(printf '%s\n' $FILES | awk -F: -v n="$n" '$1==n{print $2}')
  if [ "$src" = backup ]; then install -o root -g root -m 0644 "$ORIG/$p" "$ADMIN/$p.pa-new" && mv -f "$ADMIN/$p.pa-new" "$ADMIN/$p"
  else git -c safe.directory='*' -C "$ADMIN" checkout -- "$p"; fi; done
[ -n "$ADMIN" ] && [ -d "$ADMIN/soc" ] && rm -rf "$ADMIN/soc"
for kf in $FILES; do p=${kf#*:}
  [ "$(sha "$ADMIN/$p")" = "$(sum_of "$PDIR/SHA256SUMS.original" "$p")" ] || die "verification failed for $p"; done
[ ! -e "$ADMIN/soc" ] || die "soc/ still present"
say "OK: original Pi-hole files restored, overlay removed. No restart needed."
