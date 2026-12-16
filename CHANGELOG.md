# Changelog

## v1.1.0 — 2026-12-16

- i18n: Arabic translations for the FTL config descriptions shown on the settings pages; bundled local Arabic moment.js locale (Latin digits, no CDN); `tools/i18n-coverage.mjs` and a measured coverage figure (91.3 %) in the README.
- Compatibility: `tools/add-version.sh` to add a new Pi-hole web version; CI test matrix per supported version and a patch-reproducibility check.
- Security/quality: browser test (Playwright) failing on CSP violations and page errors in ar/en, dark/light; release workflow attaching `SHA256SUMS` of the source tarball; Docker instructions verified.

## v1.0.1 — 2026-12-16

- New lion logo (owned by sultanamoa, all rights reserved; excluded from EUPL-1.2) in the UI, login page, favicons and README.
- Screenshots refreshed (test environment, synthetic data).
- Documentation: maintainer section; simplified update note.

## v1.0.0 — 2026-12-16

First public release.

- Arabic (RTL) and English (LTR) overlay for Pi-hole web **v6.6.1** (Core v6.6 / FTL v6.9).
- SOC-style dark and light design, system health panel, KPI cards, charts, tables.
- Support for Pi-hole's 7 themes with a top-bar theme menu.
- Installer, uninstaller and post-update script with backups, `--dry-run` and optional `--remove-donate`.
- Bundled IBM Plex Sans / Plex Sans Arabic fonts.
- Unsupported Pi-hole versions are refused.
