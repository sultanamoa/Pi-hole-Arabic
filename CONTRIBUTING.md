# Contributing

Thanks for helping! Issues and pull requests are welcome.

## Issues

Include your Pi-hole web / Core / FTL versions, language and theme, browser, and a screenshot if relevant. Do not post private IPs or device names.

## Translations

Arabic strings live in `soc/i18n/ar.js`. Add or fix entries there, keeping the English key unchanged. Keep terminology consistent with existing entries.

## Supporting a new Pi-hole version

Patches live under `patches/<version>/` (e.g. `patches/v6.6.1`). To add a version:

1. Get a pristine copy of the new Pi-hole web `admin` directory (from a test machine, never production).
2. Run `tools/build-patches.sh <pristine admin dir> <version>` (e.g. `v6.7.0`) to generate `patches/<version>/`.
3. Verify the overlay visually in both languages and themes, and check `SHA256SUMS.*`.
4. Update the README's supported-versions section and the changelog.

## Pull requests

Keep changes focused, test on a disposable Pi-hole, and describe what you verified. Contributions are licensed under EUPL-1.2.
