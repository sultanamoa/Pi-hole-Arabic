# Security Policy

## Reporting a vulnerability

Please report vulnerabilities **privately** through GitHub Security Advisories (the repository's *Security* tab, then *Report a vulnerability*). Do not open public issues for security problems.

## Scope

In scope: the installer scripts (`install.sh`, `uninstall.sh`, `update.sh`, `lib/`), the patched Pi-hole files in `patches/`, and the overlay code in `soc/` (CSS/JS).

Out of scope: vulnerabilities in Pi-hole itself (report them to the [Pi-hole project](https://github.com/pi-hole)), and in third-party libraries loaded from the Pi-hole installation.

## Privacy

This project does **not** collect telemetry, make analytics calls, or send data anywhere. Fonts are bundled locally.

## Supported versions

Only the Pi-hole web version listed in the README is supported.
