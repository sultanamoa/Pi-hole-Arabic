<div align="center">

<img src="soc/img/lion.svg" alt="Project logo" width="96">

# Pi-hole Arabic UI

**A professional Arabic (RTL) / English overlay for the Pi-hole v6 web interface, inspired by SOC, Grafana and Elastic SIEM dashboards**

[العربية](README.md) · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

`EUPL-1.2` · `Pi-hole web v6.6.1` · `no telemetry`

</div>

> An **unofficial**, independent community project. Not affiliated with or endorsed by Pi-hole LLC. Pi-hole® is a trademark of Pi-hole LLC.

![Dashboard, dark Arabic](docs/screenshots/dashboard-dark-ar.png)

## Features

- Full Arabic with true **RTL** layout, plus English LTR; language switch in the top bar.
- Dark by default with a light mode; SOC / Grafana / Elastic SIEM inspired design.
- System health panel (CPU, memory, temperature, load, uptime) and service status.
- KPI cards (total queries, blocked, percentage blocked, domains on lists) and charts.
- Structured, responsive tables and query logs.
- Pi-hole's 7 themes with a theme menu in the top bar.
- Bundled IBM Plex Sans / Plex Sans Arabic fonts (OFL-1.1), no external requests.
- No FTL restart needed; fully removable with backups.

| Query log | Settings | Mobile |
|---|---|---|
| ![](docs/screenshots/querylog-dark-ar.png) | ![](docs/screenshots/settings-dark-en.png) | <img src="docs/screenshots/mobile-dark-ar.png" width="200"> |

![Light mode](docs/screenshots/dashboard-light-en.png)

![The 7 Pi-hole themes](docs/screenshots/themes-grid.png)

## Supported versions

Tested and supported: **Pi-hole web v6.6.1 only** (Core v6.6 / FTL v6.9). Any other version is **refused by the installer**.

## Install

```bash
git clone https://github.com/sultanamoa/Pi-hole-Arabic.git
cd Pi-hole-Arabic
sudo bash install.sh
```

Options:

```bash
sudo bash install.sh --dry-run         # preview, change nothing
```

**Docker:** copy the repo into the container and run the installer as root:

```bash
docker cp Pi-hole-Arabic pihole:/tmp/
docker exec -u root pihole bash /tmp/Pi-hole-Arabic/install.sh
```

> Example only; adjust the container name. Verified against the official `pihole/pihole` image (the copy lands in `/tmp/Pi-hole-Arabic`; remove it afterwards with `docker exec pihole rm -rf /tmp/Pi-hole-Arabic`). The overlay lives inside the container filesystem, so run `update.sh` again after recreating the container, or mount `/var/www/html/admin` as a volume.

## Uninstall

```bash
sudo bash uninstall.sh
```

Restores the original Pi-hole files from the backups.

## After a Pi-hole update

`pihole -up` resets the stock web files. Afterwards run:

```bash
sudo bash update.sh
```

It re-applies the interface if the new version is supported.

## Backups

Original files are saved before modification in `/var/backups/pihole-arabic` (override with `PIHOLE_ARABIC_BACKUP`).

## Translation status

Measured coverage: **91.3 %** of the unique visible strings (683 of 748) on 19 pages in Arabic mode, with Expert settings enabled (`node tools/i18n-coverage.mjs`, Pi-hole web v6.6.1). Setting descriptions from the Pi-hole API and dates are translated; the remaining English text is mostly the long help paragraphs on the DNS/DHCP/API/Teleporter pages. Dates use a locally bundled Arabic moment.js locale with Latin digits.

## Known issues

- The LCARS theme frame stays LTR in Arabic, and SOC dashboard panels are not shown under LCARS.
- Filesystem usage is not exposed by the Pi-hole API, so it shows "Not available".
- The theme chosen in the top bar is stored **per browser**.
- A Pi-hole update resets the files; run `update.sh`.
- Unsupported versions are refused.

## Adding a new Pi-hole version (maintainers)

As of this writing v6.6.1 is the latest upstream web release. When a new one appears: `tools/add-version.sh <web tag> <pihole image tag>` (needs git + python3) fetches the upstream tag, regenerates `patches/<tag>/` with hashes (it fails if an anchor is missing) and records the matching Docker image in `patches/<tag>/IMAGE`. CI then tests that version in a matrix (install, reinstall, uninstall, DNS) and checks that all patches are reproducible from upstream. Review the result visually before releasing.

## Maintainer

Maintained by [sultanamoa](https://github.com/sultanamoa), developed with the assistance of AI tools.

## License and notices

- **EUPL-1.2** (same as the Pi-hole web interface); upstream copyright retained (see [NOTICE](NOTICE)).
- IBM Plex fonts: SIL OFL-1.1.
- The lion logo (`soc/img/lion.svg` and the favicons derived from it) is owned by sultanamoa, all rights reserved. It is **excluded** from the EUPL-1.2 licence and may not be reused outside this project without permission.
- Unofficial project; Pi-hole® is a trademark of Pi-hole LLC.
