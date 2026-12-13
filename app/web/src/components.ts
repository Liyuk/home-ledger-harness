// Shared UI helpers, dynamic config selectors, and state across all dashboard tabs

const SCOPE_LABELS: Record<string, ScopeLabel> = {
  daily_grocery: { text: '日常超市', cls: 'b-blue' },
  daily_household: { text: '家居/日用', cls: 'b-purple' },
  daily_dining: { text: '日常外食', cls: 'b-amber' },
  road_trip: { text: '旅行出游', cls: 'b-green' },
  special_refund_or_zero: { text: '特殊单据', cls: 'b-red' },
  duplicate: { text: '重复联(已去重)', cls: 'b-gray' }
};

let includeRoadTrip: boolean = true;
let selectedOverviewYear: string = 'all';
let selectedOverviewMonth: string = 'all';
let ovMonthReceiptsCollapsed: boolean = false;
let selectedFixedPayer: string = 'all';
let selectedFixedHorizon: string = 'all';
const charts: Record<string, any> = {};

function round2(val: number | string): number {
  return Math.round((Number(val) + Number.EPSILON) * 100) / 100;
}

function fmt(n: number | string | null | undefined): string {
  const num = Number(n || 0);
  const sign = num < 0 ? '-' : '';
  return sign + '$' + Math.abs(num).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtWhole(n: number | string | null | undefined): string {
  const num = Number(n || 0);
  const sign = num < 0 ? '-' : '';
  return sign + '$' + Math.round(Math.abs(num)).toLocaleString('en-US');
}

function formatMonthLabel(monthStr: string): string {
  if (!monthStr || monthStr === 'all') {
    const months = getAllReceiptMonths();
    if (months.length > 1) {
      return `全部月份 (${months[0].replace('-', '.')}–${months[months.length - 1].slice(5)})`;
    }
    return '全部月份';
  }
  const parts = monthStr.split('-');
  if (parts.length === 2) {
    return `${parts[0]}年${parseInt(parts[1], 10)}月`;
  }
  return monthStr;
}

function getAllReceiptMonths(): string[] {
  return Array.from(new Set(RAW_RECEIPTS.map(r => (r.date || '').slice(0, 7)).filter(Boolean))).sort();
}

function getAllReceiptYears(): string[] {
  return Array.from(new Set(getAllReceiptMonths().map(m => m.slice(0, 4)).filter(Boolean))).sort();
}

function getFilteredReceiptMonths(year: string = selectedOverviewYear): string[] {
  const all = getAllReceiptMonths();
  if (!year || year === 'all') return all;
  return all.filter(m => m.startsWith(year + '-'));
}

function getConfiguredPayers(): PayerConfig[] {
  if (typeof HOUSEHOLD_CONFIG !== 'undefined' && Array.isArray(HOUSEHOLD_CONFIG.payers) && HOUSEHOLD_CONFIG.payers.length) {
    return HOUSEHOLD_CONFIG.payers
      .map((p, idx) => {
        if (typeof p === 'string') {
          const id = p.trim();
          return {
            id,
            label: id,
            icon: idx === 0 ? '👨' : idx === 1 ? '👩' : '👥',
            badge_class: idx === 0 ? 'b-purple' : idx === 1 ? 'b-green' : 'b-blue',
            role_note: ''
          };
        }
        return p;
      })
      .filter(p => Boolean(p && p.id));
  }
  const ids = Array.from(new Set(((BASE_COSTS && BASE_COSTS.items) || []).map(it => it.payer).filter(Boolean)));
  return ids.map((id, idx) => ({
    id,
    label: id,
    icon: idx === 0 ? '👤' : '👥',
    badge_class: idx === 0 ? 'b-purple' : 'b-green',
    role_note: ''
  }));
}

function getPayerMeta(payerId: string): PayerConfig {
  const found = getConfiguredPayers().find(p => p.id === payerId);
  return found || { id: payerId, label: payerId || 'Household', icon: '👤', badge_class: 'b-gray', role_note: '' };
}

function renderBadge(text: string, cls: string = 'b-gray'): string {
  return `<span class="badge ${cls}">${text}</span>`;
}

function renderKpiGrid(containerId: string, cards: KpiCardSpec[]): void {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = cards.map(c => `
    <div class="kpi-card" style="--accent: ${c.accent || 'var(--primary)'};">
      <div class="kpi-label">${c.label}</div>
      <div class="kpi-value">${c.valueHtml}</div>
      <div class="kpi-sub">${c.subHtml}</div>
    </div>
  `).join('');
}

function renderMonthPicker(
  containerId: string,
  options: MonthOption[],
  activeMonth: string,
  onSelect: (month: string) => void
): void {
  const container = document.getElementById(containerId);
  if (!container) return;
  const labelHtml = '<span style="font-size:13.5px; font-weight:700; color:var(--text); margin-right:4px;">📅 查看月份：</span>';
  container.innerHTML = labelHtml + options.map(opt => `
    <button class="pill-btn ${opt.value === activeMonth ? 'active' : ''}" data-month="${opt.value}">${opt.label}</button>
  `).join('');
  container.querySelectorAll<HTMLElement>('.pill-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('.pill-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      onSelect(btn.dataset.month || 'all');
    });
  });
}

function destroyChart(key: string): void {
  if (charts[key]) {
    charts[key].destroy();
    delete charts[key];
  }
}

function getReceiptDurableItems(r: Receipt): DurableItemEntry[] {
  const threshold = (typeof HOUSEHOLD_CONFIG !== 'undefined' && HOUSEHOLD_CONFIG.durable_big_item_threshold_usd) || 95;
  if (!r || r.status !== 'active') return [];
  const items = r.items || [];
  const durables = items.filter(it => Number(it.line_total || 0) >= threshold && it.category === '日用家居个护');
  if (!durables.length) return [];
  if (items.length === 1) {
    return [{ item: durables[0], amount: round2(Number(r.total || 0)) }];
  }
  const rTax = Number(r.tax || 0);
  const rSub = Number(r.subtotal || 0);
  const taxableSum = round2(
    items
      .filter(it => it.category === '日用家居个护' && Number(it.line_total || 0) > 0)
      .reduce((s, it) => s + Number(it.line_total || 0), 0)
  );
  const taxBase = (rTax > 0 && taxableSum > 0 && (rTax / taxableSum) <= 0.15) ? taxableSum : rSub;
  return durables.map(it => {
    const lt = Number(it.line_total || 0);
    const allocTax = (rTax > 0 && taxBase > 0) ? round2(rTax * (lt / taxBase)) : 0;
    return { item: it, amount: round2(lt + allocTax) };
  });
}

function getReceiptDurableAmount(r: Receipt): number {
  return round2(getReceiptDurableItems(r).reduce((s, d) => s + d.amount, 0));
}

function getActiveBaseCostsForMonth(monthStr: string, baseCostsObj?: BaseCostsData): BaseCostItem[] {
  const bc = baseCostsObj || BASE_COSTS;
  const items = bc.items || [];
  return items
    .filter(item => {
      const effFrom = item.effective_from || '0000-00';
      const effTo = item.effective_to || null;
      return effFrom <= monthStr && (!effTo || monthStr <= effTo);
    })
    .map(item => {
      const overrides = item.monthly_actuals_override;
      if (overrides && typeof overrides === 'object' && Object.prototype.hasOwnProperty.call(overrides, monthStr)) {
        return { ...item, monthly_amount: Number(overrides[monthStr]) };
      }
      return item;
    });
}

function getBaseItemHorizon(item: BaseCostItem): BaseCostHorizon {
  const h = item && item.horizon;
  if (h === 'mid_term' || h === 'long_term' || h === 'mid_long_term') return 'mid_long_term';
  if (h === 'monthly' || h === 'variable_tbd') return h;
  const c = item && item.billing_cadence;
  if (c === 'semi_annual' || c === 'annual') return 'mid_long_term';
  if (c === 'variable_tbd') return 'variable_tbd';
  return 'monthly';
}

function getBaseItemAnnual(item: BaseCostItem): number | null {
  if (!item || item.monthly_amount === null || item.monthly_amount === undefined) return null;
  const amt = Number(item.monthly_amount);
  const c = item.billing_cadence;
  if (c === 'annual' && item.billed_amount !== null && item.billed_amount !== undefined) {
    return Number(item.billed_amount);
  }
  if (c === 'semi_annual' && item.billed_amount !== null && item.billed_amount !== undefined) {
    return Number(item.billed_amount) * 2;
  }
  return amt * 12;
}

function summarizeBaseCosts(items: BaseCostItem[]): BaseCostSummary {
  let coreMonthly = 0;
  let coreAnnual = 0;
  let aiMonthly = 0;
  let aiAnnual = 0;
  let monthlyCashOutflow = 0;
  let monthlyCashOutflowAnnual = 0;
  let midLongTermAmortized = 0;
  let midLongTermAnnual = 0;

  const byPayer: Record<string, number> = {};
  const byPayerAnnual: Record<string, number> = {};
  const monthlyCashOutflowByPayer: Record<string, number> = {};
  const midLongTermByPayer: Record<string, number> = {};

  getConfiguredPayers().forEach(p => {
    byPayer[p.id] = 0;
    byPayerAnnual[p.id] = 0;
    monthlyCashOutflowByPayer[p.id] = 0;
    midLongTermByPayer[p.id] = 0;
  });

  items.forEach(item => {
    if (item.monthly_amount === null || item.monthly_amount === undefined) return;
    const amt = Number(item.monthly_amount);
    const ann = getBaseItemAnnual(item) ?? (amt * 12);
    const payer = item.payer || 'Household';
    const horizon = getBaseItemHorizon(item);

    if (item.category === 'ai_subscription') {
      aiMonthly += amt;
      aiAnnual += ann;
    } else {
      coreMonthly += amt;
      coreAnnual += ann;
    }

    if (horizon === 'mid_long_term') {
      midLongTermAmortized += amt;
      midLongTermAnnual += ann;
      midLongTermByPayer[payer] = (midLongTermByPayer[payer] || 0) + amt;
    } else if (horizon === 'monthly') {
      monthlyCashOutflow += amt;
      monthlyCashOutflowAnnual += ann;
      monthlyCashOutflowByPayer[payer] = (monthlyCashOutflowByPayer[payer] || 0) + amt;
    }

    byPayer[payer] = (byPayer[payer] || 0) + amt;
    byPayerAnnual[payer] = (byPayerAnnual[payer] || 0) + ann;
  });

  const totalBaseAmortized = round2(monthlyCashOutflow + midLongTermAmortized);
  const totalBaseAmortizedAnnual = round2(monthlyCashOutflowAnnual + midLongTermAnnual);
  Object.keys(byPayer).forEach(k => {
    byPayer[k] = round2(byPayer[k]);
    byPayerAnnual[k] = round2(byPayerAnnual[k]);
  });
  Object.keys(monthlyCashOutflowByPayer).forEach(k => {
    monthlyCashOutflowByPayer[k] = round2(monthlyCashOutflowByPayer[k]);
  });
  Object.keys(midLongTermByPayer).forEach(k => {
    midLongTermByPayer[k] = round2(midLongTermByPayer[k]);
  });

  return {
    coreMonthly: round2(coreMonthly),
    coreAnnual: round2(coreAnnual),
    aiMonthly: round2(aiMonthly),
    aiAnnual: round2(aiAnnual),
    monthlyCashOutflow: round2(monthlyCashOutflow),
    monthlyCashOutflowAnnual: round2(monthlyCashOutflowAnnual),
    monthlyCashOutflowByPayer,
    midLongTermAmortized: round2(midLongTermAmortized),
    midLongTermAnnual: round2(midLongTermAnnual),
    midLongTermByPayer,
    totalBaseAmortized,
    totalBaseAmortizedAnnual,
    totalMonthly: totalBaseAmortized,
    totalAnnual: totalBaseAmortizedAnnual,
    byPayer,
    byPayerAnnual
  };
}

const DAILY_SUBTABS: readonly string[] = ['grocery', 'radar', 'restock', 'optimizer', 'explorer'];

function resizeVisibleCharts(): void {
  Object.values(charts).forEach(ch => {
    try {
      if (ch && typeof ch.resize === 'function') ch.resize();
    } catch (_) {}
  });
}

function activateDailySubTab(subTabName: string): void {
  const safeName = DAILY_SUBTABS.includes(subTabName) ? subTabName : 'grocery';
  const targetBtn = document.querySelector(`.subtab-btn[data-subtab="${safeName}"]`);
  const targetPanel = document.getElementById('tab-' + safeName);
  if (!targetBtn || !targetPanel) return;
  document.querySelectorAll('.subtab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.subtab-panel').forEach(p => p.classList.remove('active'));
  targetBtn.classList.add('active');
  targetPanel.classList.add('active');
  try {
    sessionStorage.setItem('activeDailySubTab', safeName);
  } catch (_) {}
  setTimeout(resizeVisibleCharts, 20);
}

function activateTab(tabName: string): void {
  let topTab = tabName;
  let subTab: string | null = null;
  if (DAILY_SUBTABS.includes(tabName)) {
    topTab = 'daily';
    subTab = tabName;
  }
  const targetBtn = document.querySelector(`.tab-btn[data-tab="${topTab}"]`);
  const targetPanel = document.getElementById('tab-' + topTab);
  if (!targetBtn || !targetPanel) return;
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  targetBtn.classList.add('active');
  targetPanel.classList.add('active');
  if (subTab) {
    activateDailySubTab(subTab);
  } else {
    setTimeout(resizeVisibleCharts, 20);
  }
}

function initTabNavigation(): void {
  document.querySelectorAll<HTMLElement>('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tabName = btn.dataset.tab;
      if (!tabName) return;
      activateTab(tabName);
      try {
        sessionStorage.setItem('activeTab', tabName);
      } catch (_) {}
    });
  });

  document.querySelectorAll<HTMLElement>('.subtab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const subTabName = btn.dataset.subtab;
      if (!subTabName) return;
      activateDailySubTab(subTabName);
    });
  });

  try {
    const queryTab = new URLSearchParams(window.location.search).get('tab');
    if (queryTab) {
      activateTab(queryTab);
      return;
    }
    const savedSubTab = sessionStorage.getItem('activeDailySubTab');
    if (savedSubTab && DAILY_SUBTABS.includes(savedSubTab)) {
      activateDailySubTab(savedSubTab);
    }
    const savedTab = sessionStorage.getItem('activeTab');
    if (savedTab) activateTab(savedTab);
  } catch (_) {}
}

function initHttpHotReload(): void {
  const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || /^192\.168\.|^10\.|^172\./.test(window.location.hostname);
  const isHttp = window.location.protocol === 'http:' || window.location.protocol === 'https:';
  if (!isHttp || !isLocal) return;

  const pill = document.getElementById('hotReloadPill');
  if (pill) pill.style.display = 'inline-flex';

  let baselineSig: string | null = null;

  async function checkForUpdate(): Promise<void> {
    try {
      const res = await fetch(window.location.pathname, { method: 'HEAD', cache: 'no-store' });
      if (!res.ok) return;
      const lastMod = res.headers.get('Last-Modified') || '';
      const contentLen = res.headers.get('Content-Length') || '';
      const etag = res.headers.get('ETag') || '';
      const sig = `${lastMod}|${contentLen}|${etag}`;
      if (!sig.replace(/\|/g, '')) return;
      if (baselineSig === null) {
        baselineSig = sig;
      } else if (sig !== baselineSig) {
        window.location.reload();
      }
    } catch (_) {}
  }

  checkForUpdate();
  setInterval(checkForUpdate, 2500);
}

// Mobile Table Enhancer: turns wide record tables into clean key-value cards on narrow screens,
// and marks matrix/reconciliation tables for sticky-first-column horizontal scrolling.
const MOBILE_HIDE_LABELS = new Set(['小票原文', '#']);

function enhanceMobileTables(): void {
  const mainEl = document.querySelector('main');
  if (!mainEl) return;

  mainEl.querySelectorAll<HTMLTableElement>('table').forEach(table => {
    if (table.closest('.rcp-detail')) {
      table.classList.add('mobile-sub-table');
      return;
    }

    if (
      table.classList.contains('reconcile-table') ||
      Boolean(table.closest('#storeCatMatrix')) ||
      Boolean(table.closest('#monthlyActualsCard'))
    ) {
      table.classList.add('mobile-matrix-table');
      return;
    }

    const headerCells = Array.from(table.querySelectorAll<HTMLTableCellElement>('thead th'));
    if (headerCells.length < 4) return;

    const labels = headerCells.map(th => (th.textContent || '').replace(/\s+/g, ' ').trim());
    table.classList.add('mobile-card-table');

    table.querySelectorAll<HTMLTableRowElement>('tbody > tr').forEach(tr => {
      if (tr.classList.contains('rcp-detail')) return;
      const cells = Array.from(tr.children).filter(
        el => el.tagName === 'TD' || el.tagName === 'TH'
      ) as HTMLTableCellElement[];
      if (cells.length === 1 && cells[0].colSpan > 1) return;

      cells.forEach((cell, idx) => {
        const label = labels[idx] || '';
        if (label && cell.dataset.label !== label) {
          cell.dataset.label = label;
        }
        if (MOBILE_HIDE_LABELS.has(label)) {
          cell.classList.add('mobile-hide-col');
        }
      });
    });
  });
}

function initMobileTableEnhancer(): void {
  enhanceMobileTables();
  const mainEl = document.querySelector('main');
  if (!mainEl || typeof MutationObserver === 'undefined') return;

  let timer: number | null = null;
  const observer = new MutationObserver(() => {
    if (timer !== null) window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      timer = null;
      enhanceMobileTables();
    }, 60);
  });
  observer.observe(mainEl, { childList: true, subtree: true });
}
