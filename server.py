#!/usr/bin/env python3
"""Project-Terra v0.3: Local Steam Multi-Region Deals & Historical-Low Monitor.

Zero external pip dependencies / zero API keys required.
- Steam Storefront & Search APIs (cc=<region>): Authentic native regional prices, discounts, reviews,
  sales rank, edition tiers, sale deadlines, and limited-time free-to-keep detection.
- CheapShark Public API (free, no key): Used strictly for historical-low & max-discount signal
  cross-checking in USD (NEVER converts USD into other currencies).
"""

from __future__ import annotations

import html as html_lib
import json
import math
import os
import re
import sqlite3
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

BASE_DIR = Path(__file__).resolve().parent
PUBLIC_DIR = BASE_DIR / "public"
DATA_DIR = BASE_DIR / "data"
DB_PATH = DATA_DIR / "terra.db"

HOST = os.environ.get("TERRA_HOST", "127.0.0.1")
PORT = int(os.environ.get("TERRA_PORT", "8787"))
POLL_INTERVAL_SECONDS = int(os.environ.get("TERRA_INTERVAL_SECONDS", "7200"))  # 2 hours
RADAR_TARGET_COUNT = int(os.environ.get("TERRA_RADAR_COUNT", "200"))

STEAM_APPDETAILS_URL = "https://store.steampowered.com/api/appdetails"
STEAM_SEARCH_API_URL = "https://store.steampowered.com/api/storesearch/"
STEAM_SEARCH_RESULTS_URL = "https://store.steampowered.com/search/results/"
CHEAPSHARK_DEALS_URL = "https://www.cheapshark.com/api/1.0/deals"
CHEAPSHARK_GAMES_URL = "https://www.cheapshark.com/api/1.0/games"

USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Project-Terra/0.3"

# Supported Steam Store regions (native currency, zero FX conversion)
REGIONS: dict[str, dict[str, Any]] = {
    "cn": {
        "code": "cn",
        "currency": "CNY",
        "symbol": "¥",
        "decimals": 2,
        "min_price": 1.0,
        "max_price": 15000.0,
        "label_zh": "国区 (CNY)",
        "label_en": "China (CNY)",
        "short": "CN · CNY",
    },
    "us": {
        "code": "us",
        "currency": "USD",
        "symbol": "$",
        "decimals": 2,
        "min_price": 0.2,
        "max_price": 2500.0,
        "label_zh": "美区 (USD)",
        "label_en": "US (USD)",
        "short": "US · USD",
    },
    "jp": {
        "code": "jp",
        "currency": "JPY",
        "symbol": "JP¥",
        "decimals": 0,
        "min_price": 30.0,
        "max_price": 250000.0,
        "label_zh": "日区 (JPY)",
        "label_en": "Japan (JPY)",
        "short": "JP · JPY",
    },
    "tr": {
        "code": "tr",
        "currency": "USD",
        "symbol": "$",
        "decimals": 2,
        "min_price": 0.2,
        "max_price": 2500.0,
        "label_zh": "土耳其区 (MENA-USD)",
        "label_en": "Turkey (MENA-USD)",
        "short": "TR · USD",
    },
    "hk": {
        "code": "hk",
        "currency": "HKD",
        "symbol": "HK$",
        "decimals": 2,
        "min_price": 1.0,
        "max_price": 20000.0,
        "label_zh": "港区 (HKD)",
        "label_en": "Hong Kong (HKD)",
        "short": "HK · HKD",
    },
    "de": {
        "code": "de",
        "currency": "EUR",
        "symbol": "€",
        "decimals": 2,
        "min_price": 0.2,
        "max_price": 2500.0,
        "label_zh": "欧区 (EUR)",
        "label_en": "Europe (EUR)",
        "short": "EU · EUR",
    },
    "gb": {
        "code": "gb",
        "currency": "GBP",
        "symbol": "£",
        "decimals": 2,
        "min_price": 0.2,
        "max_price": 2500.0,
        "label_zh": "英区 (GBP)",
        "label_en": "UK (GBP)",
        "short": "UK · GBP",
    },
    "ua": {
        "code": "ua",
        "currency": "UAH",
        "symbol": "₴",
        "decimals": 0,
        "min_price": 5.0,
        "max_price": 80000.0,
        "label_zh": "乌克兰区 (UAH)",
        "label_en": "Ukraine (UAH)",
        "short": "UA · UAH",
    },
}

DEFAULT_REGION = os.environ.get("TERRA_DEFAULT_REGION", "cn").lower()
if DEFAULT_REGION not in REGIONS:
    DEFAULT_REGION = "cn"


def normalize_region(raw: str | None) -> str:
    code = (raw or DEFAULT_REGION).strip().lower()
    return code if code in REGIONS else DEFAULT_REGION


def region_meta(region: str) -> dict[str, Any]:
    return REGIONS[normalize_region(region)]


DEFAULT_GAMES = [
    {"appid": 2358720, "name": "黑神话：悟空", "name_en": "Black Myth: Wukong", "ref_low_price": 214.4, "target_price": 200.0},
    {"appid": 1091500, "name": "赛博朋克 2077", "name_en": "Cyberpunk 2077", "ref_low_price": 104.3, "target_price": 100.0},
    {"appid": 1245620, "name": "艾尔登法环", "name_en": "ELDEN RING", "ref_low_price": 178.8, "target_price": 160.0},
    {"appid": 1086940, "name": "博德之门 3", "name_en": "Baldur's Gate 3", "ref_low_price": 223.5, "target_price": 200.0},
    {"appid": 1174180, "name": "Red Dead Redemption 2", "name_en": "Red Dead Redemption 2", "ref_low_price": 69.75, "target_price": 75.0},
    {"appid": 367520, "name": "Hollow Knight", "name_en": "Hollow Knight", "ref_low_price": 29.0, "target_price": 29.0},
]

DB_LOCK = threading.Lock()
SYNC_LOCK = threading.Lock()
QUEUE_LOCK = threading.Lock()
PENDING_REGIONS: list[str] = []


def make_sync_state(region: str) -> dict[str, Any]:
    return {
        "region": region,
        "running": False,
        "queued": False,
        "stage": "",
        "progress": 0,
        "eta_seconds": 0,
        "eta_updated_at": 0.0,
        "last_run_at": None,
        "next_run_at": None,
        "last_summary": None,
        "last_error": None,
        "interval_seconds": POLL_INTERVAL_SECONDS,
    }


SYNC_STATES: dict[str, dict[str, Any]] = {r: make_sync_state(r) for r in REGIONS}


def set_sync_progress(region: str, pct: int, eta_seconds: int | None = None) -> None:
    st = SYNC_STATES[region]
    st["progress"] = max(0, min(100, int(pct)))
    if eta_seconds is not None:
        st["eta_seconds"] = max(1, int(eta_seconds))
        st["eta_updated_at"] = time.time()


def now_iso() -> str:
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")


def today_str() -> str:
    return datetime.now().strftime("%Y-%m-%d")


def get_conn() -> sqlite3.Connection:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with DB_LOCK, get_conn() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS games (
                appid INTEGER PRIMARY KEY,
                name TEXT NOT NULL,
                name_en TEXT DEFAULT '',
                header_image TEXT DEFAULT '',
                developers TEXT DEFAULT '',
                publishers TEXT DEFAULT '',
                is_free INTEGER DEFAULT 0,
                release_date TEXT DEFAULT '',
                ref_low_price REAL,
                target_price REAL,
                current_price REAL,
                initial_price REAL,
                discount_percent INTEGER DEFAULT 0,
                observed_low_price REAL,
                sale_end_at TEXT DEFAULT '',
                sale_end_ts INTEGER DEFAULT 0,
                sale_end_exact INTEGER DEFAULT 0,
                last_checked_at TEXT,
                last_error TEXT DEFAULT '',
                source_label TEXT DEFAULT 'Steam Store',
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS game_regional_prices (
                region TEXT NOT NULL,
                appid INTEGER NOT NULL,
                currency TEXT DEFAULT 'CNY',
                ref_low_price REAL,
                target_price REAL,
                current_price REAL,
                initial_price REAL,
                discount_percent INTEGER DEFAULT 0,
                observed_low_price REAL,
                sale_end_at TEXT DEFAULT '',
                sale_end_ts INTEGER DEFAULT 0,
                sale_end_exact INTEGER DEFAULT 0,
                last_checked_at TEXT,
                last_error TEXT DEFAULT '',
                PRIMARY KEY (region, appid),
                FOREIGN KEY (appid) REFERENCES games(appid) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS price_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                appid INTEGER NOT NULL,
                region TEXT DEFAULT 'cn',
                currency TEXT DEFAULT 'CNY',
                recorded_at TEXT NOT NULL,
                recorded_date TEXT NOT NULL,
                initial_price REAL,
                final_price REAL NOT NULL,
                discount_percent INTEGER DEFAULT 0,
                source_label TEXT DEFAULT 'Steam Store',
                FOREIGN KEY (appid) REFERENCES games(appid) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS regional_observed_lows (
                region TEXT NOT NULL,
                appid INTEGER NOT NULL,
                min_price REAL NOT NULL,
                first_seen_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                PRIMARY KEY (region, appid)
            );

            CREATE TABLE IF NOT EXISTS sync_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                region TEXT DEFAULT 'cn',
                run_at TEXT NOT NULL,
                total_games INTEGER NOT NULL,
                succeeded INTEGER NOT NULL,
                failed INTEGER NOT NULL,
                filtered_outliers INTEGER NOT NULL,
                message TEXT DEFAULT ''
            );
            """
        )

        # Safe migrations for games
        game_cols = {r["name"] for r in conn.execute("PRAGMA table_info(games)").fetchall()}
        for col, ddl in [
            ("name_en", "TEXT DEFAULT ''"),
            ("sale_end_at", "TEXT DEFAULT ''"),
            ("sale_end_ts", "INTEGER DEFAULT 0"),
            ("sale_end_exact", "INTEGER DEFAULT 0"),
        ]:
            if col not in game_cols:
                conn.execute(f"ALTER TABLE games ADD COLUMN {col} {ddl}")

        # Safe migrations for price_history
        ph_cols = {r["name"] for r in conn.execute("PRAGMA table_info(price_history)").fetchall()}
        if "region" not in ph_cols:
            conn.execute("ALTER TABLE price_history ADD COLUMN region TEXT DEFAULT 'cn'")
        if "currency" not in ph_cols:
            conn.execute("ALTER TABLE price_history ADD COLUMN currency TEXT DEFAULT 'CNY'")
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_history_region_appid_date ON price_history(region, appid, recorded_date)"
        )

        # Safe migrations for sync_logs
        sl_cols = {r["name"] for r in conn.execute("PRAGMA table_info(sync_logs)").fetchall()}
        if "region" not in sl_cols:
            conn.execute("ALTER TABLE sync_logs ADD COLUMN region TEXT DEFAULT 'cn'")

        # Safe non-destructive migration for radar_deals -> composite PK (region, appid)
        radar_exists = conn.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name='radar_deals'"
        ).fetchone()
        if radar_exists:
            r_cols = {r["name"] for r in conn.execute("PRAGMA table_info(radar_deals)").fetchall()}
            if "region" not in r_cols:
                conn.execute("ALTER TABLE radar_deals RENAME TO radar_deals_old")
                _create_radar_table(conn)
                old_cols = {r["name"] for r in conn.execute("PRAGMA table_info(radar_deals_old)").fetchall()}
                select_name_en = "name_en" if "name_en" in old_cols else "''"
                select_ed = "editions_json" if "editions_json" in old_cols else "''"
                select_ea = "sale_end_at" if "sale_end_at" in old_cols else "''"
                select_et = "sale_end_ts" if "sale_end_ts" in old_cols else "0"
                select_ee = "sale_end_exact" if "sale_end_exact" in old_cols else "0"
                conn.execute(
                    f"""
                    INSERT INTO radar_deals (
                        region, appid, currency, name, name_en, capsule_image, release_date, sales_rank,
                        initial_price, final_price, discount_percent,
                        review_summary, review_percent, review_count, is_freebie,
                        cs_game_id, cs_checked, cs_is_hist_low, cs_low_type,
                        cs_hist_max_discount, cs_low_date, observed_cn_low,
                        quality_score, editions_json,
                        sale_end_at, sale_end_ts, sale_end_exact, updated_at
                    )
                    SELECT
                        'cn', appid, 'CNY', name, {select_name_en}, capsule_image, release_date, sales_rank,
                        initial_price, final_price, discount_percent,
                        review_summary, review_percent, review_count, is_freebie,
                        cs_game_id, cs_checked, cs_is_hist_low, cs_low_type,
                        cs_hist_max_discount, cs_low_date, observed_cn_low,
                        quality_score, {select_ed},
                        {select_ea}, {select_et}, {select_ee}, updated_at
                    FROM radar_deals_old
                    """
                )
                conn.execute("DROP TABLE radar_deals_old")
            elif "currency" not in r_cols:
                conn.execute("ALTER TABLE radar_deals ADD COLUMN currency TEXT DEFAULT 'CNY'")
        else:
            _create_radar_table(conn)

        # Migrate legacy cn_observed_lows into regional_observed_lows
        cn_obs_exists = conn.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name='cn_observed_lows'"
        ).fetchone()
        if cn_obs_exists:
            has_reg_cn = conn.execute(
                "SELECT COUNT(*) FROM regional_observed_lows WHERE region = 'cn'"
            ).fetchone()[0]
            if has_reg_cn == 0:
                conn.execute(
                    """
                    INSERT OR IGNORE INTO regional_observed_lows (region, appid, min_price, first_seen_at, updated_at)
                    SELECT 'cn', appid, min_cn_price, first_seen_at, updated_at FROM cn_observed_lows
                    """
                )

        # Seed default watchlist if empty
        count = conn.execute("SELECT COUNT(*) FROM games").fetchone()[0]
        if count == 0:
            ts = now_iso()
            for g in DEFAULT_GAMES:
                conn.execute(
                    """
                    INSERT INTO games (appid, name, name_en, header_image, ref_low_price, target_price, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        g["appid"],
                        g["name"],
                        g["name_en"],
                        f"https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/{g['appid']}/header.jpg",
                        g["ref_low_price"],
                        g["target_price"],
                        ts,
                    ),
                )

        # Backfill game_regional_prices for 'cn' from legacy games columns
        grp_count = conn.execute(
            "SELECT COUNT(*) FROM game_regional_prices WHERE region = 'cn'"
        ).fetchone()[0]
        if grp_count == 0:
            conn.execute(
                """
                INSERT OR IGNORE INTO game_regional_prices (
                    region, appid, currency, ref_low_price, target_price,
                    current_price, initial_price, discount_percent, observed_low_price,
                    sale_end_at, sale_end_ts, sale_end_exact, last_checked_at, last_error
                )
                SELECT
                    'cn', appid, 'CNY', ref_low_price, target_price,
                    current_price, initial_price, discount_percent, observed_low_price,
                    COALESCE(sale_end_at, ''), COALESCE(sale_end_ts, 0), COALESCE(sale_end_exact, 0),
                    last_checked_at, COALESCE(last_error, '')
                FROM games
                """
            )

        # Backfill name_en on default games if missing
        for g in DEFAULT_GAMES:
            conn.execute(
                "UPDATE games SET name_en = ? WHERE appid = ? AND (name_en IS NULL OR name_en = '')",
                (g["name_en"], g["appid"]),
            )

        # Hydrate last_run_at for any already-cached regions so header looks instant after restart
        for r_row in conn.execute(
            "SELECT region, MAX(updated_at) AS last_up FROM radar_deals GROUP BY region"
        ).fetchall():
            rc = r_row["region"]
            if rc in SYNC_STATES and r_row["last_up"]:
                SYNC_STATES[rc]["last_run_at"] = r_row["last_up"]

        conn.commit()


def _create_radar_table(conn: sqlite3.Connection) -> None:
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS radar_deals (
            region TEXT NOT NULL DEFAULT 'cn',
            appid INTEGER NOT NULL,
            currency TEXT DEFAULT 'CNY',
            name TEXT NOT NULL,
            name_en TEXT DEFAULT '',
            capsule_image TEXT DEFAULT '',
            release_date TEXT DEFAULT '',
            sales_rank INTEGER DEFAULT 9999,
            initial_price REAL,
            final_price REAL NOT NULL,
            discount_percent INTEGER DEFAULT 0,
            review_summary TEXT DEFAULT '',
            review_percent INTEGER,
            review_count INTEGER,
            is_freebie INTEGER DEFAULT 0,
            cs_game_id TEXT DEFAULT '',
            cs_checked INTEGER DEFAULT 0,
            cs_is_hist_low INTEGER DEFAULT 0,
            cs_low_type TEXT DEFAULT 'none',
            cs_hist_max_discount INTEGER,
            cs_low_date TEXT DEFAULT '',
            observed_cn_low REAL,
            quality_score REAL DEFAULT 0,
            editions_json TEXT DEFAULT '',
            sale_end_at TEXT DEFAULT '',
            sale_end_ts INTEGER DEFAULT 0,
            sale_end_exact INTEGER DEFAULT 0,
            updated_at TEXT NOT NULL,
            PRIMARY KEY (region, appid)
        )
        """
    )


def http_get_text(url: str, timeout: int = 15, extra_headers: dict[str, str] | None = None) -> str:
    headers = {
        "User-Agent": USER_AGENT,
        "Accept": "text/html,application/json,text/plain,*/*",
        "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
    }
    if extra_headers:
        headers.update(extra_headers)
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read().decode("utf-8", errors="replace")


def http_get_json(
    url: str,
    timeout: int = 15,
    accept_language: str = "zh-CN,zh;q=0.9,en;q=0.8",
) -> Any:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": USER_AGENT,
            "Accept": "application/json, text/plain, */*",
            "Accept-Language": accept_language,
        },
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        raw = resp.read().decode("utf-8", errors="replace")
        return json.loads(raw)


def fetch_steam_english_name_single(appid: int) -> str:
    """Fetch an app's official English store title as a fallback when search pagination misses it."""
    try:
        params = urllib.parse.urlencode(
            {"appids": str(appid), "cc": "us", "l": "english", "filters": "basic"}
        )
        payload = http_get_json(
            f"{STEAM_APPDETAILS_URL}?{params}",
            timeout=12,
            accept_language="en-US,en;q=0.9",
        )
        entry = payload.get(str(appid))
        if entry and entry.get("success"):
            name = ((entry.get("data") or {}).get("name") or "").strip()
            return name
    except Exception:
        return ""
    return ""


def is_us_pacific_dst(dt_naive: datetime) -> bool:
    """Return True if a naive date falls inside US Pacific Daylight Time (2nd Sun Mar -> 1st Sun Nov)."""
    y = dt_naive.year
    mar1_wd = datetime(y, 3, 1).weekday()
    second_sun_mar = 1 + ((6 - mar1_wd) % 7) + 7
    dst_start = datetime(y, 3, second_sun_mar, 2, 0)
    nov1_wd = datetime(y, 11, 1).weekday()
    first_sun_nov = 1 + ((6 - nov1_wd) % 7)
    dst_end = datetime(y, 11, first_sun_nov, 2, 0)
    return dst_start <= dt_naive < dst_end


def fetch_steam_sale_end(appid: int, region: str = "cn") -> dict[str, Any]:
    """Fetch Steam store page and extract discount deadline timestamp."""
    rc = normalize_region(region)
    url = f"https://store.steampowered.com/app/{appid}/?cc={rc}&l=schinese"
    page = http_get_text(
        url,
        timeout=15,
        extra_headers={
            "Cookie": "birthtime=568022401; lastagecheckage=1-0-1988; wants_mature_content=1",
        },
    )
    now_ts = int(time.time())

    m_timer = re.search(r"InitDailyDealTimer\([^,]+,\s*(\d{9,11})\s*\)", page)
    if m_timer:
        end_ts = int(m_timer.group(1))
        if end_ts > now_ts:
            end_dt = datetime.fromtimestamp(end_ts)
            return {
                "sale_end_at": end_dt.strftime("%Y-%m-%d %H:%M"),
                "sale_end_ts": end_ts,
                "sale_end_exact": 1,
            }

    m_cd = re.search(r'class="game_purchase_discount_countdown"[^>]*>([\s\S]*?)</p>', page)
    if m_cd:
        txt = html_lib.unescape(re.sub(r"<[^>]+>", " ", m_cd.group(1))).strip()
        m_zh = re.search(r"(\d{1,2})\s*月\s*(\d{1,2})\s*日", txt)
        month = day = None
        if m_zh:
            month, day = int(m_zh.group(1)), int(m_zh.group(2))
        else:
            months_en = {
                "jan": 1, "feb": 2, "mar": 3, "apr": 4, "may": 5, "jun": 6,
                "jul": 7, "aug": 8, "sep": 9, "oct": 10, "nov": 11, "dec": 12,
            }
            m_en = re.search(r"([A-Za-z]{3,9})\s+(\d{1,2})", txt)
            if m_en and m_en.group(1)[:3].lower() in months_en:
                month = months_en[m_en.group(1)[:3].lower()]
                day = int(m_en.group(2))

        if month and day:
            now_dt = datetime.now()
            year = now_dt.year
            try:
                pt_dt = datetime(year, month, day, 10, 0)
            except ValueError:
                return {"sale_end_at": "", "sale_end_ts": 0, "sale_end_exact": 0}
            if (pt_dt - now_dt).days < -30:
                pt_dt = datetime(year + 1, month, day, 10, 0)
            offset_hours = 15 if is_us_pacific_dst(pt_dt) else 16
            cst_dt = pt_dt + timedelta(hours=offset_hours)
            end_ts = int(cst_dt.timestamp())
            if end_ts > now_ts:
                return {
                    "sale_end_at": cst_dt.strftime("%Y-%m-%d %H:%M"),
                    "sale_end_ts": end_ts,
                    "sale_end_exact": 0,
                }

    return {"sale_end_at": "", "sale_end_ts": 0, "sale_end_exact": 0}


def is_sale_locked(
    discount_percent: int,
    sale_end_ts: int,
    sale_end_exact: int,
    now_ts: int,
    force: bool = False,
) -> bool:
    if force:
        return False
    if (discount_percent or 0) <= 0:
        return False
    if not sale_end_ts or sale_end_ts <= now_ts:
        return False
    if not sale_end_exact and (sale_end_ts - now_ts) <= 36 * 3600:
        return False
    return True


def parse_price_text(text: str) -> float | None:
    """Parse Steam formatted price strings across currencies: CNY, USD, JPY, EUR (17,99€), UAH (1 399₴), GBP, HKD."""
    cleaned = text.replace("\xa0", " ").replace("\u202f", " ").strip()
    m = re.search(r"\d[\d\s.,]*\d|\d", cleaned)
    if not m:
        return None
    token = m.group(0).strip()
    if re.search(r",\d{2}$", token):
        # European decimal comma format (e.g. 17,99 or 1.299,99)
        token = token.replace(".", "").replace(" ", "").replace(",", ".")
    else:
        token = token.replace(",", "").replace(" ", "")
    try:
        return round(float(token), 2)
    except ValueError:
        return None


def parse_steam_search_cards(
    results_html: str,
    region: str = "cn",
    rank_offset: int = 0,
) -> list[dict[str, Any]]:
    meta = region_meta(region)
    min_p = float(meta["min_price"])
    max_p = float(meta["max_price"])
    cards = re.findall(
        r'<a\b[^>]*class="search_result_row[^"]*"[\s\S]*?</a>',
        results_html,
    )
    items: list[dict[str, Any]] = []
    for idx, card in enumerate(cards):
        m_appid = re.search(r'data-ds-appid="([^"]+)"', card)
        if not m_appid:
            continue
        raw_appid = m_appid.group(1).strip()
        if not raw_appid.isdigit():
            continue
        appid = int(raw_appid)

        m_title = re.search(r'<span class="title">([\s\S]*?)</span>', card)
        name = html_lib.unescape(m_title.group(1)).strip() if m_title else f"App {appid}"

        m_img = re.search(r'<div class="search_capsule"><img[^>]+src="([^"]+)"', card)
        capsule_image = html_lib.unescape(m_img.group(1)) if m_img else (
            f"https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/{appid}/capsule_231x87.jpg"
        )

        m_rel = re.search(r'<div class="search_released[^"]*">([\s\S]*?)</div>', card)
        release_date = html_lib.unescape(m_rel.group(1)).strip() if m_rel else ""

        review_summary = ""
        review_percent: int | None = None
        review_count: int | None = None
        m_rev = re.search(r'class="search_review_summary[^"]*"[^>]*data-tooltip-html="([^"]+)"', card)
        if m_rev:
            tip = html_lib.unescape(m_rev.group(1))
            parts = re.split(r"<br\s*/?>", tip)
            if parts:
                review_summary = parts[0].strip()
            m_zh = re.search(r"([\d,]+)\s*篇用户评测中有\s*(\d+)%", tip)
            m_en = re.search(r"(\d+)%\s+of\s+the\s+([\d,]+)\s+user\s+reviews", tip, re.IGNORECASE)
            if m_zh:
                review_count = int(m_zh.group(1).replace(",", ""))
                review_percent = int(m_zh.group(2))
            elif m_en:
                review_percent = int(m_en.group(1))
                review_count = int(m_en.group(2).replace(",", ""))

        m_disc = re.search(r'data-discount="(\d+)"', card)
        discount_percent = int(m_disc.group(1)) if m_disc else 0

        m_final_attr = re.search(r'data-price-final="(\d+)"', card)
        final_price: float | None = (
            round(int(m_final_attr.group(1)) / 100.0, 2) if m_final_attr else None
        )

        m_orig = re.search(r'<div class="discount_original_price">([\s\S]*?)</div>', card)
        initial_price = parse_price_text(html_lib.unescape(m_orig.group(1))) if m_orig else None

        if final_price is None:
            m_fin_txt = re.search(r'<div class="discount_final_price">([\s\S]*?)</div>', card)
            if m_fin_txt:
                txt = html_lib.unescape(m_fin_txt.group(1)).strip()
                if "免费" in txt or "Free" in txt:
                    final_price = 0.0
                else:
                    final_price = parse_price_text(txt)

        if final_price is None:
            continue

        is_freebie = (
            discount_percent == 100
            and final_price == 0.0
            and initial_price is not None
            and initial_price > 0.0
        )

        if not is_freebie:
            if final_price < min_p or final_price > max_p:
                continue
            if initial_price is not None and initial_price > max_p:
                continue

        items.append(
            {
                "appid": appid,
                "name": name,
                "capsule_image": capsule_image,
                "release_date": release_date,
                "sales_rank": rank_offset + idx + 1,
                "initial_price": initial_price,
                "final_price": final_price,
                "discount_percent": discount_percent,
                "review_summary": review_summary,
                "review_percent": review_percent,
                "review_count": review_count,
                "is_freebie": 1 if is_freebie else 0,
            }
        )
    return items


def fetch_steam_top_specials(region: str = "cn", target_count: int = RADAR_TARGET_COUNT) -> list[dict[str, Any]]:
    rc = normalize_region(region)
    collected: dict[int, dict[str, Any]] = {}
    start = 0
    for _ in range(12):
        if len(collected) >= target_count:
            break
        params = urllib.parse.urlencode(
            {
                "query": "",
                "start": str(start),
                "count": "50",
                "specials": "1",
                "category1": "998",
                "filter": "topsellers",
                "cc": rc,
                "l": "schinese",
                "infinite": "1",
            }
        )
        payload = http_get_json(f"{STEAM_SEARCH_RESULTS_URL}?{params}", timeout=18)
        raw_html = payload.get("results_html") or ""
        raw_count = len(re.findall(r'class="search_result_row', raw_html))
        if raw_count == 0:
            break

        parsed = parse_steam_search_cards(raw_html, region=rc, rank_offset=start)
        for item in parsed:
            if item["appid"] not in collected:
                collected[item["appid"]] = item

        start += raw_count
        if start >= int(payload.get("total_count") or 0):
            break
        time.sleep(0.32)

    return list(collected.values())[:target_count]


def fetch_steam_english_names(region: str = "cn", target_count: int = RADAR_TARGET_COUNT) -> dict[int, str]:
    rc = normalize_region(region)
    names_en: dict[int, str] = {}
    start = 0
    fetch_goal = target_count + 60
    for _ in range(14):
        if len(names_en) >= fetch_goal:
            break
        params = urllib.parse.urlencode(
            {
                "query": "",
                "start": str(start),
                "count": "50",
                "specials": "1",
                "category1": "998",
                "filter": "topsellers",
                "cc": rc,
                "l": "english",
                "infinite": "1",
            }
        )
        url = f"{STEAM_SEARCH_RESULTS_URL}?{params}"
        payload = None
        for attempt in range(2):
            try:
                payload = http_get_json(
                    url,
                    timeout=15,
                    accept_language="en-US,en;q=0.9",
                )
                break
            except Exception:
                if attempt == 0:
                    time.sleep(1.0)
        if not payload:
            break
        raw_html = payload.get("results_html") or ""
        cards = re.findall(
            r'<a\b[^>]*class="search_result_row[^"]*"[\s\S]*?</a>',
            raw_html,
        )
        if not cards:
            break
        for card in cards:
            m_id = re.search(r'data-ds-appid="(\d+)"', card)
            m_t = re.search(r'<span class="title">([\s\S]*?)</span>', card)
            if m_id and m_t:
                names_en[int(m_id.group(1))] = html_lib.unescape(m_t.group(1)).strip()
        start += len(cards)
        if start >= int(payload.get("total_count") or 0):
            break
        time.sleep(0.22)
    return names_en


def fetch_steam_freebies(region: str = "cn") -> list[dict[str, Any]]:
    rc = normalize_region(region)
    params = urllib.parse.urlencode(
        {
            "query": "",
            "start": "0",
            "count": "50",
            "specials": "1",
            "maxprice": "free",
            "category1": "998",
            "cc": rc,
            "l": "schinese",
            "infinite": "1",
        }
    )
    payload = http_get_json(f"{STEAM_SEARCH_RESULTS_URL}?{params}", timeout=18)
    raw_html = payload.get("results_html") or ""
    parsed = parse_steam_search_cards(raw_html, region=rc, rank_offset=0)
    return [it for it in parsed if it["is_freebie"] == 1]


def fetch_cheapshark_signals(target_appids: set[int]) -> dict[int, dict[str, Any]]:
    """Cross-check Steam AppIDs via CheapShark (free, no key) for historical-low signals ONLY.

    IMPORTANT: Never converts USD prices into regional currencies. Only compares USD salePrice
    against USD cheapestPriceEver and computes historical max discount %.
    """
    if not target_appids:
        return {}

    cs_by_appid: dict[int, dict[str, Any]] = {}
    queries = [
        ("Reviews", 0), ("Reviews", 1), ("Reviews", 2), ("Reviews", 3),
        ("DealRating", 0), ("DealRating", 1), ("DealRating", 2),
        ("Savings", 0), ("Savings", 1),
    ]

    for sort_by, page_num in queries:
        try:
            params = urllib.parse.urlencode(
                {
                    "storeID": "1",
                    "onSale": "1",
                    "pageSize": "60",
                    "sortBy": sort_by,
                    "pageNumber": str(page_num),
                }
            )
            deals = http_get_json(f"{CHEAPSHARK_DEALS_URL}?{params}", timeout=15)
            if not isinstance(deals, list) or not deals:
                continue
            for d in deals:
                raw_sid = d.get("steamAppID")
                if not raw_sid or not str(raw_sid).isdigit():
                    continue
                sid = int(raw_sid)
                if sid in target_appids and sid not in cs_by_appid:
                    cs_by_appid[sid] = {
                        "gameID": str(d.get("gameID") or ""),
                        "title": str(d.get("title") or ""),
                        "salePrice": float(d.get("salePrice") or 0),
                        "normalPrice": float(d.get("normalPrice") or 0),
                        "savings": float(d.get("savings") or 0),
                    }
            time.sleep(0.2)
        except Exception:
            continue

    game_id_to_appid = {
        v["gameID"]: appid for appid, v in cs_by_appid.items() if v.get("gameID")
    }
    all_gids = list(game_id_to_appid.keys())

    signals: dict[int, dict[str, Any]] = {}
    for i in range(0, len(all_gids), 25):
        chunk = all_gids[i : i + 25]
        try:
            batch = http_get_json(f"{CHEAPSHARK_GAMES_URL}?ids={','.join(chunk)}", timeout=18)
            if not isinstance(batch, dict):
                continue
            for gid, info in batch.items():
                appid = game_id_to_appid.get(str(gid))
                if appid is None:
                    continue
                deal = cs_by_appid[appid]
                ever = (info or {}).get("cheapestPriceEver") or {}
                ever_price_raw = ever.get("price")
                if ever_price_raw is None:
                    continue
                ever_usd = float(ever_price_raw)
                sale_usd = deal["salePrice"]
                normal_usd = deal["normalPrice"]

                hist_max_discount = None
                if normal_usd > 0 and ever_usd >= 0:
                    hist_max_discount = max(0, min(100, round((1.0 - ever_usd / normal_usd) * 100)))

                low_ts = ever.get("date")
                low_date = (
                    datetime.fromtimestamp(int(low_ts)).strftime("%Y-%m-%d")
                    if low_ts
                    else ""
                )

                low_type = "none"
                is_hist_low = False
                if sale_usd < ever_usd - 0.02:
                    low_type = "new_low"
                    is_hist_low = True
                elif sale_usd <= ever_usd + 0.05:
                    low_type = "match_low"
                    is_hist_low = True

                signals[appid] = {
                    "cs_game_id": str(gid),
                    "cs_title_en": deal.get("title") or "",
                    "cs_checked": 1,
                    "cs_is_hist_low": 1 if is_hist_low else 0,
                    "cs_low_type": low_type,
                    "cs_hist_max_discount": hist_max_discount,
                    "cs_low_date": low_date,
                }
            time.sleep(0.22)
        except Exception:
            continue

    return signals


NON_EDITION_PATTERN = re.compile(
    r"(4-?pack|four\s*pack|3-?pack|three\s*pack|2-?pack|two\s*pack|multi-?pack|四件套|四人包|三人包|双人包|"
    r"soundtrack|\bost\b|原声|artbook|设定集|upgrade|升级包|season\s*pass|季票|demo|试玩|subscription|"
    r"dlc\s*组合包|dlc\s*pack|dlc\s*bundle|dlc\s*collection|coin\s*set|unlock|shark\s*card|鲨鱼卡|"
    r"dual\s*pack|double\s*pack|trilogy|三部曲|精选集|anthology|franchise|commercial|cyber\s*caf[eé]|商业授权|网吧)",
    re.IGNORECASE,
)

EDITION_RULES: list[tuple[re.Pattern[str], str, str]] = [
    (re.compile(r"(终极版|\bultimate\b)", re.IGNORECASE), "终极版", "Ultimate"),
    (re.compile(r"(顶级版|\bsupreme\b|\bmaster\s+edition\b)", re.IGNORECASE), "顶级版", "Supreme"),
    (re.compile(r"(典藏版|\bcollector'?s?\b)", re.IGNORECASE), "典藏版", "Collector's"),
    (re.compile(r"(传奇版|\blegendary\b)", re.IGNORECASE), "传奇版", "Legendary"),
    (re.compile(r"(皇家版|\broyal\b)", re.IGNORECASE), "皇家版", "Royal"),
    (re.compile(r"(完全版|完整版|\bcomplete\b)", re.IGNORECASE), "完全版", "Complete"),
    (re.compile(r"(决定版|\bdefinitive\b)", re.IGNORECASE), "决定版", "Definitive"),
    (re.compile(r"(年度版|\bgoty\b|game\s+of\s+the\s+year)", re.IGNORECASE), "年度版", "GOTY"),
    (re.compile(r"(黄金版|\bgold\s+edition\b|\bgold\b)", re.IGNORECASE), "黄金版", "Gold"),
    (re.compile(r"(数字高级版|高级版|\bpremium\b)", re.IGNORECASE), "高级版", "Premium"),
    (re.compile(r"(双重豪华|数字豪华|数码豪华|豪华版|\bdeluxe\b)", re.IGNORECASE), "豪华版", "Deluxe"),
    (re.compile(r"(特别版|\bspecial\s+edition\b)", re.IGNORECASE), "特别版", "Special"),
    (re.compile(r"(周年版|\banniversary\b)", re.IGNORECASE), "周年版", "Anniversary"),
    (re.compile(r"(精华版|\bessentials?\b)", re.IGNORECASE), "精华版", "Essentials"),
    (re.compile(r"(探索者版|\bexplorer\b)", re.IGNORECASE), "探索者版", "Explorer"),
    (re.compile(r"(斗士版|\bfighters?\s+edition\b)", re.IGNORECASE), "斗士版", "Fighters"),
    (re.compile(r"(第一年版|\byear\s*1\b)", re.IGNORECASE), "第一年版", "Year 1"),
    (re.compile(r"(第一章|\bpart\s+one\b)", re.IGNORECASE), "第一章", "Part One"),
    (re.compile(r"(标准版|基础版|\bstandard\b|\bbase\s+game\b)", re.IGNORECASE), "标准版", "Standard"),
]


def norm_title(s: str) -> str:
    return re.sub(r"[\s《》「」【】:\-：·®™'\".,!?]+", "", s).lower()


def resolve_edition_label(edition_name: str, game_name: str, is_cheapest: bool) -> tuple[str, str]:
    suffix = edition_name
    if game_name and len(game_name) >= 3:
        pattern = re.escape(game_name.strip("《》 "))
        stripped = re.sub(pattern, "", edition_name, count=1, flags=re.IGNORECASE).strip(" :：-—《》/·")
        if stripped:
            suffix = stripped
        elif is_cheapest:
            return ("标准版", "Standard")

    if norm_title(edition_name) == norm_title(game_name):
        return ("标准版", "Standard")

    for rx, zh_label, en_label in EDITION_RULES:
        if rx.search(suffix):
            return (zh_label, en_label)

    if is_cheapest:
        return ("标准版", "Standard")

    clean_suffix = re.sub(r"\s*Edition$", "", suffix, flags=re.IGNORECASE).strip(" :：-—")
    if clean_suffix and len(clean_suffix) <= 10:
        return (clean_suffix, clean_suffix)
    if clean_suffix:
        short = clean_suffix[:8] + "…"
        return (short, short)
    return ("扩展版", "Expanded")


def extract_edition_tiers(
    appid: int,
    base_price: float,
    region: str = "cn",
    game_name: str = "",
) -> list[dict[str, Any]]:
    rc = normalize_region(region)
    meta = region_meta(rc)
    min_p = float(meta["min_price"])
    max_p = float(meta["max_price"])

    params = urllib.parse.urlencode({"appids": str(appid), "cc": rc, "l": "schinese"})
    payload = http_get_json(f"{STEAM_APPDETAILS_URL}?{params}", timeout=15)
    entry = payload.get(str(appid))
    if not entry or not entry.get("success"):
        return []

    data = entry.get("data") or {}
    real_game_name = data.get("name") or game_name
    groups = data.get("package_groups") or []
    target_group = next((g for g in groups if g.get("name") == "default"), groups[0] if groups else None)
    if not target_group:
        return []

    raw_subs = target_group.get("subs") or []
    candidates: list[dict[str, Any]] = []

    for sub in raw_subs:
        if sub.get("is_free_license"):
            continue
        if str(sub.get("is_recurring_subscription", "")).lower() == "true":
            continue
        cents = sub.get("price_in_cents_with_discount")
        if cents is None or int(cents) <= 0:
            continue

        final_p = round(int(cents) / 100.0, 2)
        if final_p < min_p or final_p > max_p:
            continue

        option_html = str(sub.get("option_text") or "")
        name_part = option_html.rsplit(" - ", 1)[0] if " - " in option_html else option_html
        raw_name = html_lib.unescape(re.sub(r"<[^>]+>", "", name_part)).strip()
        if not raw_name or NON_EDITION_PATTERN.search(raw_name):
            continue

        if base_price > 0 and final_p < base_price * 0.45 and norm_title(raw_name) != norm_title(real_game_name):
            continue

        m_orig = re.search(r'<span class="discount_original_price">([\s\S]*?)</span>', option_html)
        init_p = parse_price_text(html_lib.unescape(m_orig.group(1))) if m_orig else None

        disc_txt = str(sub.get("percent_savings_text") or "").strip()
        m_disc = re.search(r"(\d+)%", disc_txt)
        disc_pct = int(m_disc.group(1)) if m_disc else 0
        if disc_pct == 0 and init_p and init_p > final_p:
            disc_pct = round((1.0 - final_p / init_p) * 100)

        sort_ref = init_p if init_p and init_p >= final_p else final_p
        candidates.append(
            {
                "edition_name": raw_name,
                "final_price": final_p,
                "initial_price": init_p if (init_p and init_p > final_p) else None,
                "discount_percent": disc_pct,
                "_sort": sort_ref,
                "_norm": norm_title(raw_name),
            }
        )

    if not candidates:
        return []

    candidates.sort(key=lambda x: (x["_sort"], x["final_price"]))
    unique_items: list[dict[str, Any]] = []
    seen_norms: set[str] = set()
    for c in candidates:
        if c["_norm"] in seen_norms:
            continue
        if (
            unique_items
            and abs(unique_items[-1]["final_price"] - c["final_price"]) < 0.05
            and abs(unique_items[-1]["_sort"] - c["_sort"]) < 0.05
        ):
            continue
        seen_norms.add(c["_norm"])
        unique_items.append(c)

    if len(unique_items) == 1:
        item = unique_items[0]
        return [
            {
                "tier": "标准版",
                "tier_en": "Standard",
                "tier_style": "tier-base",
                "edition_name": item["edition_name"],
                "final_price": item["final_price"],
                "initial_price": item["initial_price"],
                "discount_percent": item["discount_percent"],
            }
        ]

    if len(unique_items) == 2:
        selected = [(unique_items[0], "tier-base", True), (unique_items[1], "tier-top", False)]
    else:
        mid_idx = len(unique_items) // 2
        selected = [
            (unique_items[0], "tier-base", True),
            (unique_items[mid_idx], "tier-mid", False),
            (unique_items[-1], "tier-top", False),
        ]

    result: list[dict[str, Any]] = []
    used_labels: set[str] = set()
    for item, style, is_cheapest in selected:
        zh_label, en_label = resolve_edition_label(item["edition_name"], real_game_name, is_cheapest=is_cheapest)
        if zh_label in used_labels:
            alt = re.sub(re.escape(real_game_name), "", item["edition_name"], count=1, flags=re.IGNORECASE).strip(" :：-—《》")
            fallback = (alt[:8] + "…" if len(alt) > 10 else alt) or ("高阶版" if style == "tier-top" else "进阶版")
            zh_label = fallback
            en_label = fallback if alt else ("Higher" if style == "tier-top" else "Mid")
        used_labels.add(zh_label)
        result.append(
            {
                "tier": zh_label,
                "tier_en": en_label,
                "tier_style": style,
                "edition_name": item["edition_name"],
                "final_price": item["final_price"],
                "initial_price": item["initial_price"],
                "discount_percent": item["discount_percent"],
            }
        )
    return result


def compute_quality_score(item: dict[str, Any]) -> float:
    rank = max(1, int(item.get("sales_rank") or 200))
    rank_score = max(0.0, 100.0 - (rank - 1) * 0.45)
    rev_pct = float(item.get("review_percent") or 0)
    rev_cnt = int(item.get("review_count") or 0)
    disc = float(item.get("discount_percent") or 0)
    vol_score = min(100.0, math.log10(max(1, rev_cnt)) * 20.0)
    low_bonus = 12.0 if item.get("cs_is_hist_low") else 0.0
    score = disc * 0.35 + rev_pct * 0.30 + vol_score * 0.20 + rank_score * 0.15 + low_bonus
    return round(score, 2)


def sync_radar(region: str = "cn", reason: str = "scheduled", force: bool = False) -> dict[str, Any]:
    rc = normalize_region(region)
    meta = region_meta(rc)
    currency = str(meta["currency"])
    st = SYNC_STATES[rc]

    st["stage"] = "radar"
    set_sync_progress(rc, 8, 30)
    top_deals = fetch_steam_top_specials(rc, RADAR_TARGET_COUNT)
    set_sync_progress(rc, 22, 24)
    freebies = fetch_steam_freebies(rc)
    set_sync_progress(rc, 26, 22)
    english_names = fetch_steam_english_names(rc, RADAR_TARGET_COUNT)
    set_sync_progress(rc, 34, 18)

    merged: dict[int, dict[str, Any]] = {}
    for item in top_deals:
        merged[item["appid"]] = item
    for fb in freebies:
        if fb["appid"] in merged:
            merged[fb["appid"]]["is_freebie"] = 1
            merged[fb["appid"]]["final_price"] = 0.0
            merged[fb["appid"]]["discount_percent"] = 100
        else:
            fb["sales_rank"] = 0
            merged[fb["appid"]] = fb

    now_ts = int(time.time())
    with DB_LOCK, get_conn() as conn:
        prev_rows = conn.execute("SELECT * FROM radar_deals WHERE region = ?", (rc,)).fetchall()
        prev_map = {r["appid"]: dict(r) for r in prev_rows}

    locked_appids: set[int] = set()
    need_cs_appids: set[int] = set()
    for appid, item in merged.items():
        prev = prev_map.get(appid)
        same_price = (
            prev is not None
            and abs(float(prev["final_price"]) - float(item["final_price"])) < 0.05
            and int(prev["discount_percent"] or 0) == int(item["discount_percent"] or 0)
        )
        if (
            same_price
            and prev is not None
            and is_sale_locked(
                int(prev["discount_percent"] or 0),
                int(prev.get("sale_end_ts") or 0),
                int(prev.get("sale_end_exact") or 0),
                now_ts,
                force=force,
            )
        ):
            locked_appids.add(appid)
        else:
            need_cs_appids.add(appid)

    signals: dict[int, dict[str, Any]] = {}
    if need_cs_appids:
        st["stage"] = "hist_low"
        set_sync_progress(rc, 40, 16)
        signals = fetch_cheapshark_signals(need_cs_appids)
    set_sync_progress(rc, 52, 12)

    ts = now_iso()
    cs_matched = 0
    hist_low_count = 0

    with DB_LOCK, get_conn() as conn:
        obs_rows = conn.execute(
            "SELECT appid, min_price FROM regional_observed_lows WHERE region = ?", (rc,)
        ).fetchall()
        obs_map = {r["appid"]: float(r["min_price"]) for r in obs_rows}

        known_en: dict[int, str] = {}
        for r_en in conn.execute(
            "SELECT appid, name_en FROM radar_deals WHERE name_en IS NOT NULL AND name_en != ''"
        ).fetchall():
            known_en[r_en["appid"]] = r_en["name_en"]
        for g_en in conn.execute(
            "SELECT appid, name_en FROM games WHERE name_en IS NOT NULL AND name_en != ''"
        ).fetchall():
            known_en[g_en["appid"]] = g_en["name_en"]

        conn.execute("DELETE FROM radar_deals WHERE region = ?", (rc,))

        for appid, item in merged.items():
            price = float(item["final_price"])
            disc = int(item["discount_percent"])
            prev = prev_map.get(appid)

            obs_low = obs_map.get(appid)
            if price > 0:
                if obs_low is None or price < obs_low:
                    obs_low = price
                    conn.execute(
                        """
                        INSERT INTO regional_observed_lows (region, appid, min_price, first_seen_at, updated_at)
                        VALUES (?, ?, ?, ?, ?)
                        ON CONFLICT(region, appid) DO UPDATE SET
                            min_price = excluded.min_price,
                            updated_at = excluded.updated_at
                        """,
                        (rc, appid, obs_low, ts, ts),
                    )

            if appid in locked_appids and prev is not None:
                cs_game_id = prev.get("cs_game_id") or ""
                cs_checked = int(prev.get("cs_checked") or 0)
                cs_is_hist_low = int(prev.get("cs_is_hist_low") or 0)
                cs_low_type = prev.get("cs_low_type") or "none"
                cs_hist_max_discount = prev.get("cs_hist_max_discount")
                cs_low_date = prev.get("cs_low_date") or ""
                editions_json = prev.get("editions_json") or ""
                sale_end_at = prev.get("sale_end_at") or ""
                sale_end_ts = int(prev.get("sale_end_ts") or 0)
                sale_end_exact = int(prev.get("sale_end_exact") or 0)
                name_en = (
                    english_names.get(appid)
                    or prev.get("name_en")
                    or known_en.get(appid)
                    or ""
                )
                if cs_checked:
                    cs_matched += 1
            else:
                sig = signals.get(appid)
                cs_game_id = ""
                cs_checked = 0
                cs_is_hist_low = 0
                cs_low_type = "none"
                cs_hist_max_discount = None
                cs_low_date = ""
                editions_json = (
                    prev.get("editions_json", "")
                    if (prev and not force and abs(float(prev["final_price"]) - price) < 0.05)
                    else ""
                )
                sale_end_at = ""
                sale_end_ts = 0
                sale_end_exact = 0
                name_en = (
                    english_names.get(appid)
                    or (prev.get("name_en") if prev else "")
                    or known_en.get(appid)
                    or (sig.get("cs_title_en") if sig else "")
                    or ""
                )

                if sig:
                    cs_matched += 1
                    cs_game_id = sig["cs_game_id"]
                    cs_checked = 1
                    cs_hist_max_discount = sig["cs_hist_max_discount"]
                    cs_low_date = sig["cs_low_date"]

                    if disc > 0:
                        if sig["cs_is_hist_low"]:
                            cs_is_hist_low = 1
                            cs_low_type = sig["cs_low_type"]
                        elif cs_hist_max_discount is not None and disc >= cs_hist_max_discount:
                            cs_is_hist_low = 1
                            cs_low_type = "match_low"

                    if cs_is_hist_low and obs_low is not None and price > obs_low + 0.05:
                        cs_is_hist_low = 0
                        cs_low_type = "cn_was_lower"

            if cs_is_hist_low:
                hist_low_count += 1

            item["cs_is_hist_low"] = cs_is_hist_low
            q_score = compute_quality_score(item)

            conn.execute(
                """
                INSERT INTO radar_deals (
                    region, appid, currency, name, name_en, capsule_image, release_date, sales_rank,
                    initial_price, final_price, discount_percent,
                    review_summary, review_percent, review_count, is_freebie,
                    cs_game_id, cs_checked, cs_is_hist_low, cs_low_type,
                    cs_hist_max_discount, cs_low_date, observed_cn_low,
                    quality_score, editions_json,
                    sale_end_at, sale_end_ts, sale_end_exact, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    rc,
                    appid,
                    currency,
                    item["name"],
                    name_en,
                    item["capsule_image"],
                    item["release_date"],
                    item["sales_rank"],
                    item["initial_price"],
                    price,
                    disc,
                    item["review_summary"],
                    item["review_percent"],
                    item["review_count"],
                    item["is_freebie"],
                    cs_game_id,
                    cs_checked,
                    cs_is_hist_low,
                    cs_low_type,
                    cs_hist_max_discount,
                    cs_low_date,
                    obs_low,
                    q_score,
                    editions_json,
                    sale_end_at,
                    sale_end_ts,
                    sale_end_exact,
                    ts,
                ),
            )
        conn.commit()

    # Step 2b: Enrich only unlocked / newly-entered / missing-deadline / missing-English featured games
    with DB_LOCK, get_conn() as conn:
        enrich_rows = conn.execute(
            """
            SELECT appid, name, name_en, final_price, initial_price, discount_percent,
                   editions_json, sale_end_ts, sale_end_exact, is_freebie
            FROM radar_deals
            WHERE region = ?
              AND (
                  is_freebie = 1
                  OR cs_is_hist_low = 1
                  OR (discount_percent >= 50 AND COALESCE(review_percent, 0) >= 75 AND COALESCE(review_count, 0) >= 500)
              )
            ORDER BY quality_score DESC
            LIMIT 90
            """,
            (rc,),
        ).fetchall()

    to_enrich = []
    for row in enrich_rows:
        locked = is_sale_locked(
            int(row["discount_percent"] or 0),
            int(row["sale_end_ts"] or 0),
            int(row["sale_end_exact"] or 0),
            now_ts,
            force=force,
        )
        need_ed = (not row["is_freebie"]) and (force or not (row["editions_json"] or ""))
        need_end = not locked
        need_en = not (row["name_en"] or "").strip()
        if need_ed or need_end or need_en:
            to_enrich.append((row, need_ed, need_end, need_en))

    st["stage"] = "editions"
    enriched_count = 0
    total_enrich = len(to_enrich)
    for idx, (row, need_ed, need_end, need_en) in enumerate(to_enrich):
        pct = 54 + int(((idx + 1) / max(1, total_enrich)) * 38)
        set_sync_progress(rc, pct, int((total_enrich - idx) * 0.65) + 2)
        new_ed_json = row["editions_json"] or ""
        end_info: dict[str, Any] | None = None
        fetched_en = ""

        if need_ed:
            try:
                tiers = extract_edition_tiers(
                    row["appid"],
                    float(row["final_price"]),
                    region=rc,
                    game_name=row["name"] or "",
                )
                if tiers:
                    new_ed_json = json.dumps(tiers, ensure_ascii=False)
            except Exception:
                pass

        if need_end:
            try:
                end_info = fetch_steam_sale_end(row["appid"], region=rc)
            except Exception:
                end_info = None

        if need_en:
            fetched_en = fetch_steam_english_name_single(row["appid"])

        with DB_LOCK, get_conn() as conn:
            if end_info and end_info.get("sale_end_ts"):
                conn.execute(
                    """
                    UPDATE radar_deals
                    SET editions_json = ?, sale_end_at = ?, sale_end_ts = ?, sale_end_exact = ?
                    WHERE region = ? AND appid = ?
                    """,
                    (
                        new_ed_json,
                        end_info["sale_end_at"],
                        end_info["sale_end_ts"],
                        end_info["sale_end_exact"],
                        rc,
                        row["appid"],
                    ),
                )
            elif need_ed:
                conn.execute(
                    "UPDATE radar_deals SET editions_json = ? WHERE region = ? AND appid = ?",
                    (new_ed_json, rc, row["appid"]),
                )
            if fetched_en:
                conn.execute(
                    "UPDATE radar_deals SET name_en = ? WHERE appid = ? AND (name_en IS NULL OR name_en = '')",
                    (fetched_en, row["appid"]),
                )
            conn.commit()
        enriched_count += 1
        if idx < total_enrich - 1:
            time.sleep(0.30)

    return {
        "radar_total": len(merged),
        "freebies": len(freebies),
        "cs_matched": cs_matched,
        "hist_lows": hist_low_count,
        "editions_enriched": enriched_count,
        "skipped_locked": len(locked_appids),
    }


def fetch_steam_app(appid: int, region: str = "cn") -> dict[str, Any]:
    rc = normalize_region(region)
    meta = region_meta(rc)
    min_p = float(meta["min_price"])
    max_p = float(meta["max_price"])
    expected_cur = str(meta["currency"])

    params = urllib.parse.urlencode({"appids": str(appid), "cc": rc, "l": "schinese"})
    payload = http_get_json(f"{STEAM_APPDETAILS_URL}?{params}", timeout=15)
    entry = payload.get(str(appid))
    if not entry or not entry.get("success"):
        raise ValueError(f"Steam unavailable for AppID {appid} ({rc.upper()})")

    data = entry.get("data", {})
    name = data.get("name") or f"App {appid}"
    header_image = data.get("header_image") or ""
    developers = ", ".join(data.get("developers") or [])
    publishers = ", ".join(data.get("publishers") or [])
    is_free = 1 if data.get("is_free") else 0
    release_date = (data.get("release_date") or {}).get("date") or ""
    price_overview = data.get("price_overview")

    if is_free:
        return {
            "appid": appid,
            "region": rc,
            "currency": expected_cur,
            "name": name,
            "header_image": header_image,
            "developers": developers,
            "publishers": publishers,
            "is_free": 1,
            "release_date": release_date,
            "initial_price": 0.0,
            "final_price": 0.0,
            "discount_percent": 0,
            "outlier": False,
            "note": "",
        }

    if not price_overview:
        return {
            "appid": appid,
            "region": rc,
            "currency": expected_cur,
            "name": name,
            "header_image": header_image,
            "developers": developers,
            "publishers": publishers,
            "is_free": 0,
            "release_date": release_date,
            "initial_price": None,
            "final_price": None,
            "discount_percent": 0,
            "outlier": False,
            "note": f"No {rc.upper()} store price",
        }

    currency = price_overview.get("currency", expected_cur)
    initial_price = round(price_overview.get("initial", 0) / 100.0, 2)
    final_price = round(price_overview.get("final", 0) / 100.0, 2)
    discount_percent = int(price_overview.get("discount_percent", 0))

    is_freebie = discount_percent == 100 and final_price == 0.0 and initial_price > 0.0
    is_outlier = (
        (not is_freebie and final_price < min_p)
        or final_price > max_p
        or initial_price > max_p
    )

    return {
        "appid": appid,
        "region": rc,
        "currency": currency,
        "name": name,
        "header_image": header_image,
        "developers": developers,
        "publishers": publishers,
        "is_free": 0,
        "release_date": release_date,
        "initial_price": initial_price,
        "final_price": final_price,
        "discount_percent": discount_percent,
        "outlier": is_outlier,
        "note": f"Outlier filtered ({currency} {final_price})" if is_outlier else "",
    }


def search_steam_store(term: str, region: str = "cn", lang: str = "zh") -> list[dict[str, Any]]:
    q = term.strip()
    if not q:
        return []
    rc = normalize_region(region)
    steam_lang = "english" if lang == "en" else "schinese"
    params = urllib.parse.urlencode({"term": q, "l": steam_lang, "cc": rc})
    payload = http_get_json(f"{STEAM_SEARCH_API_URL}?{params}", timeout=12)
    items = payload.get("items") or []
    results = []
    for item in items[:12]:
        price_info = item.get("price") or {}
        final_price = round(price_info["final"] / 100.0, 2) if "final" in price_info else None
        initial_price = round(price_info["initial"] / 100.0, 2) if "initial" in price_info else None
        results.append(
            {
                "appid": item.get("id"),
                "name": item.get("name"),
                "tiny_image": item.get("tiny_image") or "",
                "final_price": final_price,
                "initial_price": initial_price,
                "currency": price_info.get("currency") or region_meta(rc)["currency"],
            }
        )
    return results


def parse_appid_input(raw: str) -> int | None:
    text = raw.strip()
    if text.isdigit():
        return int(text)
    m = re.search(r"store\.steampowered\.com/app/(\d+)", text)
    if m:
        return int(m.group(1))
    m2 = re.search(r"steamdb\.info/app/(\d+)", text)
    if m2:
        return int(m2.group(1))
    return None


def compute_status(game: dict[str, Any], region: str = "cn") -> dict[str, Any]:
    rc = normalize_region(region)
    meta = region_meta(rc)
    cur = game.get("current_price")
    ref_low = game.get("ref_low_price")
    obs_low = game.get("observed_low_price")
    target = game.get("target_price")
    discount = game.get("discount_percent") or 0
    is_free = bool(game.get("is_free"))

    status_code = "pending"
    status_label = "待同步"
    hit_target = False
    diff_to_ref = None

    if is_free:
        status_code = "free"
        status_label = "免费游玩"
    elif cur is not None:
        if target is not None and cur <= target + 0.01:
            hit_target = True
        if ref_low is not None:
            diff_to_ref = round(cur - ref_low, 2)

        if discount == 100 and cur == 0:
            status_code = "new_low"
            status_label = "限时免费"
        elif ref_low is not None and discount > 0 and cur < ref_low - 0.01:
            status_code = "new_low"
            status_label = "新史低"
        elif ref_low is not None and discount > 0 and abs(cur - ref_low) <= 0.05:
            status_code = "match_low"
            status_label = "平史低"
        elif discount > 0 and obs_low is not None and cur <= obs_low + 0.01 and ref_low is None:
            status_code = "observed_low"
            status_label = "监控最低"
        elif discount > 0:
            status_code = "discount"
            status_label = "折扣中"
        else:
            status_code = "normal"
            status_label = "原价"

    game["region"] = rc
    game["currency"] = game.get("currency") or meta["currency"]
    game["status_code"] = status_code
    game["status_label"] = status_label
    game["hit_target"] = hit_target
    game["diff_to_ref"] = diff_to_ref
    game["steam_url"] = f"https://store.steampowered.com/app/{game['appid']}/"
    game["steamdb_url"] = f"https://steamdb.info/app/{game['appid']}/"
    return game


def save_fetch_result(
    result: dict[str, Any],
    region: str = "cn",
    end_info: dict[str, Any] | None = None,
) -> None:
    rc = normalize_region(region)
    ts = now_iso()
    today = today_str()
    with DB_LOCK, get_conn() as conn:
        exists = conn.execute("SELECT appid FROM games WHERE appid = ?", (result["appid"],)).fetchone()
        if not exists:
            return

        reg_row = conn.execute(
            """
            SELECT observed_low_price, sale_end_at, sale_end_ts, sale_end_exact
            FROM game_regional_prices WHERE region = ? AND appid = ?
            """,
            (rc, result["appid"]),
        ).fetchone()

        if result["outlier"]:
            conn.execute(
                """
                INSERT INTO game_regional_prices (region, appid, currency, last_checked_at, last_error)
                VALUES (?, ?, ?, ?, ?)
                ON CONFLICT(region, appid) DO UPDATE SET
                    last_checked_at = excluded.last_checked_at,
                    last_error = excluded.last_error
                """,
                (rc, result["appid"], result["currency"], ts, result["note"]),
            )
            conn.commit()
            return

        final_price = result["final_price"]
        obs_low = reg_row["observed_low_price"] if reg_row else None
        if final_price is not None and final_price > 0:
            if obs_low is None or final_price < obs_low:
                obs_low = final_price
            conn.execute(
                """
                INSERT INTO regional_observed_lows (region, appid, min_price, first_seen_at, updated_at)
                VALUES (?, ?, ?, ?, ?)
                ON CONFLICT(region, appid) DO UPDATE SET
                    min_price = MIN(regional_observed_lows.min_price, excluded.min_price),
                    updated_at = excluded.updated_at
                """,
                (rc, result["appid"], final_price, ts, ts),
            )

        if result["discount_percent"] > 0:
            if end_info and end_info.get("sale_end_ts"):
                sale_end_at = end_info["sale_end_at"]
                sale_end_ts = end_info["sale_end_ts"]
                sale_end_exact = end_info["sale_end_exact"]
            elif reg_row:
                sale_end_at = reg_row["sale_end_at"] or ""
                sale_end_ts = int(reg_row["sale_end_ts"] or 0)
                sale_end_exact = int(reg_row["sale_end_exact"] or 0)
            else:
                sale_end_at = ""
                sale_end_ts = 0
                sale_end_exact = 0
        else:
            sale_end_at = ""
            sale_end_ts = 0
            sale_end_exact = 0

        # Update shared metadata on games table
        conn.execute(
            """
            UPDATE games
            SET name = CASE WHEN ? = 'cn' THEN ? ELSE name END,
                header_image = CASE WHEN ? != '' THEN ? ELSE header_image END,
                developers = CASE WHEN ? != '' THEN ? ELSE developers END,
                publishers = CASE WHEN ? != '' THEN ? ELSE publishers END,
                is_free = ?,
                release_date = CASE WHEN ? != '' THEN ? ELSE release_date END
            WHERE appid = ?
            """,
            (
                rc, result["name"],
                result["header_image"], result["header_image"],
                result["developers"], result["developers"],
                result["publishers"], result["publishers"],
                result["is_free"],
                result["release_date"], result["release_date"],
                result["appid"],
            ),
        )

        # Upsert regional price record
        conn.execute(
            """
            INSERT INTO game_regional_prices (
                region, appid, currency, current_price, initial_price, discount_percent,
                observed_low_price, sale_end_at, sale_end_ts, sale_end_exact,
                last_checked_at, last_error
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(region, appid) DO UPDATE SET
                currency = excluded.currency,
                current_price = excluded.current_price,
                initial_price = excluded.initial_price,
                discount_percent = excluded.discount_percent,
                observed_low_price = excluded.observed_low_price,
                sale_end_at = excluded.sale_end_at,
                sale_end_ts = excluded.sale_end_ts,
                sale_end_exact = excluded.sale_end_exact,
                last_checked_at = excluded.last_checked_at,
                last_error = excluded.last_error
            """,
            (
                rc,
                result["appid"],
                result["currency"],
                final_price,
                result["initial_price"],
                result["discount_percent"],
                obs_low,
                sale_end_at,
                sale_end_ts,
                sale_end_exact,
                ts,
                result["note"],
            ),
        )

        if final_price is not None:
            conn.execute(
                """
                INSERT INTO price_history
                    (appid, region, currency, recorded_at, recorded_date, initial_price, final_price, discount_percent, source_label)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    result["appid"],
                    rc,
                    result["currency"],
                    ts,
                    today,
                    result["initial_price"],
                    final_price,
                    result["discount_percent"],
                    f"Steam {rc.upper()}",
                ),
            )
        conn.commit()


def sync_single_game(appid: int, region: str = "cn") -> dict[str, Any]:
    rc = normalize_region(region)
    try:
        res = fetch_steam_app(appid, region=rc)
        end_info = None
        if not res["outlier"] and res.get("discount_percent", 0) > 0:
            try:
                end_info = fetch_steam_sale_end(appid, region=rc)
            except Exception:
                end_info = None
        save_fetch_result(res, region=rc, end_info=end_info)
        with DB_LOCK, get_conn() as conn:
            g_row = conn.execute("SELECT name_en FROM games WHERE appid = ?", (appid,)).fetchone()
            need_en = g_row is not None and not (g_row["name_en"] or "").strip()
        if need_en:
            en_name = fetch_steam_english_name_single(appid)
            if en_name:
                with DB_LOCK, get_conn() as conn:
                    conn.execute("UPDATE games SET name_en = ? WHERE appid = ?", (en_name, appid))
                    conn.commit()
        return {"ok": True, "appid": appid, "region": rc, "outlier": res["outlier"], "note": res["note"]}
    except Exception as exc:
        ts = now_iso()
        err_msg = f"Fetch error: {exc}"
        with DB_LOCK, get_conn() as conn:
            conn.execute(
                """
                INSERT INTO game_regional_prices (region, appid, currency, last_checked_at, last_error)
                VALUES (?, ?, ?, ?, ?)
                ON CONFLICT(region, appid) DO UPDATE SET
                    last_checked_at = excluded.last_checked_at,
                    last_error = excluded.last_error
                """,
                (rc, appid, region_meta(rc)["currency"], ts, err_msg),
            )
            conn.commit()
        return {"ok": False, "appid": appid, "region": rc, "error": err_msg}


def trigger_region_sync(region: str, reason: str = "on_demand", force: bool = False) -> bool:
    rc = normalize_region(region)
    st = SYNC_STATES[rc]
    with QUEUE_LOCK:
        if st["running"] and not st["queued"]:
            return False
        if any(item[0] == rc for item in PENDING_REGIONS):
            return False
        st["running"] = True
        st["progress"] = max(st["progress"], 4) if st["queued"] else 4
        if SYNC_LOCK.locked():
            st["queued"] = True
            PENDING_REGIONS.append((rc, reason, force))
            return True
        st["queued"] = False

    t = threading.Thread(
        target=sync_region,
        kwargs={"region": rc, "reason": reason, "force": force},
        daemon=True,
    )
    t.start()
    return True


def sync_region(region: str = "cn", reason: str = "scheduled", force: bool = False) -> dict[str, Any]:
    rc = normalize_region(region)
    st = SYNC_STATES[rc]

    if not SYNC_LOCK.acquire(blocking=True):
        return {"ok": False, "message": "Busy"}

    st["running"] = True
    st["queued"] = False
    st["last_error"] = None
    set_sync_progress(rc, 4, 35)
    succeeded = 0
    failed = 0
    filtered = 0
    wl_skipped = 0
    radar_stats = {
        "radar_total": 0,
        "freebies": 0,
        "cs_matched": 0,
        "hist_lows": 0,
        "skipped_locked": 0,
    }

    try:
        try:
            radar_stats = sync_radar(region=rc, reason=reason, force=force)
        except Exception as exc:
            st["last_error"] = f"Radar sync error ({rc}): {exc}"

        st["stage"] = "watchlist"
        now_ts = int(time.time())
        with DB_LOCK, get_conn() as conn:
            wl_rows = conn.execute(
                """
                SELECT g.appid,
                       COALESCE(p.discount_percent, 0) AS discount_percent,
                       COALESCE(p.sale_end_ts, 0) AS sale_end_ts,
                       COALESCE(p.sale_end_exact, 0) AS sale_end_exact
                FROM games g
                LEFT JOIN game_regional_prices p
                  ON p.appid = g.appid AND p.region = ?
                ORDER BY g.created_at DESC
                """,
                (rc,),
            ).fetchall()

        total_wl = len(wl_rows)
        for idx, row in enumerate(wl_rows):
            pct = 92 + int(((idx + 1) / max(1, total_wl)) * 7)
            set_sync_progress(rc, pct, int((total_wl - idx) * 0.5) + 1)
            if is_sale_locked(
                int(row["discount_percent"] or 0),
                int(row["sale_end_ts"] or 0),
                int(row["sale_end_exact"] or 0),
                now_ts,
                force=force,
            ):
                wl_skipped += 1
                succeeded += 1
                continue

            res = sync_single_game(row["appid"], region=rc)
            if res["ok"]:
                succeeded += 1
                if res.get("outlier"):
                    filtered += 1
            else:
                failed += 1
            if idx < total_wl - 1:
                time.sleep(0.40)

        total_skipped = int(radar_stats.get("skipped_locked", 0)) + wl_skipped
        summary = {
            "region": rc,
            "run_at": now_iso(),
            "reason": reason,
            "total": total_wl,
            "succeeded": succeeded,
            "failed": failed,
            "filtered_outliers": filtered,
            "wl_skipped": wl_skipped,
            **radar_stats,
        }
        st["last_run_at"] = summary["run_at"]
        st["last_summary"] = summary
        st["stage"] = ""
        st["progress"] = 100
        st["eta_seconds"] = 0
        st["next_run_at"] = (
            datetime.now() + timedelta(seconds=POLL_INTERVAL_SECONDS)
        ).strftime("%Y-%m-%d %H:%M:%S")

        with DB_LOCK, get_conn() as conn:
            conn.execute(
                """
                INSERT INTO sync_logs (region, run_at, total_games, succeeded, failed, filtered_outliers, message)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    rc,
                    summary["run_at"],
                    summary["total"],
                    summary["succeeded"],
                    summary["failed"],
                    summary["filtered_outliers"],
                    f"[{rc.upper()}] {radar_stats['radar_total']} / low {radar_stats['hist_lows']} / skip {total_skipped}",
                ),
            )
            conn.commit()
        return {"ok": True, "summary": summary}
    except Exception as exc:
        st["last_error"] = str(exc)
        return {"ok": False, "error": str(exc)}
    finally:
        st["running"] = False
        st["queued"] = False
        st["stage"] = ""
        st["eta_seconds"] = 0
        SYNC_LOCK.release()
        next_job = None
        with QUEUE_LOCK:
            if PENDING_REGIONS:
                next_job = PENDING_REGIONS.pop(0)
        if next_job:
            nr, nreason, nforce = next_job
            threading.Thread(
                target=sync_region,
                kwargs={"region": nr, "reason": nreason, "force": nforce},
                daemon=True,
            ).start()


def scheduler_loop() -> None:
    time.sleep(1.0)
    while True:
        with DB_LOCK, get_conn() as conn:
            active_regions = [
                r["region"]
                for r in conn.execute("SELECT DISTINCT region FROM radar_deals").fetchall()
                if r["region"] in REGIONS
            ]
        if DEFAULT_REGION not in active_regions:
            active_regions.insert(0, DEFAULT_REGION)
        for rc in active_regions:
            sync_region(rc, reason="auto_2h", force=False)
        time.sleep(POLL_INTERVAL_SECONDS)


def enrich_radar_row(row: sqlite3.Row, watchlist_ids: set[int]) -> dict[str, Any]:
    d = dict(row)
    rc = normalize_region(d.get("region"))
    d["region"] = rc
    d["currency"] = d.get("currency") or region_meta(rc)["currency"]
    d["in_watchlist"] = d["appid"] in watchlist_ids
    d["steam_url"] = f"https://store.steampowered.com/app/{d['appid']}/"
    d["steamdb_url"] = f"https://steamdb.info/app/{d['appid']}/"
    raw_ed = d.pop("editions_json", "") or ""
    editions = []
    if raw_ed:
        try:
            editions = json.loads(raw_ed)
        except Exception:
            editions = []
    d["editions"] = editions
    return d


def get_radar_payload(
    region: str = "cn",
    min_discount: int = 65,
    min_review_pct: int = 80,
    min_review_count: int = 1000,
    sort_by: str = "score",
) -> dict[str, Any]:
    rc = normalize_region(region)
    with DB_LOCK, get_conn() as conn:
        rows = conn.execute("SELECT * FROM radar_deals WHERE region = ?", (rc,)).fetchall()
        wl_ids = {r["appid"] for r in conn.execute("SELECT appid FROM games").fetchall()}

    # Auto-trigger on-demand fetch when user switches to a region not cached yet
    if (
        len(rows) == 0
        and not SYNC_STATES[rc]["running"]
        and os.environ.get("TERRA_DISABLE_SCHEDULER") != "1"
    ):
        trigger_region_sync(rc, reason="on_demand", force=False)

    all_deals = [enrich_radar_row(r, wl_ids) for r in rows]

    freebies = [d for d in all_deals if d["is_freebie"] == 1]
    hist_lows = [d for d in all_deals if d["cs_is_hist_low"] == 1 and d["is_freebie"] == 0]
    great_deals = [
        d
        for d in all_deals
        if d["is_freebie"] == 0
        and (d["discount_percent"] or 0) >= min_discount
        and (d["review_percent"] or 0) >= min_review_pct
        and (d["review_count"] or 0) >= min_review_count
    ]

    def sort_deals(items: list[dict[str, Any]]) -> list[dict[str, Any]]:
        if sort_by == "discount":
            return sorted(items, key=lambda x: (-(x["discount_percent"] or 0), x["sales_rank"]))
        if sort_by == "review":
            return sorted(
                items,
                key=lambda x: (-(x["review_percent"] or 0), -(x["review_count"] or 0)),
            )
        if sort_by == "sales":
            return sorted(items, key=lambda x: x["sales_rank"])
        if sort_by == "price":
            return sorted(items, key=lambda x: (x["final_price"], x["sales_rank"]))
        return sorted(items, key=lambda x: (-x["quality_score"], x["sales_rank"]))

    return {
        "region": rc,
        "region_meta": region_meta(rc),
        "regions": list(REGIONS.values()),
        "freebies": freebies,
        "hist_lows": sort_deals(hist_lows),
        "great_deals": sort_deals(great_deals),
        "counts": {
            "total_specials": len(all_deals),
            "cs_matched": sum(1 for d in all_deals if d["cs_checked"] == 1),
            "freebies": len(freebies),
            "hist_lows": len(hist_lows),
            "great_deals": len(great_deals),
            "watchlist": len(wl_ids),
        },
        "filters": {
            "min_discount": min_discount,
            "min_review_pct": min_review_pct,
            "min_review_count": min_review_count,
            "sort": sort_by,
        },
        "sync": SYNC_STATES[rc],
        "logs": list_sync_logs(region=rc, limit=6),
    }


def list_games(region: str = "cn") -> list[dict[str, Any]]:
    rc = normalize_region(region)
    cur = region_meta(rc)["currency"]
    with DB_LOCK, get_conn() as conn:
        rows = conn.execute(
            """
            SELECT
                g.appid, g.name, g.name_en, g.header_image, g.developers, g.publishers,
                g.is_free, g.release_date, g.created_at,
                COALESCE(p.currency, ?) AS currency,
                p.ref_low_price, p.target_price, p.current_price, p.initial_price,
                COALESCE(p.discount_percent, 0) AS discount_percent,
                p.observed_low_price,
                COALESCE(p.sale_end_at, '') AS sale_end_at,
                COALESCE(p.sale_end_ts, 0) AS sale_end_ts,
                COALESCE(p.sale_end_exact, 0) AS sale_end_exact,
                p.last_checked_at,
                COALESCE(p.last_error, '') AS last_error
            FROM games g
            LEFT JOIN game_regional_prices p
              ON p.appid = g.appid AND p.region = ?
            ORDER BY g.created_at DESC
            """,
            (cur, rc),
        ).fetchall()
    return [compute_status(dict(r), region=rc) for r in rows]


def get_game_history(appid: int, region: str = "cn", days: int = 30) -> dict[str, Any]:
    rc = normalize_region(region)
    cur = region_meta(rc)["currency"]
    with DB_LOCK, get_conn() as conn:
        game_row = conn.execute(
            """
            SELECT
                g.appid, g.name, g.name_en, g.header_image, g.developers, g.publishers,
                g.is_free, g.release_date, g.created_at,
                COALESCE(p.currency, ?) AS currency,
                p.ref_low_price, p.target_price, p.current_price, p.initial_price,
                COALESCE(p.discount_percent, 0) AS discount_percent,
                p.observed_low_price,
                COALESCE(p.sale_end_at, '') AS sale_end_at,
                COALESCE(p.sale_end_ts, 0) AS sale_end_ts,
                COALESCE(p.sale_end_exact, 0) AS sale_end_exact,
                p.last_checked_at,
                COALESCE(p.last_error, '') AS last_error
            FROM games g
            LEFT JOIN game_regional_prices p
              ON p.appid = g.appid AND p.region = ?
            WHERE g.appid = ?
            """,
            (cur, rc, appid),
        ).fetchone()
        if not game_row:
            raise KeyError("Game not found")

        daily_rows = conn.execute(
            """
            SELECT
                recorded_date AS date,
                MIN(final_price) AS min_price,
                MAX(initial_price) AS initial_price,
                MAX(discount_percent) AS max_discount,
                COUNT(*) AS samples,
                MAX(source_label) AS source_label
            FROM price_history
            WHERE appid = ? AND COALESCE(region, 'cn') = ?
            GROUP BY recorded_date
            ORDER BY recorded_date ASC
            LIMIT ?
            """,
            (appid, rc, days),
        ).fetchall()

        recent_rows = conn.execute(
            """
            SELECT recorded_at, initial_price, final_price, discount_percent, source_label
            FROM price_history
            WHERE appid = ? AND COALESCE(region, 'cn') = ?
            ORDER BY id DESC
            LIMIT 20
            """,
            (appid, rc),
        ).fetchall()

    return {
        "region": rc,
        "region_meta": region_meta(rc),
        "game": compute_status(dict(game_row), region=rc),
        "daily": [dict(r) for r in daily_rows],
        "recent": [dict(r) for r in recent_rows],
    }


def list_sync_logs(region: str | None = None, limit: int = 10) -> list[dict[str, Any]]:
    with DB_LOCK, get_conn() as conn:
        if region:
            rc = normalize_region(region)
            rows = conn.execute(
                "SELECT * FROM sync_logs WHERE COALESCE(region, 'cn') = ? ORDER BY id DESC LIMIT ?",
                (rc, limit),
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT * FROM sync_logs ORDER BY id DESC LIMIT ?", (limit,)
            ).fetchall()
    return [dict(r) for r in rows]


class TerraHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, directory=str(PUBLIC_DIR), **kwargs)

    def log_message(self, format: str, *args: Any) -> None:
        return

    def send_json(self, data: Any, status: int = HTTPStatus.OK) -> None:
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def read_json_body(self) -> dict[str, Any]:
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0:
            return {}
        raw = self.rfile.read(length).decode("utf-8", errors="replace")
        return json.loads(raw)

    def do_GET(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        qs = urllib.parse.parse_qs(parsed.query)
        region = normalize_region((qs.get("region") or [DEFAULT_REGION])[0])

        if path == "/api/health":
            self.send_json({"ok": True, "service": "Project-Terra", "version": "0.3", "time": now_iso()})
            return

        if path == "/api/regions":
            self.send_json({"regions": list(REGIONS.values()), "default": DEFAULT_REGION})
            return

        if path == "/api/radar":
            min_discount = int((qs.get("min_discount") or ["65"])[0])
            min_review_pct = int((qs.get("min_review_pct") or ["80"])[0])
            min_review_count = int((qs.get("min_review_count") or ["1000"])[0])
            sort_by = (qs.get("sort") or ["score"])[0]
            self.send_json(
                get_radar_payload(
                    region=region,
                    min_discount=min_discount,
                    min_review_pct=min_review_pct,
                    min_review_count=min_review_count,
                    sort_by=sort_by,
                )
            )
            return

        if path == "/api/games":
            self.send_json(
                {
                    "region": region,
                    "region_meta": region_meta(region),
                    "games": list_games(region=region),
                    "sync": SYNC_STATES[region],
                    "logs": list_sync_logs(region=region, limit=6),
                }
            )
            return

        if path == "/api/search":
            q = (qs.get("q") or [""])[0].strip()
            lang = (qs.get("lang") or ["zh"])[0].strip().lower()
            try:
                items = search_steam_store(q, region=region, lang=lang)
                self.send_json({"ok": True, "region": region, "items": items})
            except Exception as exc:
                self.send_json(
                    {"ok": False, "error": f"Steam search failed: {exc}"},
                    status=HTTPStatus.BAD_GATEWAY,
                )
            return

        m_hist = re.fullmatch(r"/api/games/(\d+)/history", path)
        if m_hist:
            appid = int(m_hist.group(1))
            try:
                self.send_json(get_game_history(appid, region=region))
            except KeyError:
                self.send_json({"ok": False, "error": "Not found"}, status=HTTPStatus.NOT_FOUND)
            return

        if path == "/":
            self.path = "/index.html"
        super().do_GET()

    def do_POST(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        qs = urllib.parse.parse_qs(parsed.query)

        if path == "/api/games":
            try:
                body = self.read_json_body()
                region = normalize_region(body.get("region") or (qs.get("region") or [DEFAULT_REGION])[0])
                raw_id = str(body.get("appid") or body.get("input") or "")
                appid = parse_appid_input(raw_id)
                if not appid:
                    self.send_json(
                        {"ok": False, "error": "Invalid Steam AppID or store URL"},
                        status=HTTPStatus.BAD_REQUEST,
                    )
                    return

                name = (body.get("name") or f"Steam App {appid}").strip()
                name_en = (body.get("name_en") or "").strip()
                ref_low = body.get("ref_low_price")
                target = body.get("target_price")
                ref_low_val = float(ref_low) if ref_low not in (None, "") else None
                target_val = float(target) if target not in (None, "") else None

                with DB_LOCK, get_conn() as conn:
                    conn.execute(
                        """
                        INSERT INTO games (appid, name, name_en, header_image, created_at)
                        VALUES (?, ?, ?, ?, ?)
                        ON CONFLICT(appid) DO UPDATE SET
                            name_en = CASE WHEN excluded.name_en != '' THEN excluded.name_en ELSE games.name_en END
                        """,
                        (
                            appid,
                            name,
                            name_en,
                            f"https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/{appid}/header.jpg",
                            now_iso(),
                        ),
                    )
                    conn.execute(
                        """
                        INSERT INTO game_regional_prices (region, appid, currency, ref_low_price, target_price)
                        VALUES (?, ?, ?, ?, ?)
                        ON CONFLICT(region, appid) DO UPDATE SET
                            ref_low_price = COALESCE(excluded.ref_low_price, game_regional_prices.ref_low_price),
                            target_price = COALESCE(excluded.target_price, game_regional_prices.target_price)
                        """,
                        (region, appid, region_meta(region)["currency"], ref_low_val, target_val),
                    )
                    conn.commit()

                sync_res = sync_single_game(appid, region=region)
                self.send_json({"ok": True, "appid": appid, "region": region, "sync": sync_res})
            except Exception as exc:
                self.send_json({"ok": False, "error": str(exc)}, status=HTTPStatus.BAD_REQUEST)
            return

        if path == "/api/sync":
            try:
                body = self.read_json_body()
            except Exception:
                body = {}
            region = normalize_region(body.get("region") or (qs.get("region") or [DEFAULT_REGION])[0])
            force = bool(body.get("force", True))
            started = trigger_region_sync(region, reason="manual", force=force)
            self.send_json({"ok": True, "started": started, "region": region})
            return

        m_sync = re.fullmatch(r"/api/games/(\d+)/sync", path)
        if m_sync:
            appid = int(m_sync.group(1))
            try:
                body = self.read_json_body()
            except Exception:
                body = {}
            region = normalize_region(body.get("region") or (qs.get("region") or [DEFAULT_REGION])[0])
            res = sync_single_game(appid, region=region)
            self.send_json(res, status=HTTPStatus.OK if res["ok"] else HTTPStatus.BAD_GATEWAY)
            return

        self.send_json({"ok": False, "error": "Not found"}, status=HTTPStatus.NOT_FOUND)

    def do_PATCH(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        m_game = re.fullmatch(r"/api/games/(\d+)", parsed.path)
        if not m_game:
            self.send_json({"ok": False, "error": "Not found"}, status=HTTPStatus.NOT_FOUND)
            return

        appid = int(m_game.group(1))
        qs = urllib.parse.parse_qs(parsed.query)
        try:
            body = self.read_json_body()
            region = normalize_region(body.get("region") or (qs.get("region") or [DEFAULT_REGION])[0])
            ref_low = body.get("ref_low_price")
            target = body.get("target_price")
            ref_low_val = float(ref_low) if ref_low not in (None, "") else None
            target_val = float(target) if target not in (None, "") else None

            with DB_LOCK, get_conn() as conn:
                exists = conn.execute("SELECT appid FROM games WHERE appid = ?", (appid,)).fetchone()
                if not exists:
                    self.send_json({"ok": False, "error": "Not found"}, status=HTTPStatus.NOT_FOUND)
                    return
                conn.execute(
                    """
                    INSERT INTO game_regional_prices (region, appid, currency, ref_low_price, target_price)
                    VALUES (?, ?, ?, ?, ?)
                    ON CONFLICT(region, appid) DO UPDATE SET
                        ref_low_price = excluded.ref_low_price,
                        target_price = excluded.target_price
                    """,
                    (region, appid, region_meta(region)["currency"], ref_low_val, target_val),
                )
                conn.commit()
            self.send_json({"ok": True, "appid": appid, "region": region})
        except Exception as exc:
            self.send_json({"ok": False, "error": str(exc)}, status=HTTPStatus.BAD_REQUEST)

    def do_DELETE(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        m_game = re.fullmatch(r"/api/games/(\d+)", parsed.path)
        if not m_game:
            self.send_json({"ok": False, "error": "Not found"}, status=HTTPStatus.NOT_FOUND)
            return

        appid = int(m_game.group(1))
        with DB_LOCK, get_conn() as conn:
            conn.execute("DELETE FROM price_history WHERE appid = ?", (appid,))
            conn.execute("DELETE FROM game_regional_prices WHERE appid = ?", (appid,))
            conn.execute("DELETE FROM games WHERE appid = ?", (appid,))
            conn.commit()
        self.send_json({"ok": True, "appid": appid})


def main() -> None:
    init_db()
    next_ts = (datetime.now() + timedelta(seconds=POLL_INTERVAL_SECONDS)).strftime("%Y-%m-%d %H:%M:%S")
    for st in SYNC_STATES.values():
        st["next_run_at"] = next_ts

    if os.environ.get("TERRA_DISABLE_SCHEDULER") != "1":
        t = threading.Thread(target=scheduler_loop, daemon=True)
        t.start()

    server = ThreadingHTTPServer((HOST, PORT), TerraHandler)
    print(f"[Project-Terra v0.3] Running at http://{HOST}:{PORT} (default={DEFAULT_REGION}, poll={POLL_INTERVAL_SECONDS}s)", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n[Project-Terra] Shutting down...", flush=True)
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
