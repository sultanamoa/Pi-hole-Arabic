# shellcheck shell=bash disable=SC2034  # sourced library: variables are used by install/uninstall/update
# shared helpers (sourced). Pure bash + coreutils + sha256sum; no python needed. Never restarts any service.
set -euo pipefail
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKUP_ROOT="${PIHOLE_ARABIC_BACKUP:-/var/backups/pihole-arabic}"
# name:path-relative-to-admin   (header is always installed; the other three only with --remove-donate)
FILES="header:scripts/lua/header.lp sidebar:scripts/lua/sidebar.lp footer:scripts/lua/footer.lp login:login.lp"
say() { printf '%s\n' "$*"; }
die() { printf 'ERROR: %s\n' "$*" >&2; exit 1; }
need_root() { [ "$(id -u)" = 0 ] || die "must run as root (try: sudo $0)"; }
sha() { sha256sum "$1" | cut -d' ' -f1; }
sum_of() { awk -v p="$2" '$2==p {print $1}' "$1"; }   # <sums file> <path>

detect_admin() {
  if [ -n "${PIHOLE_ADMIN:-}" ]; then ADMIN="${PIHOLE_ADMIN%/}"
  else
    local root="" home=""
    if command -v pihole-FTL >/dev/null 2>&1; then
      root=$(pihole-FTL --config webserver.paths.webroot 2>/dev/null | head -1 || true)
      home=$(pihole-FTL --config webserver.paths.webhome 2>/dev/null | head -1 || true)
    fi
    ADMIN=""
    if [ -n "$root" ]; then home="${home#/}"; home="${home%/}"; ADMIN="${root%/}${home:+/$home}"; fi
    [ -f "$ADMIN/scripts/lua/header.lp" ] || ADMIN="/var/www/html/admin"
  fi
  [ -f "$ADMIN/scripts/lua/header.lp" ] || die "Pi-hole web directory not found (looked at: $ADMIN). Set PIHOLE_ADMIN=/path/to/admin"
}
detect_version() {
  VER=""
  if [ -e "$ADMIN/.git" ] && command -v git >/dev/null 2>&1; then VER=$(git -c safe.directory='*' -C "$ADMIN" describe --tags 2>/dev/null | head -1 || true); fi
  if [ -z "$VER" ] && [ -f /etc/pihole/versions ]; then VER=$(sed -n 's/^WEB_VERSION=//p' /etc/pihole/versions | head -1); fi
  [ -n "$VER" ] || die "cannot determine the Pi-hole web version"
}
need_patches() {
  PDIR="$REPO/patches/$VER"
  if [ ! -d "$PDIR" ]; then
    say "Pi-hole web version $VER is not supported. Supported: $(ls "$REPO/patches" 2>/dev/null | tr '\n' ' ')"
    die "nothing was changed"
  fi
  [ -d "$REPO/soc" ] || die "soc/ directory missing next to the scripts"
}
