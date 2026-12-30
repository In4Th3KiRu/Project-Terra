# Project-Terra

English | [简体中文](./README_ZH.md)

A self-hosted, zero-dependency Steam multi-region deals and historical-low price monitor built with Python's standard library, SQLite, and vanilla JavaScript.

## Features

- **Multi-Region Native Pricing**: Switch between 8 popular Steam Store regions (`CN / CNY`, `US / USD`, `JP / JPY`, `TR / MENA-USD`, `HK / HKD`, `EU / EUR`, `UK / GBP`, `UA / UAH`). All prices are fetched directly in each region's native Steam currency with **no FX conversion**.
- **Bilingual UI (`中文` / `EN`)**: Instant client-side language switching with localized game titles, edition labels, and Steam review summaries.
- **Smart Deadline-Locked Polling**: Active discounted games parse and lock their sale expiration timestamp in Beijing Time (UTC+8) and skip redundant polling until the sale ends (or enters the final 36 hours for exact-minute calibration). Unlisted games refresh every 2 hours.
- **Four Channels**:
  - **Top Deals**: Configurable filters for minimum discount (default `≥65%`), positive rating (default `≥80%`), review count (default `≥1,000`), and historical-low-only toggle.
  - **Historical Lows**: Highlights games hitting or matching historical discount lows (cross-checked via CheapShark USD discount signals with local regional observed-low veto).
  - **Free to Keep**: Strictly tracks limited-time `-100%` paid games (regular F2P titles and free weekends excluded).
  - **Watchlist**: Per-region tracked games with target price thresholds, reference low prices, and pure SVG daily price curves.
- **Validated Edition Tiers**: Parses Steam `package_groups` into up to 3 tiers with real edition name validation (`Standard`, `Deluxe`, `Gold`, `Ultimate`, etc.), filtering out multi-packs, commercial licenses, soundtracks, and DLC sets.
- **Bilingual Search**: Search active deals by Chinese title, English title, edition name, or Steam AppID.
- **Zero Paid APIs & Zero pip Dependencies**: Runs purely on Python standard library + SQLite.
<img width="2704" height="3970" alt="127 0 0 1_8787_ (1)" src="https://github.com/user-attachments/assets/347dc1b9-c17f-4881-bdd4-c7326941be1c" />

## Supported Regions

| Code | Store Region | Currency | Notes |
| --- | --- | --- | --- |
| `cn` | China | `CNY` (`¥`) | Default region |
| `us` | United States | `USD` (`$`) | — |
| `jp` | Japan | `JPY` (`JP¥`) | Integer formatting |
| `tr` | Turkey | `USD` (`$`) | Steam MENA-USD regional pricing |
| `hk` | Hong Kong | `HKD` (`HK$`) | — |
| `de` | Europe | `EUR` (`€`) | Handles comma decimals (`17,99€`) |
| `gb` | United Kingdom | `GBP` (`£`) | — |
| `ua` | Ukraine | `UAH` (`₴`) | Integer formatting |

## Quick Start

Requires Python 3.10+.

```bash
git clone https://github.com/In4Th3KiRu/Project-Terra.git
cd Project-Terra
python server.py
```

Open `http://127.0.0.1:8787` in your browser.

> Newly selected regions are fetched on demand on first visit and cached in `data/terra.db`.

### Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `TERRA_HOST` | `127.0.0.1` | Server bind address |
| `TERRA_PORT` | `8787` | Server port |
| `TERRA_DEFAULT_REGION` | `cn` | Default Steam store region code |
| `TERRA_INTERVAL_SECONDS` | `7200` | Auto-sync interval in seconds (2 hours) |
| `TERRA_RADAR_COUNT` | `200` | Top-seller specials pool size per region |

## Background Wallpaper & Customization

The default background image (`public/assets/bg-terra.jpg`) was sourced from Wallhaven ([`wallhaven-4yl32g`](https://wallhaven.cc/w/4yl32g), night-view Earth imagery derived from NASA Black Marble) and is included for personal, non-commercial display only.

You can customize it at any time:
- **Replace**: Drop your own local image at `public/assets/bg-terra.jpg` and hard-refresh the browser (`Ctrl + F5`).
- **Disable**: Remove `public/assets/bg-terra.jpg` to use a pure `#000000` minimalist dark canvas.

## Project Structure

```text
Project-Terra/
├── server.py               # Built-in HTTP server, SQLite storage, Steam collector & scheduler
├── public/
│   ├── index.html          # Single-page dashboard markup
│   ├── styles.css          # Minimalist dark cosmic styling
│   ├── app.js              # Client state, ZH/EN i18n, region switcher, SVG chart
│   ├── favicon.svg         # Site icon
│   └── assets/
│       └── bg-terra.jpg    # Customizable background image
├── data/                   # Auto-created local SQLite database (gitignored)
├── LICENSE                 # PolyForm Noncommercial License 1.0.0
├── README.md
└── README_ZH.md
```

## Notes on Data Privacy

- All tracked watchlists, regional price snapshots, and sync logs are stored locally in `data/terra.db` (excluded via `.gitignore`).
- No telemetry, accounts, or third-party tracking scripts are included.

## License

Copyright 2026 [In4Th3KiRu](https://github.com/In4Th3KiRu).

Licensed under the [**PolyForm Noncommercial License 1.0.0**](./LICENSE). You may use, study, modify, and redistribute this project for **non-commercial purposes**, provided that you retain the original copyright and license notices. **Commercial use is strictly prohibited.**
