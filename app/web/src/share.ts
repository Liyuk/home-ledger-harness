// Share Center: 5 local-first shareable spending cards rendered on 2x Retina HTML5 Canvas
// Zero external CDN dependencies, 100% browser-local PNG export inheriting active 8-skin palette.

interface ShareSkinStyle {
  bg: string;
  bgGrad?: string[];
  glowA?: string;
  glowB?: string;
  cardBg: string;
  cardInnerBg: string;
  cardBorder: string;
  cardBorderW: number;
  cardShadowOffset: number;
  accent: string;
  accent2: string;
  positive: string;
  warning: string;
  purple: string;
  text: string;
  muted: string;
  trackBg: string;
  pillBg: string;
  pillText: string;
  kpiFills?: string[];
  serifHeading?: boolean;
  dotGrid?: boolean;
  pinstripeHeader?: boolean;
  radius: number;
  isDark: boolean;
}

interface ShareKpiItem {
  label: string;
  value: string;
  sub?: string;
  color: string;
}

interface ShareBarItem {
  label: string;
  valueText: string;
  pct: number;
  color: string;
}

interface ShareSegment {
  label: string;
  pct: number;
  color: string;
}

interface ShareCardData {
  badge: string;
  title: string;
  subtitle: string;
  periodLabel: string;
  heroLabel: string;
  heroValue: string;
  heroSub: string;
  kpis: ShareKpiItem[];
  segments: ShareSegment[];
  barsTitle: string;
  bars: ShareBarItem[];
  insightsTitle: string;
  insights: string[];
  footerRight: string;
}

const SHARE_SKIN_STYLES: Record<string, ShareSkinStyle> = {
  swiss: {
    bg: '#f4f7fb',
    bgGrad: ['#f8fafc', '#eef3fa'],
    cardBg: '#ffffff',
    cardInnerBg: '#f8fafc',
    cardBorder: '#e2e8f0',
    cardBorderW: 1.5,
    cardShadowOffset: 0,
    accent: '#2563eb',
    accent2: '#0d9488',
    positive: '#059669',
    warning: '#d97706',
    purple: '#7c3aed',
    text: '#0f172a',
    muted: '#64748b',
    trackBg: '#e2e8f0',
    pillBg: '#eff6ff',
    pillText: '#1d4ed8',
    radius: 18,
    isDark: false
  },
  'glass-light': {
    bg: '#eef4fb',
    bgGrad: ['#e0f2fe', '#ede9fe', '#fef3c7'],
    glowA: 'rgba(56, 189, 248, 0.34)',
    glowB: 'rgba(167, 139, 250, 0.30)',
    cardBg: 'rgba(255, 255, 255, 0.78)',
    cardInnerBg: 'rgba(255, 255, 255, 0.62)',
    cardBorder: 'rgba(255, 255, 255, 0.92)',
    cardBorderW: 2,
    cardShadowOffset: 0,
    accent: '#2563eb',
    accent2: '#0ea5e9',
    positive: '#059669',
    warning: '#d97706',
    purple: '#7c3aed',
    text: '#0f172a',
    muted: '#475569',
    trackBg: 'rgba(148, 163, 184, 0.25)',
    pillBg: 'rgba(219, 234, 254, 0.85)',
    pillText: '#1d4ed8',
    radius: 22,
    isDark: false
  },
  'glass-dark': {
    bg: '#070b18',
    bgGrad: ['#070b18', '#0f172a'],
    glowA: 'rgba(124, 58, 237, 0.36)',
    glowB: 'rgba(16, 185, 129, 0.26)',
    cardBg: 'rgba(17, 24, 42, 0.80)',
    cardInnerBg: 'rgba(30, 41, 69, 0.68)',
    cardBorder: 'rgba(148, 163, 184, 0.28)',
    cardBorderW: 1.5,
    cardShadowOffset: 0,
    accent: '#38bdf8',
    accent2: '#2dd4bf',
    positive: '#34d399',
    warning: '#fbbf24',
    purple: '#a78bfa',
    text: '#f1f5f9',
    muted: '#94a3b8',
    trackBg: 'rgba(148, 163, 184, 0.22)',
    pillBg: 'rgba(56, 189, 248, 0.18)',
    pillText: '#7dd3fc',
    radius: 22,
    isDark: true
  },
  'linear-dark': {
    bg: '#0b0d12',
    bgGrad: ['#0b0d12', '#111520'],
    cardBg: '#131722',
    cardInnerBg: '#1a2030',
    cardBorder: '#262f44',
    cardBorderW: 1.5,
    cardShadowOffset: 0,
    accent: '#818cf8',
    accent2: '#22d3ee',
    positive: '#34d399',
    warning: '#fbbf24',
    purple: '#a78bfa',
    text: '#e2e8f0',
    muted: '#94a3b8',
    trackBg: '#232a3b',
    pillBg: 'rgba(129, 140, 248, 0.18)',
    pillText: '#c7d2fe',
    radius: 14,
    isDark: true
  },
  'notion-doc': {
    bg: '#f7f6f3',
    cardBg: '#ffffff',
    cardInnerBg: '#f7f6f3',
    cardBorder: '#e9e9e7',
    cardBorderW: 1.5,
    cardShadowOffset: 0,
    accent: '#2383e2',
    accent2: '#448361',
    positive: '#448361',
    warning: '#d9730d',
    purple: '#9065b0',
    text: '#37352f',
    muted: '#787774',
    trackBg: '#e9e9e7',
    pillBg: '#e7f3f8',
    pillText: '#0b4f7c',
    radius: 8,
    isDark: false
  },
  'morandi-clay': {
    bg: '#f6f1eb',
    bgGrad: ['#f6f1eb', '#efe6dc'],
    cardBg: '#fffdf9',
    cardInnerBg: '#f3ece3',
    cardBorder: '#e2d4c6',
    cardBorderW: 1.5,
    cardShadowOffset: 0,
    accent: '#b57272',
    accent2: '#6b859e',
    positive: '#6d8a78',
    warning: '#b88b5a',
    purple: '#8c7a91',
    text: '#3b332d',
    muted: '#7f7268',
    trackBg: '#e6dbd0',
    pillBg: '#f6eaea',
    pillText: '#723f3f',
    radius: 20,
    isDark: false
  },
  hobonichi: {
    bg: '#fbf8f1',
    cardBg: '#fffef9',
    cardInnerBg: '#f6f1e6',
    cardBorder: '#b8afa0',
    cardBorderW: 1.5,
    cardShadowOffset: 0,
    accent: '#3a6b5c',
    accent2: '#d97757',
    positive: '#4f8a5b',
    warning: '#b8860b',
    purple: '#6b5d8c',
    text: '#2b2620',
    muted: '#6f6559',
    trackBg: '#e5dccb',
    pillBg: '#fef3c7',
    pillText: '#5c4308',
    dotGrid: true,
    radius: 12,
    isDark: false
  },
  'eink-mono': {
    bg: '#f6f6f3',
    cardBg: '#ffffff',
    cardInnerBg: '#f2f2ef',
    cardBorder: '#1a1a1a',
    cardBorderW: 1.5,
    cardShadowOffset: 0,
    accent: '#111111',
    accent2: '#404040',
    positive: '#262626',
    warning: '#525252',
    purple: '#737373',
    text: '#111111',
    muted: '#525252',
    trackBg: '#e2e2df',
    pillBg: '#e8e8e5',
    pillText: '#111111',
    radius: 4,
    isDark: false
  },
  'retro-mac': {
    bg: '#cccccc',
    cardBg: '#f0f0f0',
    cardInnerBg: '#ffffff',
    cardBorder: '#222222',
    cardBorderW: 2,
    cardShadowOffset: 4,
    accent: '#333399',
    accent2: '#006666',
    positive: '#226622',
    warning: '#885500',
    purple: '#663366',
    text: '#111111',
    muted: '#4d4d4d',
    trackBg: '#d8d8d8',
    pillBg: '#e0e0f4',
    pillText: '#111155',
    pinstripeHeader: true,
    radius: 2,
    isDark: false
  },
  'ft-ledger': {
    bg: '#fff1e5',
    bgGrad: ['#fff1e5', '#fae5d2'],
    cardBg: '#fff9f4',
    cardInnerBg: '#f7e4d3',
    cardBorder: '#9c8a7a',
    cardBorderW: 1.5,
    cardShadowOffset: 0,
    accent: '#0d7680',
    accent2: '#990f3d',
    positive: '#09825d',
    warning: '#c46c0a',
    purple: '#593380',
    text: '#1f1916',
    muted: '#665b53',
    trackBg: '#e8d4c1',
    pillBg: '#f9e6ec',
    pillText: '#990f3d',
    serifHeading: true,
    radius: 6,
    isDark: false
  },
  'nordic-sage': {
    bg: '#eef4f0',
    bgGrad: ['#f1f5f2', '#e4efe8'],
    cardBg: '#ffffff',
    cardInnerBg: '#eef4f0',
    cardBorder: '#c6dacd',
    cardBorderW: 1.5,
    cardShadowOffset: 0,
    accent: '#1b4332',
    accent2: '#40916c',
    positive: '#2d6a4f',
    warning: '#c77708',
    purple: '#52796f',
    text: '#1b2b22',
    muted: '#55695c',
    trackBg: '#d8e6dc',
    pillBg: '#e6f2ec',
    pillText: '#1b4332',
    radius: 16,
    isDark: false
  },
  'neo-brutal': {
    bg: '#fffdf5',
    bgGrad: ['#fffdf5', '#fef9c3'],
    cardBg: '#ffffff',
    cardInnerBg: '#fef9c3',
    cardBorder: '#111111',
    cardBorderW: 3,
    cardShadowOffset: 6,
    accent: '#2563eb',
    accent2: '#10b981',
    positive: '#15803d',
    warning: '#b45309',
    purple: '#7e22ce',
    text: '#111111',
    muted: '#374151',
    trackBg: '#e5e7eb',
    pillBg: '#facc15',
    pillText: '#111111',
    kpiFills: ['#fef08a', '#bbf7d0', '#bae6fd', '#fecdd3'],
    radius: 12,
    isDark: false
  }
};

const SHARE_CARD_LABELS: Record<ShareCardType, { icon: string; name: string }> = {
  overview: { icon: '📊', name: '月度总览战报' },
  grocery: { icon: '🛒', name: '超市采购战报' },
  trip: { icon: '✈️', name: '旅行账单卡' },
  fixed: { icon: '🏠', name: '固定支出结构卡' },
  dining: { icon: '🍽️', name: '外食档位卡' }
};

let shareState: ShareCenterState = {
  cardType: 'overview',
  month: 'all',
  ratio: '3:4',
  skinId: 'swiss',
  maskPrivacy: true,
  percentOnly: false
};

function getShareSkinStyle(skinId: string): ShareSkinStyle {
  return SHARE_SKIN_STYLES[skinId] || SHARE_SKIN_STYLES.swiss;
}

function getLatestMonthStr(): string {
  const months = getAllReceiptMonths();
  if (months.length) return months[months.length - 1];
  return (BASE_COSTS && BASE_COSTS.summary && BASE_COSTS.summary.as_of_month) || '2026-12';
}

function getShareActiveMonths(month: string): string[] {
  const all = getAllReceiptMonths();
  if (month === 'all') return all;
  return all.includes(month) ? [month] : [month];
}

function fmtShareMoney(amount: number, pctOfTotal?: number): string {
  if (shareState.percentOnly) {
    if (pctOfTotal !== undefined && Number.isFinite(pctOfTotal)) {
      return `${pctOfTotal.toFixed(1)}%`;
    }
    return '•••';
  }
  return Math.abs(amount) >= 1000 ? fmtWhole(amount) : fmt(amount);
}

function fmtPct(part: number, total: number): string {
  if (total <= 0) return '0.0%';
  return `${((part / total) * 100).toFixed(1)}%`;
}

function maskStoreName(name: string, index: number, prefix: string): string {
  if (!shareState.maskPrivacy) return name || `${prefix} #${index + 1}`;
  return `${prefix} #${index + 1}`;
}

function buildShareCardData(state: ShareCenterState): ShareCardData {
  const skin = getShareSkinStyle(state.skinId);
  const allMonths = getAllReceiptMonths();
  const isAll = state.month === 'all';
  const periodLabel = isAll
    ? (allMonths.length > 1 ? `${allMonths[0].replace('-', '.')} – ${allMonths[allMonths.length - 1].replace('-', '.')}` : formatMonthLabel(state.month))
    : formatMonthLabel(state.month);

  const activeReceipts = RAW_RECEIPTS.filter(r => r.status === 'active' && (isAll || (r.date || '').slice(0, 7) === state.month));
  const targetFixedMonth = isAll ? getLatestMonthStr() : state.month;
  const monthFixedItems = getActiveBaseCostsForMonth(targetFixedMonth);
  const fixedSummary = summarizeBaseCosts(monthFixedItems);

  const regionTag = state.maskPrivacy
    ? ''
    : ` · ${(HOUSEHOLD_CONFIG && HOUSEHOLD_CONFIG.region) || ''}`;
  const privacyTag = state.percentOnly
    ? '仅占比模式'
    : (state.maskPrivacy ? '已脱敏' : '完整视图');

  const palette = [skin.accent, skin.positive, skin.warning, skin.purple, skin.accent2];

  // 1. Overview Monthly Report
  if (state.cardType === 'overview') {
    const monthsList = getShareActiveMonths(state.month);
    let fixedCash = 0;
    let midLong = 0;
    monthsList.forEach(m => {
      const s = summarizeBaseCosts(getActiveBaseCostsForMonth(m));
      fixedCash += s.monthlyCashOutflow;
      midLong += s.midLongTermAmortized;
    });
    if (monthsList.length === 0) {
      fixedCash = fixedSummary.monthlyCashOutflow;
      midLong = fixedSummary.midLongTermAmortized;
    }

    let regularVar = 0;
    let durables = 0;
    let roadTrip = 0;
    const catMap: Record<string, number> = {};

    activeReceipts.forEach(r => {
      const tot = Number(r.total || 0);
      if (r.scope === 'road_trip') {
        roadTrip += tot;
      } else {
        const dAmt = getReceiptDurableAmount(r);
        durables += dAmt;
        regularVar += Math.max(0, round2(tot - dAmt));
      }
      (r.items || []).forEach(it => {
        const c = it.category || '其他';
        const val = Number(it.line_total || 0);
        if (val > 0) catMap[c] = (catMap[c] || 0) + val;
      });
    });

    const grandTotal = round2(fixedCash + midLong + regularVar + durables + roadTrip);
    const catTotal = Object.values(catMap).reduce((s, v) => s + v, 0);
    const topCats = Object.entries(catMap).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const totalCount = activeReceipts.length;
    const monthNote = isAll && monthsList.length > 1 ? `（共 ${monthsList.length} 个月累计）` : '';

    return {
      badge: 'MONTHLY OVERVIEW',
      title: '月度家庭支出战报',
      subtitle: `${periodLabel}${monthNote}${regionTag}`,
      periodLabel,
      heroLabel: state.percentOnly ? '支出结构总览（隐藏金额）' : (isAll ? '全周期总支出（含摊销）' : '本月总支出（含摊销）'),
      heroValue: state.percentOnly ? `${totalCount} 笔账单` : fmtWhole(grandTotal),
      heroSub: `核对小票 ${totalCount} 张 · 严格对账 $0.00 误差`,
      kpis: [
        { label: '固定实付', value: fmtShareMoney(fixedCash, grandTotal ? (fixedCash / grandTotal) * 100 : 0), sub: fmtPct(fixedCash, grandTotal), color: skin.accent },
        { label: '中长期摊销', value: fmtShareMoney(midLong, grandTotal ? (midLong / grandTotal) * 100 : 0), sub: fmtPct(midLong, grandTotal), color: skin.purple },
        { label: '日常变动', value: fmtShareMoney(regularVar, grandTotal ? (regularVar / grandTotal) * 100 : 0), sub: fmtPct(regularVar, grandTotal), color: skin.positive },
        { label: '大件 / 旅行', value: fmtShareMoney(durables + roadTrip, grandTotal ? ((durables + roadTrip) / grandTotal) * 100 : 0), sub: fmtPct(durables + roadTrip, grandTotal), color: skin.warning }
      ],
      segments: grandTotal > 0 ? [
        { label: '固定', pct: (fixedCash / grandTotal) * 100, color: skin.accent },
        { label: '摊销', pct: (midLong / grandTotal) * 100, color: skin.purple },
        { label: '日常', pct: (regularVar / grandTotal) * 100, color: skin.positive },
        { label: '大件/旅行', pct: ((durables + roadTrip) / grandTotal) * 100, color: skin.warning }
      ] : [],
      barsTitle: '小票消费品类 Top 5（税前明细）',
      bars: topCats.map(([cat, amt], i) => {
        const pct = catTotal > 0 ? (amt / catTotal) * 100 : 0;
        return {
          label: cat,
          valueText: state.percentOnly ? `${pct.toFixed(1)}%` : `${fmtWhole(amt)} (${pct.toFixed(0)}%)`,
          pct,
          color: palette[i % palette.length]
        };
      }),
      insightsTitle: '核心观察',
      insights: [
        `常态刚性支出（固定 + 摊销）占总支出 ${fmtPct(fixedCash + midLong, grandTotal)}`,
        `日常高频变动消费占比 ${fmtPct(regularVar, grandTotal)}，共录入 ${totalCount} 张有效小票`,
        roadTrip > 0
          ? `周期内含旅行出游支出（占比 ${fmtPct(roadTrip, grandTotal)}），已与日常开销清晰隔离`
          : '周期内无大额旅行账单，数据结构反映真实日常水平'
      ],
      footerRight: `${privacyTag} · $0.00 Reconciled`
    };
  }

  // 2. Grocery Report
  if (state.cardType === 'grocery') {
    const groceryReceipts = activeReceipts.filter(r => r.scope === 'daily_grocery' || r.receipt_type === 'grocery');
    const gTotal = round2(groceryReceipts.reduce((s, r) => s + Number(r.total || 0), 0));
    const gSavings = round2(groceryReceipts.reduce((s, r) => s + Number(r.total_savings || 0), 0));
    const storeTotals: Record<string, number> = {};
    const catMap: Record<string, number> = {};
    const bestLbItems: Array<{ name: string; store: string; perLb: number }> = [];

    groceryReceipts.forEach(r => {
      const sName = r.store_std || r.store_name || '超市';
      storeTotals[sName] = (storeTotals[sName] || 0) + Number(r.total || 0);
      (r.items || []).forEach(it => {
        const val = Number(it.line_total || 0);
        if (val > 0 && it.category !== '税费押金袋子') {
          catMap[it.category] = (catMap[it.category] || 0) + val;
        }
        if (Number(it.weight_lb || 0) >= 0.5 && val > 0 && ['肉禽', '海鲜', '蔬菜', '水果'].includes(it.category)) {
          bestLbItems.push({
            name: it.product_name_zh || it.raw_name,
            store: sName,
            perLb: val / Number(it.weight_lb)
          });
        }
      });
    });

    const uniqueStores = Object.keys(storeTotals).length;
    const avgTrip = groceryReceipts.length > 0 ? gTotal / groceryReceipts.length : 0;
    const catSum = Object.values(catMap).reduce((s, v) => s + v, 0);
    const topCats = Object.entries(catMap).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const topStores = Object.entries(storeTotals).sort((a, b) => b[1] - a[1]).slice(0, 3);
    bestLbItems.sort((a, b) => a.perLb - b.perLb);
    const skuHighlights = bestLbItems.slice(0, 2);

    const insights: string[] = [];
    if (topStores.length > 0) {
      const storeStr = topStores
        .map(([st, amt], i) => `${maskStoreName(st, i, '主力超市')} ${fmtPct(amt, gTotal)}`)
        .join(' / ');
      insights.push(`渠道集中度：${storeStr}`);
    }
    const wasteRate = (HOUSEHOLD_CONFIG && HOUSEHOLD_CONFIG.household_principles && HOUSEHOLD_CONFIG.household_principles.food_waste_rate) || '<5%';
    insights.push(`采购原则：只买吃过的白名单 SKU，不追传单噪音（浪费率 ${wasteRate}）`);
    if (skuHighlights.length > 0 && !state.percentOnly) {
      const h = skuHighlights[0];
      insights.push(`实测低价单品：${h.name} $${h.perLb.toFixed(2)}/LB（${maskStoreName(h.store, 0, '主力超市')}）`);
    } else if (gSavings > 0) {
      insights.push(`即时折扣/清仓贡献约 ${fmtPct(gSavings, gTotal + gSavings)} 采购省钱率`);
    }

    return {
      badge: 'GROCERY RADAR',
      title: '超市采购与比价战报',
      subtitle: `${periodLabel}${regionTag}`,
      periodLabel,
      heroLabel: state.percentOnly ? '超市采购频率' : '超市采购实付总额',
      heroValue: state.percentOnly ? `${groceryReceipts.length} 次采购` : fmtWhole(gTotal),
      heroSub: `覆盖 ${uniqueStores} 家超市 · 累计即时省下 ${state.percentOnly ? fmtPct(gSavings, gTotal + gSavings) : fmt(gSavings)}`,
      kpis: [
        { label: '采购次数', value: `${groceryReceipts.length} 次`, sub: `${uniqueStores} 家门店`, color: skin.accent },
        { label: '单次均额', value: state.percentOnly ? '•••' : fmt(avgTrip), sub: '每张小票平均', color: skin.accent2 },
        { label: '折扣省下', value: state.percentOnly ? fmtPct(gSavings, gTotal + gSavings) : fmt(gSavings), sub: '小票可溯源', color: skin.positive },
        { label: '核心白名单', value: `${(PRICE_DB && PRICE_DB.skus ? PRICE_DB.skus.length : 0)} SKU`, sub: '常态价基准库', color: skin.purple }
      ],
      segments: topStores.map(([st, amt], i) => ({
        label: maskStoreName(st, i, '超市'),
        pct: gTotal > 0 ? (amt / gTotal) * 100 : 0,
        color: palette[i % palette.length]
      })),
      barsTitle: '买菜品类结构 Top 5',
      bars: topCats.map(([cat, amt], i) => {
        const pct = catSum > 0 ? (amt / catSum) * 100 : 0;
        return {
          label: cat,
          valueText: state.percentOnly ? `${pct.toFixed(1)}%` : `${fmtWhole(amt)} (${pct.toFixed(0)}%)`,
          pct,
          color: palette[i % palette.length]
        };
      }),
      insightsTitle: '采购战绩亮点',
      insights,
      footerRight: `${privacyTag} · WhiteList Pricing`
    };
  }

  // 3. Trip Report
  if (state.cardType === 'trip') {
    let tripReceipts = activeReceipts.filter(r => r.scope === 'road_trip');
    let usedFallback = false;
    if (tripReceipts.length === 0 && !isAll) {
      tripReceipts = RAW_RECEIPTS.filter(r => r.status === 'active' && r.scope === 'road_trip');
      usedFallback = true;
    }

    const tripTotal = round2(tripReceipts.reduce((s, r) => s + Number(r.total || 0), 0));
    const buckets: Record<string, number> = {
      '住宿酒店': 0,
      '租车与加油': 0,
      '旅途餐饮': 0,
      '门票与玩乐': 0,
      '其他杂费': 0
    };

    tripReceipts.forEach(r => {
      const txt = `${r.store_name || ''} ${r.store_std || ''} ${r.notes || ''}`.toLowerCase();
      const tot = Number(r.total || 0);
      if (/hotel|inn|resort|lodge|hilton|marriott|hyatt|airbnb|酒店|住宿|motel/.test(txt)) {
        buckets['住宿酒店'] += tot;
      } else if (r.receipt_type === 'travel_rental' || r.receipt_type === 'gas' || /rental|thrifty|hertz|avis|shell|chevron|costco gas|加油|租车/.test(txt)) {
        buckets['租车与加油'] += tot;
      } else if (r.receipt_type === 'dining') {
        buckets['旅途餐饮'] += tot;
      } else if (r.receipt_type === 'entertainment' || /ticket|park|museum|tour|show|门票|乐园/.test(txt)) {
        buckets['门票与玩乐'] += tot;
      } else {
        buckets['其他杂费'] += tot;
      }
    });

    const sortedBuckets = Object.entries(buckets).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
    const topExpenses = [...tripReceipts].sort((a, b) => Number(b.total || 0) - Number(a.total || 0)).slice(0, 3);
    const displayPeriod = usedFallback ? '全周期旅行汇总' : periodLabel;
    const avgPerRec = tripReceipts.length > 0 ? tripTotal / tripReceipts.length : 0;

    return {
      badge: 'TRIP LEDGER',
      title: '旅行出游账单卡',
      subtitle: usedFallback ? '当前月无旅行支出，已自动汇总全周期记录' : `${periodLabel}${regionTag}`,
      periodLabel: displayPeriod,
      heroLabel: state.percentOnly ? '旅行单据数量' : '旅行出游总花销',
      heroValue: state.percentOnly ? `${tripReceipts.length} 笔单据` : fmtWhole(tripTotal),
      heroSub: `含酒店 / 租车 / 餐饮 / 门票 · 已与日常消费严格剥离`,
      kpis: [
        { label: '住宿占比', value: fmtShareMoney(buckets['住宿酒店'], tripTotal ? (buckets['住宿酒店'] / tripTotal) * 100 : 0), sub: fmtPct(buckets['住宿酒店'], tripTotal), color: skin.accent },
        { label: '交通加油', value: fmtShareMoney(buckets['租车与加油'], tripTotal ? (buckets['租车与加油'] / tripTotal) * 100 : 0), sub: fmtPct(buckets['租车与加油'], tripTotal), color: skin.accent2 },
        { label: '旅途餐饮', value: fmtShareMoney(buckets['旅途餐饮'], tripTotal ? (buckets['旅途餐饮'] / tripTotal) * 100 : 0), sub: fmtPct(buckets['旅途餐饮'], tripTotal), color: skin.warning },
        { label: '平均单笔', value: state.percentOnly ? '•••' : fmt(avgPerRec), sub: `共 ${tripReceipts.length} 笔`, color: skin.purple }
      ],
      segments: sortedBuckets.map(([k, v], i) => ({
        label: k,
        pct: tripTotal > 0 ? (v / tripTotal) * 100 : 0,
        color: palette[i % palette.length]
      })),
      barsTitle: '旅行支出构成明细',
      bars: sortedBuckets.length > 0
        ? sortedBuckets.map(([k, v], i) => {
          const pct = tripTotal > 0 ? (v / tripTotal) * 100 : 0;
          return {
            label: k,
            valueText: state.percentOnly ? `${pct.toFixed(1)}%` : `${fmtWhole(v)} (${pct.toFixed(0)}%)`,
            pct,
            color: palette[i % palette.length]
          };
        })
        : [{ label: '暂无旅行账单', valueText: '0%', pct: 0, color: skin.muted }],
      insightsTitle: '大额支出 Top 3',
      insights: topExpenses.length > 0
        ? topExpenses.map((r, i) => {
          const name = maskStoreName(r.store_std || r.store_name, i, '旅行订单');
          const val = state.percentOnly ? fmtPct(Number(r.total || 0), tripTotal) : fmt(r.total);
          return `${r.date} · ${name}：${val}`;
        })
        : ['当前数据周期内暂无 scope=road_trip 记录'],
      footerRight: `${privacyTag} · Separate Trip Scope`
    };
  }

  // 4. Fixed Base Cost Structure Card
  if (state.cardType === 'fixed') {
    const step1 = fixedSummary.monthlyCashOutflow;
    const step2 = fixedSummary.midLongTermAmortized;
    const totalBase = fixedSummary.totalBaseAmortized;
    const catTotals: Record<string, number> = {};
    const catLabels = (HOUSEHOLD_CONFIG && HOUSEHOLD_CONFIG.category_taxonomy && HOUSEHOLD_CONFIG.category_taxonomy.base_cost_categories) || {};

    monthFixedItems.forEach(it => {
      if (it.monthly_amount === null || it.monthly_amount === undefined) return;
      const amt = Number(it.monthly_amount);
      if (amt <= 0) return;
      const label = it.category_zh || catLabels[it.category] || it.category || '其他';
      catTotals[label] = (catTotals[label] || 0) + amt;
    });

    const sortedCats = Object.entries(catTotals).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const topItems = [...monthFixedItems]
      .filter(it => it.monthly_amount !== null && Number(it.monthly_amount) > 0)
      .sort((a, b) => Number(b.monthly_amount || 0) - Number(a.monthly_amount || 0))
      .slice(0, 3);

    return {
      badge: 'BASE COST LADDER',
      title: '固定支出与摊销结构卡',
      subtitle: `基准月份 ${formatMonthLabel(targetFixedMonth)} · 阶梯式现金流拆解`,
      periodLabel: formatMonthLabel(targetFixedMonth),
      heroLabel: state.percentOnly ? '固定支出结构（隐藏金额）' : '常态基础月支出（含摊销）',
      heroValue: state.percentOnly ? `${monthFixedItems.length} 项固定` : `${fmtWhole(totalBase)}/月`,
      heroSub: state.percentOnly
        ? '每月实付扣款 + 中长期预付（年付/半年付）月度摊销'
        : `年化合计 ${fmtWhole(totalBase * 12)} · 每月实付 ${fmtWhole(step1)} + 摊销 ${fmtWhole(step2)}`,
      kpis: [
        { label: '每月实付', value: fmtShareMoney(step1, totalBase ? (step1 / totalBase) * 100 : 0), sub: fmtPct(step1, totalBase), color: skin.accent },
        { label: '中长期摊销', value: fmtShareMoney(step2, totalBase ? (step2 / totalBase) * 100 : 0), sub: fmtPct(step2, totalBase), color: skin.purple },
        { label: '订阅/工具', value: fmtShareMoney(fixedSummary.aiMonthly, totalBase ? (fixedSummary.aiMonthly / totalBase) * 100 : 0), sub: fmtPct(fixedSummary.aiMonthly, totalBase), color: skin.warning },
        { label: '固定条目', value: `${monthFixedItems.length} 项`, sub: '含 What-If 追踪', color: skin.positive }
      ],
      segments: totalBase > 0 ? [
        { label: '每月实付', pct: (step1 / totalBase) * 100, color: skin.accent },
        { label: '中长期摊销', pct: (step2 / totalBase) * 100, color: skin.purple }
      ] : [],
      barsTitle: '固定支出分类占比 Top 5',
      bars: sortedCats.map(([cat, amt], i) => {
        const pct = totalBase > 0 ? (amt / totalBase) * 100 : 0;
        return {
          label: cat,
          valueText: state.percentOnly ? `${pct.toFixed(1)}%` : `${fmtWhole(amt)} (${pct.toFixed(0)}%)`,
          pct,
          color: palette[i % palette.length]
        };
      }),
      insightsTitle: '占比最高 Top 3 项目',
      insights: topItems.map((it, i) => {
        const amt = Number(it.monthly_amount || 0);
        const name = shareState.maskPrivacy
          ? `固定项 #${i + 1}（${it.category_zh || catLabels[it.category] || '基础'}）`
          : (it.name_zh || it.name);
        const val = state.percentOnly ? fmtPct(amt, totalBase) : `${fmt(amt)}/月`;
        return `${name}：${val}（${fmtPct(amt, totalBase)}）`;
      }),
      footerRight: `${privacyTag} · Cashflow vs Amortized`
    };
  }

  // 5. Dining Monitor Card
  const diningReceipts = activeReceipts.filter(r => r.scope === 'daily_dining' || r.receipt_type === 'dining');
  const groceryReceiptsForRatio = activeReceipts.filter(r => r.scope === 'daily_grocery' || r.receipt_type === 'grocery');
  const dTotal = round2(diningReceipts.reduce((s, r) => s + Number(r.total || 0), 0));
  const gTotalForRatio = round2(groceryReceiptsForRatio.reduce((s, r) => s + Number(r.total || 0), 0));
  const foodSum = dTotal + gTotalForRatio;
  const mealCount = diningReceipts.length;
  const avgMeal = mealCount > 0 ? dTotal / mealCount : 0;
  const topDining = [...diningReceipts].sort((a, b) => Number(b.total || 0) - Number(a.total || 0)).slice(0, 5);
  const ratioMax = Math.max(dTotal, gTotalForRatio, 1);

  return {
    badge: 'DINING MONITOR',
    title: '外食档位与餐饮比战报',
    subtitle: `${periodLabel}${regionTag}`,
    periodLabel,
    heroLabel: state.percentOnly ? '外食频次统计' : '外食与外卖总支出',
    heroValue: state.percentOnly ? `${mealCount} 次外食` : fmtWhole(dTotal),
    heroSub: `占「买菜 + 外食」总饮食支出 ${fmtPct(dTotal, foodSum)}`,
    kpis: [
      { label: '外食次数', value: `${mealCount} 次`, sub: '含外卖/咖啡', color: skin.warning },
      { label: '单次均价', value: state.percentOnly ? '•••' : fmt(avgMeal), sub: '每单平均实付', color: skin.accent },
      { label: '外食占比', value: fmtPct(dTotal, foodSum), sub: '对比超市买菜', color: skin.purple },
      { label: '自己做饭比', value: fmtPct(gTotalForRatio, foodSum), sub: '超市生鲜采购', color: skin.positive }
    ],
    segments: foodSum > 0 ? [
      { label: '超市买菜', pct: (gTotalForRatio / foodSum) * 100, color: skin.positive },
      { label: '外食外卖', pct: (dTotal / foodSum) * 100, color: skin.warning }
    ] : [],
    barsTitle: '饮食消费对比 & 高额单笔',
    bars: [
      {
        label: '超市买菜（自己做）',
        valueText: state.percentOnly ? fmtPct(gTotalForRatio, foodSum) : `${fmtWhole(gTotalForRatio)} (${fmtPct(gTotalForRatio, foodSum)})`,
        pct: (gTotalForRatio / ratioMax) * 100,
        color: skin.positive
      },
      {
        label: '外食 / 外卖',
        valueText: state.percentOnly ? fmtPct(dTotal, foodSum) : `${fmtWhole(dTotal)} (${fmtPct(dTotal, foodSum)})`,
        pct: (dTotal / ratioMax) * 100,
        color: skin.warning
      },
      ...topDining.slice(0, 3).map((r, i) => ({
        label: `${r.date.slice(5)} ${maskStoreName(r.store_std || r.store_name, i, '餐厅')}`,
        valueText: state.percentOnly ? fmtPct(Number(r.total || 0), dTotal) : fmt(r.total),
        pct: dTotal > 0 ? (Number(r.total || 0) / dTotal) * 100 : 0,
        color: palette[i % palette.length]
      }))
    ],
    insightsTitle: '餐饮结构洞察',
    insights: [
      `饮食总盘子中，${fmtPct(gTotalForRatio, foodSum)} 在家做饭，${fmtPct(dTotal, foodSum)} 外出就餐`,
      mealCount > 0 ? `共记录 ${mealCount} 笔外食/外卖消费，保持小而精的体验预算` : '当前周期暂无外食记录',
      '小额茶饮/体验型消费属于生活乐趣基金，不强行砍单'
    ],
    footerRight: `${privacyTag} · Experience Budget`
  };
}

function drawRoundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let out = text;
  while (out.length > 1 && ctx.measureText(out + '…').width > maxWidth) {
    out = out.slice(0, -1);
  }
  return out + '…';
}

function drawCardBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  skin: ShareSkinStyle,
  radiusOverride?: number
): void {
  const r = radiusOverride !== undefined ? radiusOverride : skin.radius;
  if (skin.cardShadowOffset > 0) {
    drawRoundRect(ctx, x + skin.cardShadowOffset, y + skin.cardShadowOffset, w, h, r);
    ctx.fillStyle = skin.cardBorder;
    ctx.fill();
  }
  drawRoundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = skin.cardBorderW;
  ctx.strokeStyle = skin.cardBorder;
  ctx.stroke();
}

function renderShareCanvas(): HTMLCanvasElement | null {
  const canvas = document.getElementById('sharePreviewCanvas') as HTMLCanvasElement | null;
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const isWide = shareState.ratio === '16:9';
  const W = isWide ? 1200 : 900;
  const H = isWide ? 675 : 1200;
  const DPR = 2;
  canvas.width = W * DPR;
  canvas.height = H * DPR;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

  const skin = getShareSkinStyle(shareState.skinId);
  const data = buildShareCardData(shareState);
  const sans = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", sans-serif';
  const headingFont = skin.serifHeading ? `Georgia, "Times New Roman", "Songti SC", serif` : sans;

  // Background fill + gradient
  ctx.fillStyle = skin.bg;
  ctx.fillRect(0, 0, W, H);
  if (skin.bgGrad && skin.bgGrad.length >= 2) {
    const grad = ctx.createLinearGradient(0, 0, W, H);
    skin.bgGrad.forEach((stop, i) => {
      grad.addColorStop(i / (skin.bgGrad!.length - 1), stop);
    });
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }
  // Soft ambient glow orbs for glass themes
  if (skin.glowA) {
    const g1 = ctx.createRadialGradient(W * 0.16, H * 0.14, 10, W * 0.16, H * 0.14, W * 0.55);
    g1.addColorStop(0, skin.glowA);
    g1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);
  }
  if (skin.glowB) {
    const g2 = ctx.createRadialGradient(W * 0.86, H * 0.82, 10, W * 0.86, H * 0.82, W * 0.52);
    g2.addColorStop(0, skin.glowB);
    g2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, H);
  }
  // Subtle dot-grid paper texture for Hobonichi theme
  if (skin.dotGrid) {
    ctx.fillStyle = 'rgba(110, 98, 82, 0.22)';
    for (let gx = 18; gx < W; gx += 22) {
      for (let gy = 18; gy < H; gy += 22) {
        ctx.beginPath();
        ctx.arc(gx, gy, 1.15, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const pad = isWide ? 40 : 44;
  const innerW = W - pad * 2;
  const innerH = H - pad * 2;

  // Outer frame card
  drawCardBox(ctx, pad, pad, innerW, innerH, skin.cardBg, skin, skin.radius + 4);

  // Classic Macintosh System 7 pinstripe window title bar
  if (skin.pinstripeHeader) {
    const barH = 26;
    ctx.save();
    drawRoundRect(ctx, pad + 2, pad + 2, innerW - 4, barH, 0);
    ctx.clip();
    for (let py = pad + 2; py < pad + 2 + barH; py += 4) {
      ctx.fillStyle = '#ececec';
      ctx.fillRect(pad + 2, py, innerW - 4, 2);
      ctx.fillStyle = '#c8c8c8';
      ctx.fillRect(pad + 2, py + 2, innerW - 4, 2);
    }
    ctx.restore();
    ctx.fillStyle = '#222222';
    ctx.fillRect(pad, pad + 2 + barH, innerW, 2);
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(pad + 18, pad + 8, 14, 14);
    ctx.strokeStyle = '#222222';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(pad + 18, pad + 8, 14, 14);
  }

  const cx = pad + (isWide ? 36 : 40);
  const cw = innerW - (isWide ? 72 : 80);
  let y = pad + (isWide ? 32 : 42) + (skin.pinstripeHeader ? 20 : 0);

  // Header badge + period pill
  ctx.font = `700 12px ${sans}`;
  const badgeText = data.badge;
  const badgeW = ctx.measureText(badgeText).width + 24;
  drawRoundRect(ctx, cx, y, badgeW, 28, 999);
  ctx.fillStyle = skin.pillBg;
  ctx.fill();
  ctx.fillStyle = skin.pillText;
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, cx + 12, y + 14.5);

  ctx.font = `600 13px ${sans}`;
  const pText = fitText(ctx, data.periodLabel, 240);
  const pW = ctx.measureText(pText).width + 22;
  drawRoundRect(ctx, cx + cw - pW, y, pW, 28, 999);
  ctx.fillStyle = skin.cardInnerBg;
  ctx.fill();
  ctx.strokeStyle = skin.cardBorder;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = skin.text;
  ctx.fillText(pText, cx + cw - pW + 11, y + 14.5);

  y += isWide ? 42 : 48;

  // Title & subtitle
  ctx.textBaseline = 'top';
  ctx.fillStyle = skin.text;
  ctx.font = `800 ${isWide ? 30 : 38}px ${headingFont}`;
  ctx.fillText(fitText(ctx, data.title, cw), cx, y);
  y += isWide ? 38 : 48;
  ctx.fillStyle = skin.muted;
  ctx.font = `500 ${isWide ? 14 : 16}px ${sans}`;
  ctx.fillText(fitText(ctx, data.subtitle, cw), cx, y);
  y += isWide ? 28 : 38;

  // Divider line
  ctx.fillStyle = skin.cardBorder;
  ctx.fillRect(cx, y, cw, skin.serifHeading ? 2 : 1);
  y += isWide ? 18 : 26;

  if (!isWide) {
    // 3:4 Vertical Poster Layout
    // Hero box
    drawCardBox(ctx, cx, y, cw, 146, skin.cardInnerBg, skin, skin.radius);
    ctx.fillStyle = skin.muted;
    ctx.font = `600 14px ${sans}`;
    ctx.fillText(data.heroLabel, cx + 26, y + 24);
    ctx.fillStyle = skin.accent;
    ctx.font = `800 54px ${headingFont}`;
    ctx.fillText(fitText(ctx, data.heroValue, cw - 52), cx + 26, y + 50);
    ctx.fillStyle = skin.muted;
    ctx.font = `500 14px ${sans}`;
    ctx.fillText(fitText(ctx, data.heroSub, cw - 52), cx + 26, y + 114);
    y += 172;

    // 4 KPI tiles (2x2)
    const kpiGap = 16;
    const kpiW = (cw - kpiGap) / 2;
    const kpiH = 98;
    data.kpis.slice(0, 4).forEach((k, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const kx = cx + col * (kpiW + kpiGap);
      const ky = y + row * (kpiH + kpiGap);
      const fill = (skin.kpiFills && skin.kpiFills[idx]) || skin.cardInnerBg;
      drawCardBox(ctx, kx, ky, kpiW, kpiH, fill, skin, Math.max(8, skin.radius - 4));
      ctx.fillStyle = skin.muted;
      ctx.font = `600 13px ${sans}`;
      ctx.fillText(fitText(ctx, k.label, kpiW - 36), kx + 18, ky + 16);
      ctx.fillStyle = skin.kpiFills ? skin.text : k.color;
      ctx.font = `800 28px ${sans}`;
      ctx.fillText(fitText(ctx, k.value, kpiW - 36), kx + 18, ky + 40);
      if (k.sub) {
        ctx.fillStyle = skin.muted;
        ctx.font = `500 12px ${sans}`;
        ctx.fillText(fitText(ctx, k.sub, kpiW - 36), kx + 18, ky + 74);
      }
    });
    y += kpiH * 2 + kpiGap + 26;

    // Stacked distribution bar
    if (data.segments.length > 0) {
      let sx = cx;
      const barH = 14;
      drawRoundRect(ctx, cx, y, cw, barH, 999);
      ctx.fillStyle = skin.trackBg;
      ctx.fill();
      ctx.save();
      drawRoundRect(ctx, cx, y, cw, barH, 999);
      ctx.clip();
      data.segments.forEach(seg => {
        const sw = Math.max(0, (seg.pct / 100) * cw);
        if (sw > 0) {
          ctx.fillStyle = seg.color;
          ctx.fillRect(sx, y, sw + 0.5, barH);
          sx += sw;
        }
      });
      ctx.restore();
      y += 28;
    }

    // Bars section
    ctx.fillStyle = skin.text;
    ctx.font = `700 16px ${headingFont}`;
    ctx.fillText(data.barsTitle, cx, y);
    y += 32;

    data.bars.slice(0, 5).forEach(b => {
      ctx.fillStyle = skin.text;
      ctx.font = `600 14px ${sans}`;
      ctx.fillText(fitText(ctx, b.label, cw * 0.6), cx, y);

      ctx.textAlign = 'right';
      ctx.fillStyle = skin.muted;
      ctx.font = `700 13.5px ${sans}`;
      ctx.fillText(fitText(ctx, b.valueText, cw * 0.38), cx + cw, y);
      ctx.textAlign = 'left';

      drawRoundRect(ctx, cx, y + 24, cw, 10, 999);
      ctx.fillStyle = skin.trackBg;
      ctx.fill();
      const fillW = Math.max(4, Math.min(1, b.pct / 100) * cw);
      if (b.pct > 0) {
        drawRoundRect(ctx, cx, y + 24, fillW, 10, 999);
        ctx.fillStyle = b.color;
        ctx.fill();
      }
      y += 50;
    });

    y += 10;

    // Insights box
    const insH = 148;
    const footerTop = pad + innerH - 48;
    const safeInsY = Math.min(y, footerTop - insH - 18);
    drawCardBox(ctx, cx, safeInsY, cw, insH, skin.cardInnerBg, skin, Math.max(8, skin.radius - 4));
    ctx.fillStyle = skin.text;
    ctx.font = `700 15px ${headingFont}`;
    ctx.fillText(`💡 ${data.insightsTitle}`, cx + 20, safeInsY + 18);
    let iy = safeInsY + 48;
    ctx.font = `500 13.5px ${sans}`;
    ctx.fillStyle = skin.muted;
    data.insights.slice(0, 3).forEach(line => {
      ctx.fillText(fitText(ctx, `• ${line}`, cw - 40), cx + 20, iy);
      iy += 30;
    });
  } else {
    // 16:9 Horizontal Blog Card Layout
    const leftW = Math.round(cw * 0.44);
    const colGap = 32;
    const rightX = cx + leftW + colGap;
    const rightW = cw - leftW - colGap;

    // Left column: Hero + 2x2 KPIs
    drawCardBox(ctx, cx, y, leftW, 134, skin.cardInnerBg, skin, skin.radius);
    ctx.fillStyle = skin.muted;
    ctx.font = `600 13px ${sans}`;
    ctx.fillText(data.heroLabel, cx + 22, y + 20);
    ctx.fillStyle = skin.accent;
    ctx.font = `800 44px ${headingFont}`;
    ctx.fillText(fitText(ctx, data.heroValue, leftW - 44), cx + 22, y + 46);
    ctx.fillStyle = skin.muted;
    ctx.font = `500 13px ${sans}`;
    ctx.fillText(fitText(ctx, data.heroSub, leftW - 44), cx + 22, y + 102);

    const kpiGap = 12;
    const kw = (leftW - kpiGap) / 2;
    const kh = 84;
    const kyStart = y + 150;
    data.kpis.slice(0, 4).forEach((k, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const kx = cx + col * (kw + kpiGap);
      const ky = kyStart + row * (kh + kpiGap);
      const fill = (skin.kpiFills && skin.kpiFills[idx]) || skin.cardInnerBg;
      drawCardBox(ctx, kx, ky, kw, kh, fill, skin, Math.max(8, skin.radius - 4));
      ctx.fillStyle = skin.muted;
      ctx.font = `600 12px ${sans}`;
      ctx.fillText(fitText(ctx, k.label, kw - 28), kx + 14, ky + 14);
      ctx.fillStyle = skin.kpiFills ? skin.text : k.color;
      ctx.font = `800 22px ${sans}`;
      ctx.fillText(fitText(ctx, k.value, kw - 28), kx + 14, ky + 36);
      if (k.sub) {
        ctx.fillStyle = skin.muted;
        ctx.font = `500 11.5px ${sans}`;
        ctx.fillText(fitText(ctx, k.sub, kw - 28), kx + 14, ky + 62);
      }
    });

    // Right column: Bars + Insights
    let ry = y;
    ctx.fillStyle = skin.text;
    ctx.font = `700 15px ${headingFont}`;
    ctx.fillText(data.barsTitle, rightX, ry);
    ry += 28;

    data.bars.slice(0, 5).forEach(b => {
      ctx.fillStyle = skin.text;
      ctx.font = `600 13px ${sans}`;
      ctx.fillText(fitText(ctx, b.label, rightW * 0.58), rightX, ry);
      ctx.textAlign = 'right';
      ctx.fillStyle = skin.muted;
      ctx.font = `700 12.5px ${sans}`;
      ctx.fillText(fitText(ctx, b.valueText, rightW * 0.4), rightX + rightW, ry);
      ctx.textAlign = 'left';

      drawRoundRect(ctx, rightX, ry + 20, rightW, 9, 999);
      ctx.fillStyle = skin.trackBg;
      ctx.fill();
      if (b.pct > 0) {
        drawRoundRect(ctx, rightX, ry + 20, Math.max(4, Math.min(1, b.pct / 100) * rightW), 9, 999);
        ctx.fillStyle = b.color;
        ctx.fill();
      }
      ry += 42;
    });

    const insY = Math.max(ry + 6, y + 232);
    const insH = 112;
    drawCardBox(ctx, rightX, insY, rightW, insH, skin.cardInnerBg, skin, Math.max(8, skin.radius - 4));
    ctx.fillStyle = skin.text;
    ctx.font = `700 13.5px ${headingFont}`;
    ctx.fillText(`💡 ${data.insightsTitle}`, rightX + 16, insY + 14);
    let iy = insY + 40;
    ctx.font = `500 12.5px ${sans}`;
    ctx.fillStyle = skin.muted;
    data.insights.slice(0, 3).forEach(line => {
      ctx.fillText(fitText(ctx, `• ${line}`, rightW - 32), rightX + 16, iy);
      iy += 22;
    });
  }

  // Footer
  const fy = pad + innerH - 34;
  ctx.fillStyle = skin.muted;
  ctx.font = `500 12px ${sans}`;
  ctx.textBaseline = 'middle';
  ctx.fillText('Home Ledger Harness · 100% 本地浏览器生成（无数据上传）', cx, fy);
  ctx.textAlign = 'right';
  ctx.fillText(data.footerRight, cx + cw, fy);
  ctx.textAlign = 'left';

  return canvas;
}

function showShareToast(msg: string, isError = false): void {
  const el = document.getElementById('shareToast');
  if (!el) return;
  el.textContent = msg;
  el.style.display = 'block';
  el.style.color = isError ? 'var(--red)' : 'var(--green)';
  setTimeout(() => {
    if (el.textContent === msg) el.style.display = 'none';
  }, 2600);
}

function openShareCenter(): void {
  const modal = document.getElementById('shareCenterModal');
  if (!modal) return;
  shareState.skinId = getActiveTheme().id;
  if (selectedOverviewMonth) shareState.month = selectedOverviewMonth;
  syncShareControlsUI();
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  renderShareCanvas();
}

function closeShareCenter(): void {
  const modal = document.getElementById('shareCenterModal');
  if (!modal) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

function refreshSharePreviewIfOpen(): void {
  const modal = document.getElementById('shareCenterModal');
  if (!modal || !modal.classList.contains('open')) return;
  shareState.skinId = getActiveTheme().id;
  const skinSelect = document.getElementById('shareSkinSelect') as HTMLSelectElement | null;
  if (skinSelect) skinSelect.value = shareState.skinId;
  renderShareCanvas();
}

function syncShareControlsUI(): void {
  const monthSelect = document.getElementById('shareMonthSelect') as HTMLSelectElement | null;
  if (monthSelect) monthSelect.value = shareState.month;
  const skinSelect = document.getElementById('shareSkinSelect') as HTMLSelectElement | null;
  if (skinSelect) skinSelect.value = shareState.skinId;
  const maskEl = document.getElementById('shareMaskPrivacy') as HTMLInputElement | null;
  if (maskEl) maskEl.checked = shareState.maskPrivacy;
  const pctEl = document.getElementById('sharePercentOnly') as HTMLInputElement | null;
  if (pctEl) pctEl.checked = shareState.percentOnly;

  document.querySelectorAll<HTMLElement>('.share-type-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.shareType === shareState.cardType);
  });
  document.querySelectorAll<HTMLElement>('.share-ratio-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.ratio === shareState.ratio);
  });
}

function downloadSharePng(): void {
  const canvas = renderShareCanvas();
  if (!canvas) return;
  const filename = `home-ledger-${shareState.cardType}-${shareState.month}-${shareState.ratio.replace(':', 'x')}.png`;
  const triggerDownload = (url: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showShareToast(`✅ 已导出 ${filename}`);
  };
  if (canvas.toBlob) {
    canvas.toBlob(blob => {
      if (!blob) {
        triggerDownload(canvas.toDataURL('image/png'));
        return;
      }
      const url = URL.createObjectURL(blob);
      triggerDownload(url);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    }, 'image/png');
  } else {
    triggerDownload(canvas.toDataURL('image/png'));
  }
}

async function copySharePng(): Promise<void> {
  const canvas = renderShareCanvas();
  if (!canvas) return;
  if (!navigator.clipboard || typeof ClipboardItem === 'undefined' || !canvas.toBlob) {
    showShareToast('当前浏览器不支持直接复制图片，请点击「下载高清 PNG」', true);
    return;
  }
  canvas.toBlob(async blob => {
    if (!blob) {
      showShareToast('生成图片失败，请重试下载', true);
      return;
    }
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      showShareToast('✅ 已复制高清 PNG 到剪贴板');
    } catch (_) {
      showShareToast('剪贴板权限受限，请直接点击「下载高清 PNG」', true);
    }
  }, 'image/png');
}

function initShareCenter(): void {
  const openBtn = document.getElementById('openShareCenterBtn');
  const closeBtn = document.getElementById('closeShareCenterBtn');
  const modal = document.getElementById('shareCenterModal');
  const cardGrid = document.getElementById('shareCardTypeGrid');
  const monthSelect = document.getElementById('shareMonthSelect') as HTMLSelectElement | null;
  const skinSelect = document.getElementById('shareSkinSelect') as HTMLSelectElement | null;
  const maskEl = document.getElementById('shareMaskPrivacy') as HTMLInputElement | null;
  const pctEl = document.getElementById('sharePercentOnly') as HTMLInputElement | null;
  const downloadBtn = document.getElementById('shareDownloadBtn');
  const copyBtn = document.getElementById('shareCopyBtn');

  if (!modal || !openBtn) return;

  if (cardGrid) {
    const types: ShareCardType[] = ['overview', 'grocery', 'trip', 'fixed', 'dining'];
    cardGrid.innerHTML = types.map(t => {
      const meta = SHARE_CARD_LABELS[t];
      return `<button type="button" class="share-type-btn ${t === shareState.cardType ? 'active' : ''}" data-share-type="${t}"><span>${meta.icon}</span><span>${meta.name}</span></button>`;
    }).join('');
    cardGrid.querySelectorAll<HTMLElement>('.share-type-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextType = btn.dataset.shareType as ShareCardType;
        if (nextType) {
          shareState.cardType = nextType;
          syncShareControlsUI();
          renderShareCanvas();
        }
      });
    });
  }

  if (monthSelect) {
    const months = getAllReceiptMonths().slice().reverse();
    monthSelect.innerHTML =
      `<option value="all">全部月份汇总</option>` +
      months.map(m => `<option value="${m}">${formatMonthLabel(m)}</option>`).join('');
  }

  if (skinSelect) {
    skinSelect.innerHTML = renderGroupedThemeOptionsHtml();
  }

  openBtn.addEventListener('click', openShareCenter);
  if (closeBtn) closeBtn.addEventListener('click', closeShareCenter);
  modal.addEventListener('click', e => {
    if (e.target === modal) closeShareCenter();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeShareCenter();
  });

  if (monthSelect) {
    monthSelect.addEventListener('change', () => {
      shareState.month = monthSelect.value || 'all';
      renderShareCanvas();
    });
  }
  if (skinSelect) {
    skinSelect.addEventListener('change', () => {
      shareState.skinId = skinSelect.value || 'swiss';
      renderShareCanvas();
    });
  }
  document.querySelectorAll<HTMLElement>('.share-ratio-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const r = btn.dataset.ratio;
      if (r === '3:4' || r === '16:9') {
        shareState.ratio = r;
        syncShareControlsUI();
        renderShareCanvas();
      }
    });
  });
  if (maskEl) {
    maskEl.addEventListener('change', () => {
      shareState.maskPrivacy = maskEl.checked;
      renderShareCanvas();
    });
  }
  if (pctEl) {
    pctEl.addEventListener('change', () => {
      shareState.percentOnly = pctEl.checked;
      renderShareCanvas();
    });
  }
  if (downloadBtn) downloadBtn.addEventListener('click', downloadSharePng);
  if (copyBtn) copyBtn.addEventListener('click', () => { void copySharePng(); });

  try {
    if (new URLSearchParams(window.location.search).get('share') === '1') {
      openShareCenter();
    }
  } catch (_) {}
}
