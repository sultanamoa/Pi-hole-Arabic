#!/usr/bin/env bash
# Install the Pi-hole Arabic UI overlay. Run as root on the Pi-hole host.
# usage: install.sh [--dry-run] [--remove-donate] [--help]
. "$(dirname "$0")/lib/common.sh"
DRY=0; DONATE=0
for a in "$@"; do case "$a" in
  --dry-run) DRY=1;; --remove-donate) DONATE=1;;
  -h|--help) sed -n '2,3p' "$0"; say "  --dry-run        show what would happen, change nothing
  --remove-donate  also remove Pi-hole's donate links (default: keep them)
Env: PIHOLE_ADMIN=/path/to/admin to override detection."; exit 0;;
  *) die "unknown option: $a";; esac; done
need_root; detect_admin; detect_version; need_patches
say "Pi-hole web dir: $ADMIN   version: $VER"

SET="header"; [ "$DONATE" = 1 ] && SET="header sidebar footer login"
TODO=""; DONE=""
# 1. check everything first — nothing is written until all files are known-good
for kf in $FILES; do n=${kf%%:*}; p=${kf#*:}
  [ -f "$ADMIN/$p" ] || die "missing file: $ADMIN/$p (nothing changed)"
  cur=$(sha "$ADMIN/$p"); orig=$(sum_of "$PDIR/SHA256SUMS.original" "$p"); pat=$(sum_of "$PDIR/SHA256SUMS.patched" "$p")
  case " $SET " in *" $n "*)
    if [ "$cur" = "$orig" ]; then TODO="$TODO $n"
    elif [ "$cur" = "$pat" ]; then DONE="$DONE $n"
    else die "$p has unexpected content (hash $cur): it was modified or is from another version. Refusing; nothing was changed."; fi;;
  *) if [ "$cur" != "$orig" ] && [ "$cur" != "$pat" ]; then die "$p has unexpected content; refusing (nothing changed)"; fi
     [ "$cur" = "$pat" ] && say "note: $p already has donate links removed (kept as is; run uninstall.sh to restore)";; esac
done
say "to install:${TODO:- (none)}   already installed:${DONE:- (none)}   soc/: will be synced"
if [ "$DRY" = 1 ]; then say "DRY-RUN: no changes made."; exit 0; fi

# 2. backups (timestamped, plus a first pristine copy per version)
TS=$(date +%Y%m%dT%H%M%S); BK="$BACKUP_ROOT/$TS"; ORIG="$BACKUP_ROOT/original-$VER"
if [ -n "$TODO" ]; then
mkdir -p "$BK" "$ORIG"; chmod 0700 "$BACKUP_ROOT"
for kf in $FILES; do p=${kf#*:}
  mkdir -p "$BK/$(dirname "$p")" "$ORIG/$(dirname "$p")"; cp -p "$ADMIN/$p" "$BK/$p"
  if [ ! -f "$ORIG/$p" ] && [ "$(sha "$ADMIN/$p")" = "$(sum_of "$PDIR/SHA256SUMS.original" "$p")" ]; then cp -p "$ADMIN/$p" "$ORIG/$p"; fi
done
[ -d "$ADMIN/soc" ] && cp -a "$ADMIN/soc" "$BK/soc"
echo "$VER" > "$BK/web_version"; say "backup: $BK (pristine copies: $ORIG)"
fi

# 3. soc/ assets (root-owned 0644/0755), swapped in via rename
NEW="$ADMIN/.soc-new.$$"; rm -rf "$NEW"; mkdir "$NEW"; cp -R "$REPO/soc/." "$NEW/"
printf 'version=%s\nremove_donate=%s\ninstalled=%s\n' "$VER" "$DONATE" "$TS" > "$NEW/INSTALLED"
chown -R root:root "$NEW"; find "$NEW" -type d -exec chmod 0755 {} +; find "$NEW" -type f -exec chmod 0644 {} +
rm -rf "$ADMIN/.soc-old"; [ -d "$ADMIN/soc" ] && mv "$ADMIN/soc" "$ADMIN/.soc-old"; mv "$NEW" "$ADMIN/soc"; rm -rf "$ADMIN/.soc-old"

# 4. patched files: write temp next to target, then atomic rename
for n in $TODO; do p=$(printf '%s\n' $FILES | awk -F: -v n="$n" '$1==n{print $2}')
  install -o root -g root -m 0644 "$PDIR/$n.lp" "$ADMIN/$p.pa-new" && mv -f "$ADMIN/$p.pa-new" "$ADMIN/$p"; done

# 5. verify
for n in $SET; do p=$(printf '%s\n' $FILES | awk -F: -v n="$n" '$1==n{print $2}')
  [ "$(sha "$ADMIN/$p")" = "$(sum_of "$PDIR/SHA256SUMS.patched" "$p")" ] || die "verification failed for $p; restore with uninstall.sh or from $BK"; done
[ -f "$ADMIN/soc/css/soc.css" ] || die "verification failed: soc/css/soc.css missing"
say "OK: overlay installed. No FTL/service restart is needed (Pi-hole v6 reads these files per request)."
