const I18N = {
  zh: {
    docTitle: "Project-Terra · Steam 多区史低监控",
    navGreat: "高折扣好游",
    navLow: "史低雷达",
    navFree: "限时免费",
    navWatch: "自选监控",
    langBtn: "EN",
    syncBtn: "刷新同步",
    syncingBtn: "查询中...",
    introDesc: "Steam 多区打折与史低追踪。未入榜游戏每 2 小时刷新，已入榜折扣锁定至截止时间后自动复查。",
    syncingText: "正在努力查询史低信息",
    queuedText: "已加入队列，等待当前区域查询完成",
    onlineUpdated: (t) => `运行正常 · 更新于 ${t}`,
    nextRun: (h, t) => `每 ${h}h 自动更新 · 下次 ${t}`,
    trackedMeta: (label, n) => `${label} · 已收录 ${n} 款特惠`,
    updatedAt: (dt) => `更新于 ${dt}`,
    overviewHeading: "概览",
    labelGreat: "高折扣好游",
    labelHist: "史低游戏",
    labelFree: "限时免费入库",
    labelWatch: "自选监控",
    subGreat: (d, r) => `折扣 ≥${d}% · 好评 ≥${r}%`,
    subHist: (n, m) => `新史低 ${n} · 平史低 ${m}`,
    subFreeNone: "暂无活动",
    subFreeEnds: (t) => `最早 ${t} 截止`,
    subFreeActive: "可免费领取",
    subWatch: (d, t) => `打折中 ${d} · 达心理价 ${t}`,
    discMin: "折扣 ≥",
    revMin: "好评 ≥",
    cntMin: "评测 ≥",
    onlyLow: "仅看史低",
    apply: "应用",
    histLowHint: (cur) => `Steam 官方 ${cur} 实价 · 史低结合历史折扣判断，可点 SteamDB 复核`,
    radarSearchPh: "搜中/英文游戏名或 AppID...",
    sortOptions: {
      score: "排序：综合推荐",
      discount: "排序：折扣最高",
      review: "排序：好评最高",
      sales: "排序：热销排名",
      price: "排序：现价最低",
    },
    freebiesBanner: "仅原价 > 0 且 -100% 永久入库 · 已排除常驻免费与试玩",
    greatBanner: (d, r, c) => `当前门槛：折扣 ≥ ${d}% · 好评 ≥ ${r}% · 评测 ≥ ${c} 篇`,
    loadingRadar: "正在加载特惠数据...",
    matchingRadar: "正在匹配 Steam 游戏...",
    emptyFreebies: "当前区域暂无 Steam 限时免费入库游戏。",
    emptyLows: "暂无匹配的史低游戏，可点击右上角「刷新同步」。",
    emptyGreat: "当前条件下暂无匹配游戏，可适当调低筛选门槛。",
    freebieTag: "限时免费",
    newLowTag: "新史低",
    matchLowTag: "平史低",
    reviewsWord: "篇",
    fewReviews: "评测较少",
    freebieSignal: (orig) => `原价 ${orig} · 限时永久免费入库`,
    histMax: (d) => `历史最高 -${d}%`,
    claimFree: "免费入库 ↗",
    fullPrice: "原价",
    standardTier: "标准版",
    endsShort: (t) => `截止 ${t}`,
    endsTipExact: (t) => `折扣精确截止时间：${t}（北京时间），折扣期内不重复轮询`,
    endsTipEst: (t) => `预计截止时间：${t}（北京时间，临近 36h 内自动校准精确分钟），折扣期内不重复轮询`,
    wlHeading: "我的自选监控",
    wlNote: "每日最低价自动落库 · 按当前区域独立记录",
    wlSearchPh: "搜索 Steam 游戏名，或粘贴 Steam 链接 / AppID...",
    wlSearchBtn: "搜索 / 添加",
    wlFilters: { all: "全部", low: "史低", discount: "折扣", target: "达标" },
    wlSortOptions: {
      default: "排序：最近添加",
      discount_desc: "排序：折扣最高",
      price_asc: "排序：现价最低",
      diff_asc: "排序：最接近史低",
    },
    wlEmptyList: "当前筛选条件下暂无监控游戏。",
    wlEmptyPane: "点击左侧任意游戏条目，查看日价格曲线与阈值设置。",
    wlRefLow: "参考史低",
    wlTarget: "心理价",
    wlDiffHit: "已平/破史低",
    wlDiffAbove: (d) => `距史低 +${d}`,
    wlDiffNone: "未设参考史低",
    wlFree: "免费",
    statusMap: {
      pending: "待同步",
      free: "免费游玩",
      new_low: "新史低",
      match_low: "平史低",
      observed_low: "监控最低",
      discount: "折扣中",
      normal: "原价",
    },
    detailRefLabel: (sym) => `参考史低价 (${sym})`,
    detailTargetLabel: (sym) => `目标心理价 (${sym})`,
    save: "保存",
    chartTitle: "日最低价曲线",
    chartReal: (n) => `真实 (${n}d)`,
    chartPreview: "14天示意",
    chartNoData: "暂无真实采样点，点击下方「刷新该游戏」或切换「14天示意」。",
    chartPreviewNote: "示意预览曲线，仅用于展示多日走势效果，非真实历史记录。",
    chartRealNote: (p, t) => `本机监测最低 ${p} · 检测于 ${t}`,
    chartRefMark: (p) => `史低 ${p}`,
    chartTargetMark: (p) => `心理价 ${p}`,
    chartTooltipLow: (p, d) => `最低：${p}（${d}）`,
    historyHeading: "最近采集记录",
    historyTime: "时间",
    historyPrice: (cur) => `价格 (${cur})`,
    historyDisc: "折扣",
    historyEmpty: "尚无真实采集记录。",
    refreshOne: "刷新该游戏",
    refreshingOne: "拉取中...",
    removeOne: "移除监控",
    searchingSteam: "正在搜索 Steam 商店...",
    noSearchHit: "未找到匹配结果，可直接粘贴 AppID 或链接添加。",
    addBtn: "加入",
    addingBtn: "加入中...",
    noPrice: "暂无/免费",
    toastSaved: "已保存阈值设置",
    toastSyncStarted: "已开始同步当前区域数据",
    toastSyncDone: "同步已完成",
    toastAdded: (name) => `已加入监控：${name}`,
    toastRemoved: (name) => `已移除 ${name}`,
    toastRefreshed: "已更新最新价格",
    toastRegionSwitched: (label) => `已切换至 ${label}`,
    syntheticSource: "示意预览（非真实历史）",
  },
  en: {
    docTitle: "Project-Terra · Steam Multi-Region Deals",
    navGreat: "Top Deals",
    navLow: "Hist Lows",
    navFree: "Free to Keep",
    navWatch: "Watchlist",
    langBtn: "中文",
    syncBtn: "Sync",
    syncingBtn: "Syncing...",
    introDesc: "Steam multi-region deal & historical-low tracker. Active sales lock until expiration; unlisted titles poll every 2h.",
    syncingText: "Fetching Steam deals & historical lows",
    queuedText: "Queued behind active region sync",
    onlineUpdated: (t) => `Online · Updated ${t}`,
    nextRun: (h, t) => `Every ${h}h · Next ${t}`,
    trackedMeta: (label, n) => `${label} · ${n} deals`,
    updatedAt: (dt) => `Updated ${dt}`,
    overviewHeading: "Overview",
    labelGreat: "Top Deals",
    labelHist: "Historical Lows",
    labelFree: "Free to Keep",
    labelWatch: "Watchlist",
    subGreat: (d, r) => `≥${d}% off · ≥${r}% pos`,
    subHist: (n, m) => `New low ${n} · Matched ${m}`,
    subFreeNone: "No active freebies",
    subFreeEnds: (t) => `Ends ${t}`,
    subFreeActive: "Claim now",
    subWatch: (d, t) => `${d} on sale · ${t} at target`,
    discMin: "Discount ≥",
    revMin: "Positive ≥",
    cntMin: "Reviews ≥",
    onlyLow: "Hist low only",
    apply: "Apply",
    histLowHint: (cur) => `Native Steam ${cur} prices · Cross-checked with historical discounts (verify on SteamDB)`,
    radarSearchPh: "Search title or AppID...",
    sortOptions: {
      score: "Sort: Recommended",
      discount: "Sort: Highest Discount",
      review: "Sort: Highest Rating",
      sales: "Sort: Top Sellers",
      price: "Sort: Lowest Price",
    },
    freebiesBanner: "Strictly 100% off paid games (F2P & free weekends excluded)",
    greatBanner: (d, r, c) => `Filter: ≥ ${d}% off · ≥ ${r}% positive · ≥ ${c} reviews`,
    loadingRadar: "Loading deals...",
    matchingRadar: "Matching Steam titles...",
    emptyFreebies: "No limited-time free-to-keep games in this region right now.",
    emptyLows: "No matching historical lows. Click Sync to refresh.",
    emptyGreat: "No games match the current filters.",
    freebieTag: "Free to Keep",
    newLowTag: "New Low",
    matchLowTag: "Hist Low",
    reviewsWord: "reviews",
    fewReviews: "Few reviews",
    freebieSignal: (orig) => `Was ${orig} · Limited-time free to keep`,
    histMax: (d) => `Max -${d}%`,
    claimFree: "Claim Free ↗",
    fullPrice: "Full",
    standardTier: "Standard",
    endsShort: (t) => `Ends ${t}`,
    endsTipExact: (t) => `Exact expiration: ${t} (UTC+8). Polling paused until expired.`,
    endsTipEst: (t) => `Estimated expiration: ${t} (UTC+8). Exact minute fetched within 36h of end.`,
    wlHeading: "Watchlist",
    wlNote: "Daily lows stored per store region",
    wlSearchPh: "Search Steam title, URL, or AppID...",
    wlSearchBtn: "Search / Add",
    wlFilters: { all: "All", low: "Hist Low", discount: "On Sale", target: "At Target" },
    wlSortOptions: {
      default: "Sort: Recently Added",
      discount_desc: "Sort: Highest Discount",
      price_asc: "Sort: Lowest Price",
      diff_asc: "Sort: Closest to Low",
    },
    wlEmptyList: "No watchlist items match this filter.",
    wlEmptyPane: "Select a game on the left to view its daily price curve and targets.",
    wlRefLow: "Ref Low",
    wlTarget: "Target",
    wlDiffHit: "At / below low",
    wlDiffAbove: (d) => `+${d} above low`,
    wlDiffNone: "No ref low",
    wlFree: "Free",
    statusMap: {
      pending: "Pending",
      free: "Free",
      new_low: "New Low",
      match_low: "Hist Low",
      observed_low: "Local Low",
      discount: "On Sale",
      normal: "Full Price",
    },
    detailRefLabel: (sym) => `Ref Low (${sym})`,
    detailTargetLabel: (sym) => `Target Price (${sym})`,
    save: "Save",
    chartTitle: "Daily Low Price Curve",
    chartReal: (n) => `Live (${n}d)`,
    chartPreview: "14d Preview",
    chartNoData: "No recorded samples yet. Refresh this game or toggle 14d Preview.",
    chartPreviewNote: "Synthetic preview curve for layout only — not real historical data.",
    chartRealNote: (p, t) => `Local min ${p} · Checked ${t}`,
    chartRefMark: (p) => `Low ${p}`,
    chartTargetMark: (p) => `Target ${p}`,
    chartTooltipLow: (p, d) => `Low: ${p} (${d})`,
    historyHeading: "Recent Checks",
    historyTime: "Time",
    historyPrice: (cur) => `Price (${cur})`,
    historyDisc: "Discount",
    historyEmpty: "No checks recorded yet.",
    refreshOne: "Refresh",
    refreshingOne: "Fetching...",
    removeOne: "Remove",
    searchingSteam: "Searching Steam store...",
    noSearchHit: "No matches. Paste an AppID or Steam store URL instead.",
    addBtn: "Add",
    addingBtn: "Adding...",
    noPrice: "N/A / Free",
    toastSaved: "Thresholds saved",
    toastSyncStarted: "Region sync started",
    toastSyncDone: "Sync completed",
    toastAdded: (name) => `Added to watchlist: ${name}`,
    toastRemoved: (name) => `Removed ${name}`,
    toastRefreshed: "Price updated",
    toastRegionSwitched: (label) => `Switched to ${label}`,
    syntheticSource: "Preview (synthetic)",
  },
};

const REVIEW_MAP_EN = {
  "好评如潮": "Overwhelmingly Positive",
  "特别好评": "Very Positive",
  "多半好评": "Mostly Positive",
  "好评": "Positive",
  "褒贬不一": "Mixed",
  "多半差评": "Mostly Negative",
  "特别差评": "Very Negative",
  "差评如潮": "Overwhelmingly Negative",
  "差评": "Negative",
};

const TIER_ZH_TO_EN = {
  "标准版": "Standard",
  "基础版": "Standard",
  "终极版": "Ultimate",
  "顶级版": "Supreme",
  "典藏版": "Collector's",
  "传奇版": "Legendary",
  "皇家版": "Royal",
  "完全版": "Complete",
  "决定版": "Definitive",
  "年度版": "GOTY",
  "黄金版": "Gold",
  "高级版": "Premium",
  "豪华版": "Deluxe",
  "特别版": "Special",
  "周年版": "Anniversary",
  "精华版": "Essentials",
  "探索者版": "Explorer",
  "斗士版": "Fighters",
  "第一年版": "Year 1",
  "第一章": "Part One",
  "扩展版": "Expanded",
};

const DEFAULT_REGIONS = [
  { code: "cn", currency: "CNY", symbol: "¥", decimals: 2, label_zh: "国区 (CNY)", label_en: "China (CNY)", short: "CN · CNY" },
  { code: "us", currency: "USD", symbol: "$", decimals: 2, label_zh: "美区 (USD)", label_en: "US (USD)", short: "US · USD" },
  { code: "jp", currency: "JPY", symbol: "JP¥", decimals: 0, label_zh: "日区 (JPY)", label_en: "Japan (JPY)", short: "JP · JPY" },
  { code: "tr", currency: "USD", symbol: "$", decimals: 2, label_zh: "土耳其区 (MENA-USD)", label_en: "Turkey (MENA-USD)", short: "TR · USD" },
  { code: "hk", currency: "HKD", symbol: "HK$", decimals: 2, label_zh: "港区 (HKD)", label_en: "Hong Kong (HKD)", short: "HK · HKD" },
  { code: "de", currency: "EUR", symbol: "€", decimals: 2, label_zh: "欧区 (EUR)", label_en: "Europe (EUR)", short: "EU · EUR" },
  { code: "gb", currency: "GBP", symbol: "£", decimals: 2, label_zh: "英区 (GBP)", label_en: "UK (GBP)", short: "UK · GBP" },
  { code: "ua", currency: "UAH", symbol: "₴", decimals: 0, label_zh: "乌克兰区 (UAH)", label_en: "Ukraine (UAH)", short: "UA · UAH" },
];

const state = {
  lang: localStorage.getItem("terra_lang") === "en" ? "en" : "zh",
  region: localStorage.getItem("terra_region") || "cn",
  regions: DEFAULT_REGIONS,
  regionMeta: DEFAULT_REGIONS[0],
  activeTab: "great_deals",
  radar: null,
  radarQuery: {
    min_discount: 65,
    min_review_pct: 80,
    min_review_count: 1000,
    sort: "score",
    only_hist_low: false,
    keyword: "",
    resolvedAppIds: null,
    resolving: false,
  },
  games: [],
  sync: null,
  logs: [],
  wlFilter: "all",
  wlSort: "default",
  selectedAppId: null,
  detail: null,
  chartMode: "real",
};

const els = {
  regionSelect: document.getElementById("regionSelect"),
  langToggleBtn: document.getElementById("langToggleBtn"),
  syncAllBtn: document.getElementById("syncAllBtn"),
  syncStatusText: document.getElementById("syncStatusText"),
  syncProgressWrap: document.getElementById("syncProgressWrap"),
  syncBarFill: document.getElementById("syncBarFill"),
  syncPctText: document.getElementById("syncPctText"),
  liveDot: document.getElementById("liveDot"),
  nextRunText: document.getElementById("nextRunText"),
  latestLogText: document.getElementById("latestLogText"),
  radarMetaText: document.getElementById("radarMetaText"),

  navGreatLabel: document.getElementById("navGreatLabel"),
  navLowLabel: document.getElementById("navLowLabel"),
  navFreeLabel: document.getElementById("navFreeLabel"),
  navWatchLabel: document.getElementById("navWatchLabel"),
  introDesc: document.getElementById("introDesc"),
  overviewHeading: document.getElementById("overviewHeading"),
  labelGreat: document.getElementById("labelGreat"),
  labelHist: document.getElementById("labelHist"),
  labelFree: document.getElementById("labelFree"),
  labelWatch: document.getElementById("labelWatch"),

  statFreebies: document.getElementById("statFreebies"),
  statHistLows: document.getElementById("statHistLows"),
  statGreatDeals: document.getElementById("statGreatDeals"),
  statWatchlist: document.getElementById("statWatchlist"),
  subGreatDeals: document.getElementById("subGreatDeals"),
  subHistLows: document.getElementById("subHistLows"),
  subFreebies: document.getElementById("subFreebies"),
  subWatchlist: document.getElementById("subWatchlist"),

  tabCountFree: document.getElementById("tabCountFree"),
  tabCountLow: document.getElementById("tabCountLow"),
  tabCountGreat: document.getElementById("tabCountGreat"),
  tabCountWatch: document.getElementById("tabCountWatch"),
  channelTabs: document.getElementById("channelTabs"),

  radarSection: document.getElementById("radarSection"),
  radarSectionTitle: document.getElementById("radarSectionTitle"),
  radarBannerShort: document.getElementById("radarBannerShort"),
  watchlistSection: document.getElementById("watchlistSection"),
  radarToolbar: document.getElementById("radarToolbar"),
  greatFilterControls: document.getElementById("greatFilterControls"),
  histLowHint: document.getElementById("histLowHint"),
  radarGrid: document.getElementById("radarGrid"),

  labelDiscMin: document.getElementById("labelDiscMin"),
  labelRevMin: document.getElementById("labelRevMin"),
  labelCntMin: document.getElementById("labelCntMin"),
  labelOnlyLow: document.getElementById("labelOnlyLow"),

  minDiscountInput: document.getElementById("minDiscountInput"),
  minReviewPctInput: document.getElementById("minReviewPctInput"),
  minReviewCountInput: document.getElementById("minReviewCountInput"),
  onlyHistLowCheck: document.getElementById("onlyHistLowCheck"),
  applyFilterBtn: document.getElementById("applyFilterBtn"),
  radarSearchInput: document.getElementById("radarSearchInput"),
  radarSortSelect: document.getElementById("radarSortSelect"),

  wlHeading: document.getElementById("wlHeading"),
  wlNote: document.getElementById("wlNote"),
  gameList: document.getElementById("gameList"),
  detailPane: document.getElementById("detailPane"),
  searchInput: document.getElementById("searchInput"),
  searchBtn: document.getElementById("searchBtn"),
  searchDropdown: document.getElementById("searchDropdown"),
  filterPills: document.getElementById("filterPills"),
  sortSelect: document.getElementById("sortSelect"),
  footerMeta: document.getElementById("footerMeta"),
  toast: document.getElementById("toast"),
};

let toastTimer = null;

function T() {
  return I18N[state.lang];
}

function getRegionMeta(code) {
  const c = code || state.region;
  return state.regions.find((r) => r.code === c) || state.regionMeta || DEFAULT_REGIONS[0];
}

function regionLabel(meta) {
  return state.lang === "en" ? meta.label_en : meta.label_zh;
}

function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.add("hidden"), 2800);
}

function fmtPrice(val, meta = state.regionMeta) {
  if (val === null || val === undefined) return "--";
  const num = Number(val);
  if (Number.isNaN(num)) return "--";
  const m = meta || DEFAULT_REGIONS[0];
  const sym = m.symbol || "¥";
  if (num === 0) return `${sym}0`;
  if (m.decimals === 0) {
    return `${sym}${Math.round(num).toLocaleString("en-US")}`;
  }
  const formatted = num % 1 === 0 && m.currency === "CNY" ? num.toFixed(0) : num.toFixed(2);
  return `${sym}${formatted}`;
}

function fmtCount(val) {
  if (val === null || val === undefined) return "--";
  const n = Number(val);
  if (state.lang === "en") {
    if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
    if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k`;
    return n.toLocaleString("en-US");
  }
  if (n >= 10000) return `${(n / 10000).toFixed(1)}万`;
  return n.toLocaleString("zh-CN");
}

function displayGameName(item) {
  if (!item) return "";
  if (state.lang === "en") {
    return item.name_en || item.name || `App ${item.appid}`;
  }
  return item.name || item.name_en || `App ${item.appid}`;
}

function displayEditionTier(ed) {
  if (!ed) return T().standardTier;
  if (state.lang === "en") {
    return ed.tier_en || TIER_ZH_TO_EN[ed.tier] || ed.tier;
  }
  return ed.tier;
}

function displayReviewSummary(summary) {
  if (!summary) return state.lang === "en" ? "Reviews" : "评测";
  if (state.lang === "en") {
    return REVIEW_MAP_EN[summary] || summary;
  }
  return summary;
}

function fmtSaleEndHtml(saleEndAt, saleEndTs, saleEndExact) {
  if (!saleEndAt) return "";
  const t = T();
  const shortText = saleEndAt.length >= 16 ? saleEndAt.slice(5, 16) : saleEndAt;
  const remainSec = saleEndTs ? saleEndTs - Math.floor(Date.now() / 1000) : 999999;
  const urgent = remainSec > 0 && remainSec <= 24 * 3600;
  const tip = saleEndExact ? t.endsTipExact(saleEndAt) : t.endsTipEst(saleEndAt);
  return `<span class="sale-end ${urgent ? "ending-soon" : ""}" title="${escapeHtml(tip)}">${escapeHtml(t.endsShort(shortText))}</span>`;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderRegionSelect() {
  const prev = state.region;
  els.regionSelect.innerHTML = state.regions
    .map(
      (r) =>
        `<option value="${r.code}" ${r.code === prev ? "selected" : ""}>${escapeHtml(regionLabel(r))}</option>`
    )
    .join("");
}

function applyI18n() {
  const t = T();
  document.documentElement.lang = state.lang === "en" ? "en" : "zh-CN";
  document.title = t.docTitle;

  els.navGreatLabel.textContent = t.navGreat;
  els.navLowLabel.textContent = t.navLow;
  els.navFreeLabel.textContent = t.navFree;
  els.navWatchLabel.textContent = t.navWatch;
  els.langToggleBtn.textContent = t.langBtn;
  els.introDesc.textContent = t.introDesc;
  els.overviewHeading.textContent = t.overviewHeading;
  els.labelGreat.textContent = t.labelGreat;
  els.labelHist.textContent = t.labelHist;
  els.labelFree.textContent = t.labelFree;
  els.labelWatch.textContent = t.labelWatch;

  els.labelDiscMin.textContent = t.discMin;
  els.labelRevMin.textContent = t.revMin;
  els.labelCntMin.textContent = t.cntMin;
  els.labelOnlyLow.textContent = t.onlyLow;
  els.applyFilterBtn.textContent = t.apply;
  els.histLowHint.textContent = t.histLowHint(state.regionMeta.currency);
  els.radarSearchInput.placeholder = t.radarSearchPh;

  Array.from(els.radarSortSelect.options).forEach((opt) => {
    if (t.sortOptions[opt.value]) opt.textContent = t.sortOptions[opt.value];
  });

  els.wlHeading.textContent = t.wlHeading;
  els.wlNote.textContent = t.wlNote;
  els.searchInput.placeholder = t.wlSearchPh;
  els.searchBtn.textContent = t.wlSearchBtn;

  els.filterPills.querySelectorAll(".pill").forEach((pill) => {
    if (t.wlFilters[pill.dataset.filter]) {
      pill.textContent = t.wlFilters[pill.dataset.filter];
    }
  });
  Array.from(els.sortSelect.options).forEach((opt) => {
    if (t.wlSortOptions[opt.value]) opt.textContent = t.wlSortOptions[opt.value];
  });

  els.footerMeta.textContent = `Steam ${state.region.toUpperCase()} (${state.regionMeta.currency}) · SQLite`;
  renderRegionSelect();
}

async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  return data;
}

async function loadAll(keepSelection = true) {
  try {
    const reqRegion = state.region;
    const q = new URLSearchParams({
      region: reqRegion,
      min_discount: String(state.radarQuery.min_discount),
      min_review_pct: String(state.radarQuery.min_review_pct),
      min_review_count: String(state.radarQuery.min_review_count),
      sort: state.radarQuery.sort,
    });
    const [radarData, wlData] = await Promise.all([
      api(`/api/radar?${q.toString()}`),
      api(`/api/games?region=${encodeURIComponent(reqRegion)}`),
    ]);

    // Ignore stale responses if user switched region mid-request
    if (reqRegion !== state.region) return;

    if (Array.isArray(radarData.regions) && radarData.regions.length) {
      state.regions = radarData.regions;
    }
    state.regionMeta = radarData.region_meta || getRegionMeta(reqRegion);
    state.radar = radarData;
    state.games = wlData.games || [];
    state.sync = radarData.sync || wlData.sync || null;
    state.logs = radarData.logs || wlData.logs || [];

    if (!keepSelection || !state.games.some((g) => g.appid === state.selectedAppId)) {
      state.selectedAppId = state.games[0]?.appid ?? null;
    }

    applyI18n();
    renderHeader();
    renderCounts();
    renderActiveTab();

    if (state.activeTab === "watchlist" && state.selectedAppId) {
      await loadDetail(state.selectedAppId);
    }
  } catch (err) {
    showToast(err.message);
  }
}

async function loadDetail(appid) {
  try {
    const reqRegion = state.region;
    const data = await api(`/api/games/${appid}/history?region=${encodeURIComponent(reqRegion)}`);
    if (reqRegion !== state.region) return;
    state.detail = data;
    renderDetail();
  } catch (err) {
    showToast(err.message);
  }
}

function getSyncPercent() {
  if (!state.sync?.running) return 100;
  const pct = Number(state.sync.progress || 0);
  return Math.max(4, Math.min(99, pct));
}

function renderHeader() {
  const s = state.sync;
  const t = T();
  if (!s) return;
  const running = Boolean(s.running);
  els.syncAllBtn.disabled = running;
  els.syncAllBtn.textContent = running ? t.syncingBtn : t.syncBtn;
  els.liveDot.classList.toggle("syncing", running);

  if (running) {
    const pct = getSyncPercent();
    els.syncStatusText.textContent = s.queued ? t.queuedText : t.syncingText;
    els.syncProgressWrap.classList.remove("hidden");
    els.syncBarFill.style.width = `${pct}%`;
    els.syncPctText.textContent = `${pct}%`;
  } else if (s.last_run_at) {
    els.syncProgressWrap.classList.add("hidden");
    els.syncStatusText.textContent = t.onlineUpdated(s.last_run_at.slice(11));
  } else {
    els.syncStatusText.textContent = t.syncingText;
    els.syncProgressWrap.classList.remove("hidden");
    els.syncBarFill.style.width = "10%";
    els.syncPctText.textContent = "10%";
  }

  const hours = (s.interval_seconds / 3600).toFixed(s.interval_seconds % 3600 === 0 ? 0 : 1);
  els.nextRunText.textContent = t.nextRun(hours, s.next_run_at ? s.next_run_at.slice(11) : "--");

  const counts = state.radar?.counts;
  if (counts) {
    els.radarMetaText.textContent = t.trackedMeta(regionLabel(state.regionMeta), counts.total_specials);
  }

  const latest = state.logs[0];
  if (latest) {
    els.latestLogText.textContent = t.updatedAt(latest.run_at.slice(0, 16));
  } else if (s.last_run_at) {
    els.latestLogText.textContent = t.updatedAt(s.last_run_at.slice(0, 16));
  } else {
    els.latestLogText.textContent = "—";
  }
}

function renderCounts() {
  const t = T();
  const c = state.radar?.counts || {
    freebies: 0,
    hist_lows: 0,
    great_deals: 0,
    watchlist: state.games.length,
  };
  els.statFreebies.textContent = c.freebies;
  els.statHistLows.textContent = c.hist_lows;
  els.statGreatDeals.textContent = c.great_deals;
  els.statWatchlist.textContent = c.watchlist;

  els.statGreatDeals.classList.toggle("is-zero", Number(c.great_deals) === 0);
  els.statHistLows.classList.toggle("is-zero", Number(c.hist_lows) === 0);
  els.statFreebies.classList.toggle("is-zero", Number(c.freebies) === 0);
  els.statWatchlist.classList.toggle("is-zero", Number(c.watchlist) === 0);

  const q = state.radarQuery;
  els.subGreatDeals.textContent = t.subGreat(q.min_discount, q.min_review_pct);

  const histList = state.radar?.hist_lows || [];
  const newLowCnt = histList.filter((d) => d.cs_low_type === "new_low").length;
  const matchLowCnt = histList.length - newLowCnt;
  els.subHistLows.textContent = t.subHist(newLowCnt, matchLowCnt);

  const freeList = state.radar?.freebies || [];
  if (!freeList.length) {
    els.subFreebies.textContent = t.subFreeNone;
  } else {
    const ends = freeList.map((d) => d.sale_end_at).filter(Boolean).sort();
    if (ends.length) {
      const shortEnd = ends[0].length >= 16 ? ends[0].slice(5, 16) : ends[0];
      els.subFreebies.textContent = t.subFreeEnds(shortEnd);
    } else {
      els.subFreebies.textContent = t.subFreeActive;
    }
  }

  const wlDiscountCnt = state.games.filter((g) => (g.discount_percent || 0) > 0).length;
  const wlTargetCnt = state.games.filter((g) => g.hit_target).length;
  els.subWatchlist.textContent = t.subWatch(wlDiscountCnt, wlTargetCnt);

  els.tabCountFree.textContent = c.freebies;
  els.tabCountFree.classList.toggle("hot", c.freebies > 0);
  els.tabCountLow.textContent = c.hist_lows;
  els.tabCountGreat.textContent = c.great_deals;
  els.tabCountWatch.textContent = c.watchlist;
}

function setActiveTab(tab) {
  state.activeTab = tab;
  els.channelTabs.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tab);
  });
  renderActiveTab();
  if (tab === "watchlist" && state.selectedAppId) {
    loadDetail(state.selectedAppId);
  }
}

function renderActiveTab() {
  const t = T();
  document.querySelectorAll(".metric-cell").forEach((c) => {
    c.classList.toggle("active", c.dataset.tab === state.activeTab);
  });

  const isWatchlist = state.activeTab === "watchlist";
  els.radarSection.classList.toggle("hidden", isWatchlist);
  els.watchlistSection.classList.toggle("hidden", !isWatchlist);

  if (isWatchlist) {
    renderGameList();
    if (!state.selectedAppId) {
      els.detailPane.innerHTML = `<div class="empty-state">${escapeHtml(t.wlEmptyPane)}</div>`;
    }
    return;
  }

  const tab = state.activeTab;
  els.greatFilterControls.classList.toggle("hidden", tab !== "great_deals");
  els.histLowHint.classList.toggle("hidden", tab !== "hist_lows");
  els.radarToolbar.classList.toggle("hidden", tab === "freebies");

  if (tab === "freebies") {
    els.radarSectionTitle.textContent = t.labelFree;
    els.radarBannerShort.textContent = t.freebiesBanner;
  } else if (tab === "hist_lows") {
    els.radarSectionTitle.textContent = t.labelHist;
    els.radarBannerShort.textContent = `STEAM ${state.region.toUpperCase()} · ${state.regionMeta.currency}`;
  } else {
    const q = state.radarQuery;
    els.radarSectionTitle.textContent = t.labelGreat;
    els.radarBannerShort.textContent = t.greatBanner(
      q.min_discount,
      q.min_review_pct,
      fmtCount(q.min_review_count)
    );
  }

  renderRadarCards();
}

function renderRadarCards() {
  const t = T();
  if (!state.radar) {
    els.radarGrid.innerHTML = `<div class="empty-state">${escapeHtml(t.loadingRadar)}</div>`;
    return;
  }

  let items = [];
  if (state.activeTab === "freebies") {
    items = [...(state.radar.freebies || [])];
  } else if (state.activeTab === "hist_lows") {
    items = [...(state.radar.hist_lows || [])];
  } else {
    items = [...(state.radar.great_deals || [])];
    if (state.radarQuery.only_hist_low) {
      items = items.filter((d) => d.cs_is_hist_low === 1);
    }
  }

  const kw = state.radarQuery.keyword.trim().toLowerCase();
  if (kw && state.activeTab !== "freebies") {
    const resolved = state.radarQuery.resolvedAppIds;
    items = items.filter((d) => {
      const nameCn = (d.name || "").toLowerCase();
      const nameEn = (d.name_en || "").toLowerCase();
      const edNames = (d.editions || []).map((e) => (e.edition_name || "").toLowerCase()).join(" ");
      const localHit =
        nameCn.includes(kw) ||
        nameEn.includes(kw) ||
        edNames.includes(kw) ||
        String(d.appid).includes(kw);
      if (localHit) return true;
      if (resolved && resolved.has(d.appid)) return true;
      return false;
    });
  }

  if (!items.length) {
    if (state.radarQuery.resolving && kw) {
      els.radarGrid.innerHTML = `<div class="empty-state">${escapeHtml(t.matchingRadar)}</div>`;
      return;
    }
    if (state.sync?.running) {
      const pct = getSyncPercent();
      const msg = state.sync.queued ? t.queuedText : t.syncingText;
      els.radarGrid.innerHTML = `
        <div class="empty-state">
          <div>${escapeHtml(msg)} (${escapeHtml(regionLabel(state.regionMeta))})</div>
          <div class="empty-progress">
            <span class="sync-track"><span class="sync-fill" style="width:${pct}%"></span></span>
            <span class="sync-pct">${pct}%</span>
          </div>
        </div>
      `;
      return;
    }
    if (state.activeTab === "freebies") {
      els.radarGrid.innerHTML = `<div class="empty-state">${escapeHtml(t.emptyFreebies)}</div>`;
    } else if (state.activeTab === "hist_lows") {
      els.radarGrid.innerHTML = `<div class="empty-state">${escapeHtml(t.emptyLows)}</div>`;
    } else {
      els.radarGrid.innerHTML = `<div class="empty-state">${escapeHtml(t.emptyGreat)}</div>`;
    }
    return;
  }

  els.radarGrid.innerHTML = items
    .map((d) => {
      const isFreebie = d.is_freebie === 1;
      const isLow = d.cs_is_hist_low === 1;
      const gameTitle = displayGameName(d);

      const statusTag = isFreebie
        ? `<span class="tag tag-ok">${escapeHtml(t.freebieTag)}</span>`
        : isLow
        ? `<span class="tag tag-low">${escapeHtml(d.cs_low_type === "new_low" ? t.newLowTag : t.matchLowTag)}</span>`
        : "";

      const revHtml =
        d.review_percent != null
          ? `<span class="pos">${escapeHtml(displayReviewSummary(d.review_summary))} ${d.review_percent}%</span><span>${fmtCount(d.review_count)} ${escapeHtml(t.reviewsWord)}</span>`
          : `<span>${escapeHtml(t.fewReviews)}</span>`;

      const signalHtml = isFreebie
        ? `<div class="deal-signal">${escapeHtml(t.freebieSignal(fmtPrice(d.initial_price)))}</div>`
        : isLow && (d.cs_hist_max_discount || d.cs_low_date)
        ? `<div class="deal-signal">${d.cs_hist_max_discount ? escapeHtml(t.histMax(d.cs_hist_max_discount)) : ""}${d.cs_hist_max_discount && d.cs_low_date ? " · " : ""}${escapeHtml(d.cs_low_date || "")}</div>`
        : "";

      const steamLink = isFreebie
        ? `<a class="btn btn-freebie btn-sm" href="${d.steam_url}" target="_blank" rel="noreferrer">${escapeHtml(t.claimFree)}</a>`
        : `<a href="${d.steam_url}" target="_blank" rel="noreferrer">Steam ↗</a>`;

      const renderTile = (tierLabel, fin, orig, disc, editionName, tierCls, isSingle) => {
        const discHtml =
          disc > 0
            ? `<span class="tile-disc">-${disc}%</span>`
            : `<span class="tile-disc-none">${escapeHtml(t.fullPrice)}</span>`;
        const origHtml = orig ? `<span class="tile-orig">${fmtPrice(orig)}</span>` : "";
        const tip = editionName ? `title="${escapeHtml(editionName)}"` : "";
        if (isSingle) {
          return `
            <div class="edition-tile ${tierCls} single" ${tip}>
              <span class="tile-label">${escapeHtml(tierLabel)}</span>
              <div class="single-right">
                ${discHtml}
                <span class="tile-price">${fmtPrice(fin)}</span>
                ${origHtml}
              </div>
            </div>
          `;
        }
        return `
          <div class="edition-tile ${tierCls}" ${tip}>
            <div class="tile-top">
              <span class="tile-label">${escapeHtml(tierLabel)}</span>
              ${discHtml}
            </div>
            <div class="tile-bottom">
              <span class="tile-price">${fmtPrice(fin)}</span>
              ${origHtml}
            </div>
          </div>
        `;
      };

      let priceBlockHtml = "";
      const eds = Array.isArray(d.editions) ? d.editions : [];

      if (isFreebie) {
        priceBlockHtml = `<div class="edition-tiles is-single">${renderTile(t.standardTier, 0, d.initial_price, 100, gameTitle, "tier-base", true)}</div>`;
      } else if (eds.length > 1) {
        priceBlockHtml = `
          <div class="edition-tiles">
            ${eds
              .map((ed, idx) => {
                const cls =
                  ed.tier_style ||
                  (idx === eds.length - 1 ? "tier-top" : idx === 0 ? "tier-base" : "tier-mid");
                return renderTile(
                  displayEditionTier(ed),
                  ed.final_price,
                  ed.initial_price,
                  ed.discount_percent,
                  ed.edition_name,
                  cls,
                  false
                );
              })
              .join("")}
          </div>
        `;
      } else {
        const single = eds[0];
        const disc = single ? single.discount_percent : d.discount_percent;
        const fin = single ? single.final_price : d.final_price;
        const orig = single ? single.initial_price : d.initial_price;
        priceBlockHtml = `<div class="edition-tiles is-single">${renderTile(t.standardTier, fin, orig, disc, single?.edition_name || gameTitle, "tier-base", true)}</div>`;
      }

      const endHtml = fmtSaleEndHtml(d.sale_end_at, d.sale_end_ts, d.sale_end_exact);

      return `
        <article class="radar-cell ${isFreebie ? "freebie-row" : ""}">
          <div class="radar-cell-top">
            <div class="cover-wrap">
              <img class="cover-img" src="${escapeHtml(d.capsule_image)}" alt="${escapeHtml(gameTitle)}" loading="lazy" />
              ${d.sales_rank > 0 ? `<span class="rank-tag">#${d.sales_rank}</span>` : ""}
            </div>

            <div class="deal-main">
              <div class="deal-title-line">
                <span class="deal-title">${escapeHtml(gameTitle)}</span>
                ${statusTag}
              </div>
              <div class="deal-meta">
                ${revHtml}
                ${d.release_date && state.lang === "zh" ? `<span>${escapeHtml(d.release_date)}</span>` : ""}
              </div>
              ${signalHtml}
              <div class="deal-links">
                ${steamLink}
                <a href="${d.steamdb_url}" target="_blank" rel="noreferrer">SteamDB ↗</a>
                ${endHtml}
              </div>
            </div>
          </div>

          ${priceBlockHtml}
        </article>
      `;
    })
    .join("");
}

/* ==================== Watchlist ==================== */

function getFilteredSortedGames() {
  let list = [...state.games];
  if (state.wlFilter === "low") {
    list = list.filter((g) => g.status_code === "new_low" || g.status_code === "match_low");
  } else if (state.wlFilter === "discount") {
    list = list.filter((g) => (g.discount_percent || 0) > 0);
  } else if (state.wlFilter === "target") {
    list = list.filter((g) => g.hit_target);
  }

  if (state.wlSort === "discount_desc") {
    list.sort((a, b) => (b.discount_percent || 0) - (a.discount_percent || 0));
  } else if (state.wlSort === "price_asc") {
    list.sort((a, b) => (a.current_price ?? 999999) - (b.current_price ?? 999999));
  } else if (state.wlSort === "diff_asc") {
    list.sort((a, b) => (a.diff_to_ref ?? 999999) - (b.diff_to_ref ?? 999999));
  }
  return list;
}

function renderGameList() {
  const t = T();
  const list = getFilteredSortedGames();
  if (!list.length) {
    els.gameList.innerHTML = `<div class="empty-state">${escapeHtml(t.wlEmptyList)}</div>`;
    return;
  }

  els.gameList.innerHTML = list
    .map((g) => {
      const selected = g.appid === state.selectedAppId ? "selected" : "";
      const gameTitle = displayGameName(g);
      const tagClass =
        g.status_code === "new_low" || g.status_code === "match_low"
          ? "tag-low"
          : g.status_code === "discount" || g.status_code === "observed_low"
          ? "tag-ok"
          : "tag-muted";

      const statusText = t.statusMap[g.status_code] || g.status_label;
      const targetBadge = g.hit_target ? `<span class="tag tag-ok">${escapeHtml(t.wlFilters.target)}</span>` : "";
      const diffText =
        g.diff_to_ref !== null && g.diff_to_ref !== undefined
          ? g.diff_to_ref <= 0.05
            ? t.wlDiffHit
            : t.wlDiffAbove(fmtPrice(g.diff_to_ref))
          : t.wlDiffNone;

      return `
        <article class="deal-row clickable ${selected}" data-appid="${g.appid}">
          <div class="cover-wrap">
            <img class="cover-img" src="${escapeHtml(g.header_image)}" alt="${escapeHtml(gameTitle)}" loading="lazy" />
          </div>
          <div class="deal-main">
            <div class="deal-title-line">
              <span class="deal-title">${escapeHtml(gameTitle)}</span>
              <span class="tag ${tagClass}">${escapeHtml(statusText)}</span>
              ${targetBadge}
            </div>
            <div class="deal-meta">
              <span>AppID ${g.appid}</span>
              <span>${escapeHtml(t.wlRefLow)} ${fmtPrice(g.ref_low_price)}</span>
              <span>${escapeHtml(t.wlTarget)} ${fmtPrice(g.target_price)}</span>
              ${fmtSaleEndHtml(g.sale_end_at, g.sale_end_ts, g.sale_end_exact)}
            </div>
            ${g.last_error ? `<div class="error-text">${escapeHtml(g.last_error)}</div>` : ""}
          </div>
          <div class="deal-side">
            <div class="price-line">
              ${g.discount_percent > 0 ? `<span class="discount-pill">-${g.discount_percent}%</span>` : ""}
              <span class="price-now">${g.is_free ? escapeHtml(t.wlFree) : fmtPrice(g.current_price)}</span>
            </div>
            ${g.discount_percent > 0 && g.initial_price ? `<div class="price-orig">${fmtPrice(g.initial_price)}</div>` : ""}
            <div class="price-sub">${escapeHtml(diffText)}</div>
          </div>
        </article>
      `;
    })
    .join("");

  els.gameList.querySelectorAll(".deal-row").forEach((card) => {
    card.addEventListener("click", async () => {
      const appid = Number(card.dataset.appid);
      state.selectedAppId = appid;
      renderGameList();
      await loadDetail(appid);
    });
  });
}

function buildPreviewSeries(game) {
  const baseInitial = game.initial_price || game.current_price || (state.regionMeta.currency === "JPY" ? 6000 : 60);
  const refLow = game.ref_low_price || Math.round(baseInitial * 0.65);
  const current = game.current_price ?? baseInitial;
  const points = [];
  const now = new Date();
  const t = T();

  for (let i = 13; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    let price = baseInitial;
    if (i >= 6 && i <= 9) {
      price = Math.max(refLow, Math.round(baseInitial * 0.75 * 100) / 100);
    } else if (i <= 2) {
      price = current;
    }
    const discount = baseInitial > 0 ? Math.max(0, Math.round((1 - price / baseInitial) * 100)) : 0;
    points.push({
      date: dateStr,
      min_price: price,
      initial_price: baseInitial,
      max_discount: discount,
      source_label: t.syntheticSource,
    });
  }
  return points;
}

function renderSvgChart(points, game) {
  const t = T();
  const sym = state.regionMeta.symbol || "¥";
  if (!points.length) {
    return `<div class="empty-state" style="padding: 32px 10px;">${escapeHtml(t.chartNoData)}</div>`;
  }

  const W = 500;
  const H = 200;
  const pad = { top: 20, right: 20, bottom: 28, left: 54 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const allValues = points.map((p) => p.min_price);
  if (game.ref_low_price != null) allValues.push(game.ref_low_price);
  if (game.target_price != null) allValues.push(game.target_price);
  if (game.initial_price != null) allValues.push(game.initial_price);

  const minVal = Math.max(0, Math.floor(Math.min(...allValues) * 0.85));
  const maxVal = Math.max(minVal + 5, Math.ceil(Math.max(...allValues) * 1.1));

  const xAt = (idx) =>
    points.length === 1 ? pad.left + plotW / 2 : pad.left + (idx / (points.length - 1)) * plotW;
  const yAt = (val) => pad.top + ((maxVal - val) / (maxVal - minVal)) * plotH;

  const coords = points.map((p, idx) => ({ ...p, x: xAt(idx), y: yAt(p.min_price) }));
  const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
  const areaPath =
    coords.length > 1
      ? `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${(pad.top + plotH).toFixed(1)} L${coords[0].x.toFixed(1)},${(pad.top + plotH).toFixed(1)} Z`
      : "";

  const gridLines = [];
  for (let i = 0; i <= 4; i++) {
    const val = minVal + ((maxVal - minVal) * i) / 4;
    const y = yAt(val);
    gridLines.push(`
      <line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${W - pad.right}" y2="${y.toFixed(1)}" stroke="#1c2026" stroke-width="1" />
      <text x="${pad.left - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" fill="#656c78" font-family="ui-monospace,monospace" font-size="10">${escapeHtml(sym)}${Math.round(val)}</text>
    `);
  }

  const refLine =
    game.ref_low_price != null
      ? (() => {
          const y = yAt(game.ref_low_price);
          return `
            <line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${W - pad.right}" y2="${y.toFixed(1)}" stroke="#d29922" stroke-width="1.2" stroke-dasharray="4 4" />
            <text x="${W - pad.right - 2}" y="${(y - 5).toFixed(1)}" text-anchor="end" fill="#d29922" font-family="ui-monospace,monospace" font-size="10">${escapeHtml(t.chartRefMark(fmtPrice(game.ref_low_price)))}</text>
          `;
        })()
      : "";

  const targetLine =
    game.target_price != null
      ? (() => {
          const y = yAt(game.target_price);
          return `
            <line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${W - pad.right}" y2="${y.toFixed(1)}" stroke="#3fb950" stroke-width="1.1" stroke-dasharray="2 4" />
            <text x="${pad.left + 4}" y="${(y - 5).toFixed(1)}" text-anchor="start" fill="#3fb950" font-family="ui-monospace,monospace" font-size="10">${escapeHtml(t.chartTargetMark(fmtPrice(game.target_price)))}</text>
          `;
        })()
      : "";

  const xLabels = [];
  const step = Math.max(1, Math.ceil(coords.length / 5));
  coords.forEach((c, idx) => {
    if (idx === 0 || idx === coords.length - 1 || idx % step === 0) {
      xLabels.push(
        `<text x="${c.x.toFixed(1)}" y="${H - 7}" text-anchor="middle" fill="#656c78" font-family="ui-monospace,monospace" font-size="10">${c.date.slice(5)}</text>`
      );
    }
  });

  const dots = coords
    .map(
      (c, idx) => `
      <circle class="chart-dot" data-idx="${idx}" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}"
        r="${coords.length === 1 ? 5 : 3.5}" fill="#ededee" stroke="#000000" stroke-width="2" style="cursor:pointer;" />
    `
    )
    .join("");

  return `
    <svg id="priceChartSvg" viewBox="0 0 ${W} ${H}" width="100%" height="200" role="img" aria-label="${escapeHtml(t.chartTitle)}">
      <defs>
        <linearGradient id="priceAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#c8cfd8" stop-opacity="0.16" />
          <stop offset="100%" stop-color="#c8cfd8" stop-opacity="0.01" />
        </linearGradient>
      </defs>
      ${gridLines.join("")}
      ${areaPath ? `<path d="${areaPath}" fill="url(#priceAreaGrad)" />` : ""}
      ${coords.length > 1 ? `<path d="${linePath}" fill="none" stroke="#c8cfd8" stroke-width="1.8" stroke-linejoin="round" />` : ""}
      ${refLine}
      ${targetLine}
      ${xLabels.join("")}
      ${dots}
    </svg>
    <div id="chartTooltip" class="chart-tooltip hidden"></div>
  `;
}

function renderDetail() {
  if (!state.detail) return;
  const t = T();
  const sym = state.regionMeta.symbol || "¥";
  const cur = state.regionMeta.currency || "CNY";
  const { game, daily, recent } = state.detail;
  const gameTitle = displayGameName(game);
  const usePreview = state.chartMode === "preview";
  const points = usePreview ? buildPreviewSeries(game) : daily;

  els.detailPane.innerHTML = `
    <div class="detail-header">
      <img src="${escapeHtml(game.header_image)}" alt="${escapeHtml(gameTitle)}" />
      <div>
        <h3 class="detail-title">${escapeHtml(gameTitle)}</h3>
        <div class="detail-links">
          <span>AppID ${game.appid}</span>
          <a href="${game.steam_url}" target="_blank" rel="noreferrer">Steam ↗</a>
          <a href="${game.steamdb_url}" target="_blank" rel="noreferrer">SteamDB ↗</a>
          ${fmtSaleEndHtml(game.sale_end_at, game.sale_end_ts, game.sale_end_exact)}
        </div>
      </div>
    </div>

    <form id="thresholdForm" class="threshold-form">
      <div class="field">
        <label for="refLowInput">${escapeHtml(t.detailRefLabel(sym))}</label>
        <input id="refLowInput" type="number" step="0.01" min="0" value="${game.ref_low_price ?? ""}" />
      </div>
      <div class="field">
        <label for="targetInput">${escapeHtml(t.detailTargetLabel(sym))}</label>
        <input id="targetInput" type="number" step="0.01" min="0" value="${game.target_price ?? ""}" />
      </div>
      <button class="btn btn-solid btn-sm" type="submit">${escapeHtml(t.save)}</button>
    </form>

    <div class="chart-section">
      <div class="chart-header">
        <h3>${escapeHtml(t.chartTitle)}</h3>
        <div class="mode-switch">
          <button class="mode-btn ${!usePreview ? "active" : ""}" data-mode="real" type="button">${escapeHtml(t.chartReal(daily.length))}</button>
          <button class="mode-btn ${usePreview ? "active" : ""}" data-mode="preview" type="button">${escapeHtml(t.chartPreview)}</button>
        </div>
      </div>
      <div class="chart-box" id="chartBox">${renderSvgChart(points, game)}</div>
      <div class="chart-note">
        ${escapeHtml(
          usePreview
            ? t.chartPreviewNote
            : t.chartRealNote(fmtPrice(game.observed_low_price), game.last_checked_at || "--")
        )}
      </div>
    </div>

    <div class="history-table-wrap">
      <h4>${escapeHtml(t.historyHeading)}</h4>
      ${
        recent.length
          ? `<table class="history-table">
              <thead><tr><th>${escapeHtml(t.historyTime)}</th><th>${escapeHtml(t.historyPrice(cur))}</th><th>${escapeHtml(t.historyDisc)}</th></tr></thead>
              <tbody>
                ${recent
                  .slice(0, 6)
                  .map(
                    (r) => `<tr>
                    <td>${escapeHtml(r.recorded_at)}</td>
                    <td>${fmtPrice(r.final_price)}</td>
                    <td>${r.discount_percent > 0 ? `-${r.discount_percent}%` : escapeHtml(t.fullPrice)}</td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>`
          : `<div class="chart-note">${escapeHtml(t.historyEmpty)}</div>`
      }
    </div>

    <div class="detail-actions">
      <button id="refreshOneBtn" class="btn btn-ghost btn-sm" type="button">${escapeHtml(t.refreshOne)}</button>
      <button id="deleteOneBtn" class="btn btn-danger btn-sm" type="button">${escapeHtml(t.removeOne)}</button>
    </div>
  `;

  document.getElementById("thresholdForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const ref_low_price = document.getElementById("refLowInput").value.trim();
    const target_price = document.getElementById("targetInput").value.trim();
    try {
      await api(`/api/games/${game.appid}?region=${encodeURIComponent(state.region)}`, {
        method: "PATCH",
        body: JSON.stringify({
          region: state.region,
          ref_low_price: ref_low_price === "" ? null : Number(ref_low_price),
          target_price: target_price === "" ? null : Number(target_price),
        }),
      });
      showToast(T().toastSaved);
      await loadAll(true);
    } catch (err) {
      showToast(err.message);
    }
  });

  els.detailPane.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.chartMode = btn.dataset.mode;
      renderDetail();
    });
  });

  const tooltip = document.getElementById("chartTooltip");
  const chartBox = document.getElementById("chartBox");
  els.detailPane.querySelectorAll(".chart-dot").forEach((dot) => {
    dot.addEventListener("mouseenter", (evt) => {
      const p = points[Number(dot.dataset.idx)];
      if (!p || !tooltip) return;
      const dLabel = p.max_discount > 0 ? `-${p.max_discount}%` : T().fullPrice;
      tooltip.innerHTML = `
        <div><strong>${escapeHtml(p.date)}</strong></div>
        <div>${escapeHtml(T().chartTooltipLow(fmtPrice(p.min_price), dLabel))}</div>
        <div style="color:#656c78;">${escapeHtml(p.source_label)}</div>
      `;
      tooltip.classList.remove("hidden");
      const rect = chartBox.getBoundingClientRect();
      tooltip.style.left = `${Math.min(rect.width - 175, Math.max(8, evt.clientX - rect.left + 12))}px`;
      tooltip.style.top = `${Math.max(8, evt.clientY - rect.top - 52)}px`;
    });
    dot.addEventListener("mouseleave", () => tooltip?.classList.add("hidden"));
  });

  document.getElementById("refreshOneBtn").addEventListener("click", async (evt) => {
    const btn = evt.currentTarget;
    btn.disabled = true;
    btn.textContent = T().refreshingOne;
    try {
      const res = await api(`/api/games/${game.appid}/sync`, {
        method: "POST",
        body: JSON.stringify({ region: state.region }),
      });
      showToast(res.note ? res.note : T().toastRefreshed);
      await loadAll(true);
    } catch (err) {
      showToast(err.message);
      await loadAll(true);
    }
  });

  document.getElementById("deleteOneBtn").addEventListener("click", async () => {
    try {
      await api(`/api/games/${game.appid}`, { method: "DELETE" });
      showToast(T().toastRemoved(gameTitle));
      state.selectedAppId = null;
      await loadAll(false);
    } catch (err) {
      showToast(err.message);
    }
  });
}

async function handleSearchOrAdd() {
  const q = els.searchInput.value.trim();
  const t = T();
  if (!q) return;

  if (/^\d+$/.test(q) || /store\.steampowered\.com\/app\/\d+|steamdb\.info\/app\/\d+/.test(q)) {
    els.searchBtn.disabled = true;
    try {
      const res = await api("/api/games", {
        method: "POST",
        body: JSON.stringify({ input: q, region: state.region }),
      });
      els.searchInput.value = "";
      els.searchDropdown.classList.add("hidden");
      state.selectedAppId = res.appid;
      showToast(t.toastAdded(`AppID ${res.appid}`));
      await loadAll(true);
    } catch (err) {
      showToast(err.message);
    } finally {
      els.searchBtn.disabled = false;
    }
    return;
  }

  els.searchBtn.disabled = true;
  els.searchDropdown.innerHTML = `<div class="search-item"><span class="search-item-sub">${escapeHtml(t.searchingSteam)}</span></div>`;
  els.searchDropdown.classList.remove("hidden");

  try {
    const data = await api(
      `/api/search?q=${encodeURIComponent(q)}&region=${encodeURIComponent(state.region)}&lang=${state.lang}`
    );
    const items = data.items || [];
    if (!items.length) {
      els.searchDropdown.innerHTML = `<div class="search-item"><span class="search-item-sub">${escapeHtml(t.noSearchHit)}</span></div>`;
      return;
    }
    els.searchDropdown.innerHTML = items
      .map(
        (it) => `
        <div class="search-item">
          <div class="search-item-main">
            <img src="${escapeHtml(it.tiny_image)}" alt="" />
            <div>
              <div class="search-item-title">${escapeHtml(it.name)}</div>
              <div class="search-item-sub">AppID ${it.appid} · ${it.final_price != null ? fmtPrice(it.final_price) : escapeHtml(t.noPrice)}</div>
            </div>
          </div>
          <button class="btn btn-solid btn-sm add-hit-btn" data-appid="${it.appid}" data-name="${escapeHtml(it.name)}" type="button">${escapeHtml(t.addBtn)}</button>
        </div>
      `
      )
      .join("");

    els.searchDropdown.querySelectorAll(".add-hit-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const appid = Number(btn.dataset.appid);
        const name = btn.dataset.name;
        btn.disabled = true;
        btn.textContent = T().addingBtn;
        try {
          await api("/api/games", {
            method: "POST",
            body: JSON.stringify({
              appid,
              name,
              name_en: state.lang === "en" ? name : "",
              region: state.region,
            }),
          });
          els.searchDropdown.classList.add("hidden");
          els.searchInput.value = "";
          state.selectedAppId = appid;
          showToast(T().toastAdded(name));
          await loadAll(true);
        } catch (err) {
          showToast(err.message);
          btn.disabled = false;
          btn.textContent = T().addBtn;
        }
      });
    });
  } catch (err) {
    els.searchDropdown.innerHTML = `<div class="search-item"><span class="search-item-sub" style="color:#e5534b;">${escapeHtml(err.message)}</span></div>`;
  } finally {
    els.searchBtn.disabled = false;
  }
}

/* ==================== Event Bindings ==================== */

els.regionSelect.addEventListener("change", async () => {
  state.region = els.regionSelect.value;
  localStorage.setItem("terra_region", state.region);
  state.regionMeta = getRegionMeta(state.region);
  state.detail = null;
  state.radar = null;
  window.TerraGlobe?.focusRegion(state.region);
  showToast(T().toastRegionSwitched(regionLabel(state.regionMeta)));
  applyI18n();
  renderActiveTab();
  await loadAll(false);
  schedulePoll();
});

els.langToggleBtn.addEventListener("click", () => {
  state.lang = state.lang === "zh" ? "en" : "zh";
  localStorage.setItem("terra_lang", state.lang);
  applyI18n();
  renderHeader();
  renderCounts();
  renderActiveTab();
  if (state.activeTab === "watchlist" && state.detail) {
    renderDetail();
  }
});

els.channelTabs.querySelectorAll(".nav-tab").forEach((btn) => {
  btn.addEventListener("click", () => setActiveTab(btn.dataset.tab));
});

document.querySelectorAll(".metric-cell").forEach((btn) => {
  btn.addEventListener("click", () => setActiveTab(btn.dataset.tab));
});

els.applyFilterBtn.addEventListener("click", () => {
  state.radarQuery.min_discount = Math.max(0, Math.min(100, Number(els.minDiscountInput.value) || 0));
  state.radarQuery.min_review_pct = Math.max(0, Math.min(100, Number(els.minReviewPctInput.value) || 0));
  state.radarQuery.min_review_count = Math.max(0, Number(els.minReviewCountInput.value) || 0);
  loadAll(true);
});

els.onlyHistLowCheck.addEventListener("change", () => {
  state.radarQuery.only_hist_low = els.onlyHistLowCheck.checked;
  renderRadarCards();
});

els.radarSortSelect.addEventListener("change", () => {
  state.radarQuery.sort = els.radarSortSelect.value;
  loadAll(true);
});

let radarResolveTimer = null;
let radarResolveSeq = 0;

els.radarSearchInput.addEventListener("input", () => {
  const kw = els.radarSearchInput.value.trim();
  state.radarQuery.keyword = kw;
  state.radarQuery.resolvedAppIds = null;
  clearTimeout(radarResolveTimer);

  if (!kw || /^\d+$/.test(kw) || kw.length < 2) {
    state.radarQuery.resolving = false;
    renderRadarCards();
    return;
  }

  state.radarQuery.resolving = true;
  renderRadarCards();

  const seq = ++radarResolveSeq;
  radarResolveTimer = setTimeout(async () => {
    try {
      const res = await api(
        `/api/search?q=${encodeURIComponent(kw)}&region=${encodeURIComponent(state.region)}&lang=${state.lang}`
      );
      if (seq !== radarResolveSeq) return;
      state.radarQuery.resolvedAppIds = new Set((res.items || []).map((it) => Number(it.appid)).filter(Boolean));
    } catch {
      if (seq !== radarResolveSeq) return;
      state.radarQuery.resolvedAppIds = new Set();
    } finally {
      if (seq === radarResolveSeq) {
        state.radarQuery.resolving = false;
        renderRadarCards();
      }
    }
  }, 320);
});

els.syncAllBtn.addEventListener("click", async () => {
  try {
    await api("/api/sync", {
      method: "POST",
      body: JSON.stringify({ region: state.region, force: true }),
    });
    showToast(T().toastSyncStarted);
    await loadAll(true);
    schedulePoll();
  } catch (err) {
    showToast(err.message);
  }
});

els.searchBtn.addEventListener("click", handleSearchOrAdd);
els.searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    handleSearchOrAdd();
  }
});

document.addEventListener("click", (e) => {
  if (!e.target.closest(".search-box")) {
    els.searchDropdown.classList.add("hidden");
  }
});

els.filterPills.querySelectorAll(".pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    els.filterPills.querySelectorAll(".pill").forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    state.wlFilter = pill.dataset.filter;
    renderGameList();
  });
});

els.sortSelect.addEventListener("change", () => {
  state.wlSort = els.sortSelect.value;
  renderGameList();
});

applyI18n();
window.TerraGlobe?.init("terraGlobeCanvas", state.region);
loadAll(false);

let pollTimer = null;
function schedulePoll() {
  clearTimeout(pollTimer);
  const delay = state.sync?.running ? 2000 : 15000;
  pollTimer = setTimeout(async () => {
    const wasRunning = Boolean(state.sync?.running);
    await loadAll(true);
    if (wasRunning && !state.sync?.running) {
      showToast(T().toastSyncDone);
    }
    schedulePoll();
  }, delay);
}
schedulePoll();
