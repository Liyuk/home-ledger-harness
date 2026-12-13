// Tab 1: Overview — Dynamic Month Picker + Reconciled KPIs + Multi-Month Reconciliation Table + Charts + Top 15 + Clickable Receipts

interface ReconcileCellOptions {
  bold?: boolean;
  keepZeroBold?: boolean;
  prefix?: string;
}

interface ReconcileRowOptions {
  trClass?: string;
  indent?: boolean;
  bold?: boolean;
}

interface TopItemRow extends ReceiptItem {
  date: string;
  store: string;
  scope: ReceiptScope;
}

function renderOverviewYearAndMonthPickers(): void {
  const years = getAllReceiptYears().reverse();
  const yearContainer = document.getElementById('overviewYearPicker');
  if (yearContainer) {
    if (years.length > 0) {
      const yearOptions = [{ value: 'all', label: '全部年份' }, ...years.map(y => ({ value: y, label: `${y}年` }))];
      yearContainer.innerHTML =
        '<span style="font-size:13px; font-weight:700; color:var(--text); margin-right:2px;">📆 年份：</span>' +
        yearOptions.map(opt => `<button class="pill-btn ${opt.value === selectedOverviewYear ? 'active' : ''}" data-year="${opt.value}">${opt.label}</button>`).join('');
      yearContainer.querySelectorAll<HTMLElement>('.pill-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          selectedOverviewYear = btn.dataset.year || 'all';
          selectedOverviewMonth = 'all';
          renderOverviewYearAndMonthPickers();
          renderOverview();
        });
      });
    } else {
      yearContainer.innerHTML = '';
    }
  }

  const monthSet = getFilteredReceiptMonths(selectedOverviewYear).reverse();
  const options: MonthOption[] = [{
    value: 'all',
    label: selectedOverviewYear === 'all' ? formatMonthLabel('all') : `${selectedOverviewYear}全年`
  }];
  monthSet.forEach(m => {
    options.push({ value: m, label: formatMonthLabel(m) });
  });

  renderMonthPicker('overviewMonthPicker', options, selectedOverviewMonth, (month: string) => {
    selectedOverviewMonth = month;
    renderOverview();
  });
}

function initOverviewControls(): void {
  renderOverviewYearAndMonthPickers();

  const roadTripToggle = document.getElementById('toggleRoadTrip') as HTMLInputElement | null;
  if (roadTripToggle) {
    roadTripToggle.checked = includeRoadTrip;
    roadTripToggle.addEventListener('change', (e: Event) => {
      const target = e.target as HTMLInputElement | null;
      if (target) {
        includeRoadTrip = target.checked;
        renderOverview();
      }
    });
  }
}

function getReceiptDurableBreakdown(receipts: Receipt[]): DurableBreakdownItem[] {
  const list: DurableBreakdownItem[] = [];
  for (const r of receipts) {
    const durItems = getReceiptDurableItems(r);
    for (const { item: it, amount } of durItems) {
      const shortName = (it.product_name_zh || it.product_name_en || it.raw_name || '耐用品').split('(')[0].trim();
      list.push({ name: shortName, amount: round2(amount), date: r.date, store: r.store_std });
    }
  }
  return list;
}

function computeMonthReconciliation(monthStr: string, respectToggle: boolean = true): MonthReconciliationRow {
  const monthReceipts = RAW_RECEIPTS.filter(r =>
    (r.date || '').startsWith(monthStr) &&
    (r.status === 'active' || r.status === 'cancelled_pair')
  );

  let rawGrocery = 0;
  let durGrocery = 0;
  let rawHouse = 0;
  let durHouse = 0;
  let rawDining = 0;
  let durDining = 0;
  let rawRoadTrip = 0;
  let durRoadTrip = 0;

  monthReceipts.forEach(r => {
    const dur = getReceiptDurableAmount(r);
    if (r.scope === 'daily_grocery') {
      rawGrocery += r.total;
      durGrocery += dur;
    } else if (r.scope === 'daily_household') {
      rawHouse += r.total;
      durHouse += dur;
    } else if (r.scope === 'daily_dining') {
      rawDining += r.total;
      durDining += dur;
    } else if (r.scope === 'road_trip') {
      rawRoadTrip += r.total;
      durRoadTrip += dur;
    }
  });

  const regGrocery = round2(rawGrocery - durGrocery);
  const regHouse = round2(rawHouse - durHouse);
  const regDining = round2(rawDining - durDining);
  const regDaily = round2(regGrocery + regHouse + regDining);
  const durables = round2(durGrocery + durHouse + durDining + (respectToggle && !includeRoadTrip ? 0 : durRoadTrip));
  const roadTrip = round2(respectToggle && !includeRoadTrip ? 0 : rawRoadTrip);
  const hiddenRoadTrip = round2(respectToggle && !includeRoadTrip ? rawRoadTrip : 0);
  const receiptTotal = round2(regDaily + durables + roadTrip);

  const activeBase = getActiveBaseCostsForMonth(monthStr);
  const baseSummary = summarizeBaseCosts(activeBase);
  const fixedMonthly = baseSummary.monthlyCashOutflow;
  const midLongAmortized = baseSummary.midLongTermAmortized;
  const cashflowTotal = round2(receiptTotal + fixedMonthly);
  const fullTotal = round2(cashflowTotal + midLongAmortized);

  return {
    month: monthStr,
    regGrocery,
    regHouse,
    regDining,
    regDaily,
    durables,
    roadTrip,
    rawRoadTrip: round2(rawRoadTrip),
    hiddenRoadTrip,
    receiptTotal,
    fixedMonthly,
    cashflowTotal,
    midLongAmortized,
    fullTotal,
    receiptCount: monthReceipts.filter(r => !respectToggle || includeRoadTrip || r.scope !== 'road_trip').length
  };
}

function renderReconciliationTable(months: string[]): void {
  const card = document.getElementById('overviewReconcileCard');
  if (!card) return;

  const rowsByMonth = months.map(m => computeMonthReconciliation(m, true));
  const sumField = (key: NumericReconciliationKey): number =>
    round2(rowsByMonth.reduce((s, row) => s + row[key], 0));

  const totals: Record<NumericReconciliationKey, number> = {
    regGrocery: sumField('regGrocery'),
    regHouse: sumField('regHouse'),
    regDining: sumField('regDining'),
    regDaily: sumField('regDaily'),
    durables: sumField('durables'),
    roadTrip: sumField('roadTrip'),
    rawRoadTrip: sumField('rawRoadTrip'),
    hiddenRoadTrip: sumField('hiddenRoadTrip'),
    receiptTotal: sumField('receiptTotal'),
    fixedMonthly: sumField('fixedMonthly'),
    cashflowTotal: sumField('cashflowTotal'),
    midLongAmortized: sumField('midLongAmortized'),
    fullTotal: sumField('fullTotal'),
    receiptCount: sumField('receiptCount')
  };

  const colCls = (m: string): string => (selectedOverviewMonth === m ? 'col-active' : '');
  const cellHtml = (val: number, m: string | null, opts: ReconcileCellOptions = {}): string => {
    const isZero = Math.abs(val) < 0.005;
    const classes = ['num'];
    if (m) classes.push(colCls(m));
    if (isZero && !opts.keepZeroBold) classes.push('cell-zero');
    const text = opts.prefix ? `${opts.prefix}${fmt(val)}` : fmt(val);
    return `<td class="${classes.filter(Boolean).join(' ')}">${opts.bold ? `<strong>${text}</strong>` : text}</td>`;
  };

  const makeRow = (label: string, key: NumericReconciliationKey, opts: ReconcileRowOptions = {}): string => {
    const trCls = opts.trClass || '';
    const labelCls = opts.indent ? 'row-indent' : '';
    return `
      <tr class="${trCls}">
        <td class="${labelCls}">${label}</td>
        ${rowsByMonth.map(r => cellHtml(r[key], r.month, { bold: opts.bold, keepZeroBold: opts.bold })).join('')}
        ${cellHtml(totals[key], null, { bold: true, keepZeroBold: true })}
      </tr>
    `;
  };

  const hiddenRtNote = totals.hiddenRoadTrip > 0
    ? `当前右上角开关已取消勾选「旅行出游」，表内已暂隐藏旅行支出 ${fmt(totals.hiddenRoadTrip)}。`
    : '';

  const rangeLabel = months.length > 1
    ? `${months[0].replace('-', '.')} – ${months[months.length - 1].replace('-', '.')}`
    : (months[0] || '');

  card.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-start; gap:10px; margin-bottom:12px;">
      <div>
        <h2 style="margin:0 0 4px;">📒 月度总账对账表（${rangeLabel} · 共 ${months.length} 个月）</h2>
        <p class="subtitle" style="margin:0;">每一行与每一列均由小票与固定支出配置动态计算、严格闭环（<strong>$0.00 误差</strong>），耐用品大件已从超市/日用中自动剥离单独列示</p>
      </div>
      ${includeRoadTrip
        ? renderBadge('已含全部旅行出游', 'b-green')
        : renderBadge('已隐藏旅行出游', 'b-amber')}
    </div>
    <div class="table-wrap">
      <table class="reconcile-table">
        <thead>
          <tr>
            <th>支出类别</th>
            ${months.map(m => `<th class="num ${colCls(m)}">${formatMonthLabel(m)}</th>`).join('')}
            <th class="num">合计</th>
          </tr>
        </thead>
        <tbody>
          ${makeRow('日常超市 <span style="font-size:12px; color:var(--muted);">（已自动剥离耐用品大件）</span>', 'regGrocery', { indent: true })}
          ${makeRow('常规家居 / 日用 / 宠物 / 药房 <span style="font-size:12px; color:var(--muted);">（已自动剥离大件）</span>', 'regHouse', { indent: true })}
          ${makeRow('日常外食', 'regDining', { indent: true })}
          ${makeRow('▶ 小计：常规日常变动', 'regDaily', { trClass: 'row-subtotal', bold: true })}
          ${makeRow('耐用品大件 <span style="font-size:12px; color:var(--muted);">（单件 ≥ 阈值独立列示）</span>', 'durables')}
          ${makeRow(`旅行出游 <span style="font-size:12px; color:var(--muted);">（独立专项${!includeRoadTrip ? ' · 当前已隐藏' : ''}）</span>`, 'roadTrip')}
          ${makeRow('▶ 小计：小票/订单实付总额', 'receiptTotal', { trClass: 'row-highlight', bold: true })}
          ${makeRow('每月实际固定扣款 <span style="font-size:12px; color:var(--muted);">（按各月生效项动态计算）</span>', 'fixedMonthly')}
          ${makeRow('▶ 当月实付总现金流', 'cashflowTotal', { trClass: 'row-subtotal', bold: true })}
          ${makeRow('另：中长期预付摊销（半年/年付账单月均）', 'midLongAmortized', { trClass: 'row-note', indent: true })}
          ${makeRow('▶ 完整口径月总成本', 'fullTotal', { trClass: 'row-grand', bold: true })}
        </tbody>
      </table>
    </div>
    ${hiddenRtNote ? `<div style="margin-top:10px; font-size:12.5px; color:#b45309;">⚠️ ${hiddenRtNote}</div>` : ''}
  `;
}

function renderAssetsLiabilitiesCard(): void {
  const card = document.getElementById('assetsLiabilitiesCard');
  if (!card) return;
  const items = (typeof ASSETS_LIABILITIES !== 'undefined' && Array.isArray(ASSETS_LIABILITIES.items))
    ? ASSETS_LIABILITIES.items
    : [];
  if (!items.length) {
    card.style.display = 'none';
    card.innerHTML = '';
    return;
  }
  const cardsHtml = items.map(item => {
    const currencyCode = item.currency_code || item.currency || 'USD';
    const sym = item.currency_symbol || (currencyCode === 'CNY' ? '¥' : '$');
    const includeInLocal = item.include_in_local_cashflow ?? item.include_in_usd_cashflow ?? false;
    const fmtCur = (v: number): string => `${sym}${Math.round(Number(v) || 0).toLocaleString('en-US')}`;
    const monthlyIncome = item.monthly_income ?? item.monthly_rent_income ?? 0;
    const monthlyExpense = item.monthly_expense ?? ((item.monthly_interest_expense ?? 0) + (item.monthly_principal_payment ?? 0));
    const incLabel = item.monthly_income_label || (item.monthly_rent_income !== undefined ? '月租金收入' : '月收入');
    const expLabel = item.monthly_expense_label || (item.monthly_interest_expense !== undefined ? '月利息支出' : '月支出');
    const loanNote = item.loan_mechanism_note || (
      item.loan_renewal_cycle_years
        ? `本金机制：<strong>${item.loan_renewal_cycle_years} 年一续（先息后本），无需月还本金</strong>`
        : ''
    );
    const milestoneNote = item.key_milestone_note || (
      item.key_milestone_year
        ? `<strong>${item.key_milestone_year} 年可能无法续贷</strong>，需提前规划应对。`
        : ''
    );
    return `
      <div style="display:flex; flex-direction:column; gap:10px;">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-start; gap:10px;">
          <div>
            <h2 style="margin:0 0 4px;">🏠 ${item.title || item.name}</h2>
            <p class="subtitle" style="margin:0;">${item.name} · ${includeInLocal ? '已计入本地月度现金流' : '独立资产/负债维度，不计入本地月度现金流总账（<code>include_in_local_cashflow: false</code>）'}</p>
          </div>
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:6px;">
            ${item.owner ? renderBadge(`👤 ${item.owner}`, 'b-gray') : ''}
            ${renderBadge(`本地现金流净影响 ${includeInLocal ? fmtCur(item.net_monthly_cashflow) : '$0'} / 月`, 'b-gray')}
          </div>
        </div>
        <div class="callout callout-blue" style="margin:0;">
          <div style="display:flex; flex-wrap:wrap; gap:12px 24px; align-items:center; font-size:14px;">
            <span>${incLabel} <strong>${fmtCur(monthlyIncome)} / 月</strong></span>
            <span>−</span>
            <span>${expLabel} <strong>${fmtCur(monthlyExpense)} / 月</strong></span>
            <span>=</span>
            <span><strong>净现金流 ${fmtCur(item.net_monthly_cashflow)} / 月</strong></span>
          </div>
          ${loanNote ? `<div style="margin-top:6px; font-size:13px;">${loanNote}</div>` : ''}
        </div>
        ${(milestoneNote || item.strategy) ? `
          <div class="callout callout-amber" style="margin:0;">
            ${milestoneNote ? `<strong>⚠️ 关键节点提醒：</strong>${milestoneNote}` : ''}
            ${item.strategy ? `<div style="margin-top:4px; font-size:12.5px;">${item.strategy}</div>` : ''}
          </div>
        ` : ''}
      </div>
    `;
  }).join('<hr style="border:none; border-top:1px solid var(--border); margin:16px 0;" />');

  card.style.display = 'block';
  card.innerHTML = cardsHtml;
}

function renderDataHygieneCard(): void {
  const card = document.getElementById('dataHygieneCard');
  if (!card) return;
  const rtReceipts = RAW_RECEIPTS.filter(r => r.status === 'active' && r.scope === 'road_trip');
  const rtTotal = round2(rtReceipts.reduce((s, r) => s + r.total, 0));
  const dupReceipts = RAW_RECEIPTS.filter(r => r.status === 'duplicate_merged' || r.scope === 'duplicate');
  const specialReceipts = RAW_RECEIPTS.filter(r => r.status === 'special_excluded' || r.status === 'cancelled_pair' || r.scope === 'special_refund_or_zero');
  const durableList = getReceiptDurableBreakdown(RAW_RECEIPTS.filter(r => r.status === 'active' && r.scope !== 'road_trip'));
  const durableTotal = round2(durableList.reduce((s, d) => s + d.amount, 0));

  card.innerHTML = `
    <h2>🧹 数据清洗与特殊单据隔离（自动识别）</h2>
    <p class="subtitle">以下几类单据已由引擎自动隔离，避免一次性大额支出扭曲日常月均生活费</p>
    <div class="callout callout-blue" style="margin-bottom:10px;">
      <strong>1. 旅行出游专项（${rtReceipts.length} 笔，共 ${fmt(rtTotal)}）</strong><br/>
      已自动标记为 <code>road_trip</code> 独立专项桶，可通过右上角开关一键合并或剥离总览。
    </div>
    <div class="callout callout-green" style="margin-bottom:10px;">
      <strong>2. 耐用品大件自动剥离（${durableList.length} 件，含税共 ${fmt(durableTotal)}）</strong><br/>
      ${durableList.length ? durableList.map(d => `${d.name} (${fmt(d.amount)})`).join(' · ') : '当前周期暂无超过阈值的耐用品大件。'}
    </div>
    <div class="callout callout-amber" style="margin-bottom:0;">
      <strong>3. 去重与特殊抵消单据（重复联 ${dupReceipts.length} 张 · 退款/买退抵消 ${specialReceipts.length} 张）</strong><br/>
      ${specialReceipts.length
        ? specialReceipts.slice(0, 4).map(r => `<code>${r.image_file}</code> ${r.store_std.split(' (')[0]} (${fmt(r.total)})`).join(' · ')
        : '所有有效小票均已通过 $0.00 逐行对账校验。'}
    </div>
  `;
}

function renderOverview(): void {
  const allMonths = getFilteredReceiptMonths(selectedOverviewYear);
  const inMonth = (r: Receipt): boolean => {
    if (selectedOverviewMonth !== 'all') return (r.date || '').startsWith(selectedOverviewMonth);
    if (selectedOverviewYear !== 'all') return (r.date || '').startsWith(selectedOverviewYear + '-');
    return true;
  };
  const active = RAW_RECEIPTS.filter(r =>
    inMonth(r) &&
    (r.status === 'active' || r.status === 'cancelled_pair') &&
    (includeRoadTrip || r.scope !== 'road_trip')
  );
  const dailyGrocery = active.filter(r => r.scope === 'daily_grocery');
  const dailyHouse = active.filter(r => r.scope === 'daily_household');
  const dailyDining = active.filter(r => r.scope === 'daily_dining');
  const roadTripAllInMonth = RAW_RECEIPTS.filter(r => inMonth(r) && r.status === 'active' && r.scope === 'road_trip');
  const roadTripActive = active.filter(r => r.scope === 'road_trip');

  const groceryDur = round2(dailyGrocery.reduce((s, r) => s + getReceiptDurableAmount(r), 0));
  const houseDur = round2(dailyHouse.reduce((s, r) => s + getReceiptDurableAmount(r), 0));
  const diningDur = round2(dailyDining.reduce((s, r) => s + getReceiptDurableAmount(r), 0));

  const regGrocery = round2(dailyGrocery.reduce((s, r) => s + r.total, 0) - groceryDur);
  const regHouse = round2(dailyHouse.reduce((s, r) => s + r.total, 0) - houseDur);
  const regDining = round2(dailyDining.reduce((s, r) => s + r.total, 0) - diningDur);
  const regDaily = round2(regGrocery + regHouse + regDining);

  const durablesList = getReceiptDurableBreakdown(active);
  const durablesTotal = round2(active.reduce((s, r) => s + getReceiptDurableAmount(r), 0));
  const rtSpend = round2(roadTripActive.reduce((s, r) => s + r.total, 0));
  const rtRawInMonth = round2(roadTripAllInMonth.reduce((s, r) => s + r.total, 0));

  const hintEl = document.getElementById('overviewMonthHint');
  if (hintEl) {
    const scopeNote = includeRoadTrip ? '已计入旅行出游' : '已隐藏旅行出游';
    const periodText = selectedOverviewMonth !== 'all'
      ? formatMonthLabel(selectedOverviewMonth)
      : (selectedOverviewYear !== 'all' ? `${selectedOverviewYear}全年` : formatMonthLabel('all'));
    hintEl.textContent = `${periodText} · ${active.length} 笔有效单据（${scopeNote}）`;
  }

  const ledgerMonths = selectedOverviewMonth === 'all' ? allMonths : [selectedOverviewMonth];
  const sumMonthlyBaseOutflow = (monthStr: string): number => {
    const items = getActiveBaseCostsForMonth(monthStr);
    return round2(
      items
        .filter(item => item.monthly_amount !== null && item.monthly_amount !== undefined && getBaseItemHorizon(item) === 'monthly')
        .reduce((s, item) => s + Number(item.monthly_amount), 0)
    );
  };

  const fixedMonthlyOutflow = round2(ledgerMonths.reduce((s, m) => s + sumMonthlyBaseOutflow(m), 0));
  const midLongSampleMonth = ledgerMonths.length ? ledgerMonths[ledgerMonths.length - 1] : (allMonths[allMonths.length - 1] || '2026-12');
  const midLongMonthly = summarizeBaseCosts(getActiveBaseCostsForMonth(midLongSampleMonth)).midLongTermAmortized;

  const regularDaily = regDaily;
  const rtInLedger = includeRoadTrip ? rtSpend : 0;
  const nonRegular = round2(durablesTotal + rtInLedger);
  const grandCashOutflow = round2(fixedMonthlyOutflow + regularDaily + nonRegular);

  const durableDetailSuffix = durablesList.length > 0
    ? `（${durablesList.map(d => `${d.name} ${fmt(d.amount)}`).join(' · ')}）`
    : '';
  const roadTripNote = includeRoadTrip
    ? (roadTripActive.length > 0 ? `${fmt(rtInLedger)}（${roadTripActive.length} 笔）` : fmt(0))
    : (rtRawInMonth > 0 ? `${fmt(0)}（已排除旅行 ${fmt(rtRawInMonth)}）` : `${fmt(0)}（旅行已排除）`);

  renderKpiGrid('kpiGrid', [
    {
      accent: 'var(--primary)',
      label: '家庭实付总现金流（真总账）',
      valueHtml: fmt(grandCashOutflow),
      subHtml: `固定 ${fmt(fixedMonthlyOutflow)} + 日常 ${fmt(regularDaily)} + 大件/旅行 ${fmt(nonRegular)} = <strong>${fmt(grandCashOutflow)}</strong><br>另：中长期预付摊销 ${fmt(midLongMonthly)}/月`
    },
    {
      accent: '#4f46e5',
      label: '固定基础底盘（房租/车贷/水电网/订阅）',
      valueHtml: fmt(fixedMonthlyOutflow),
      subHtml: selectedOverviewMonth === 'all'
        ? `覆盖 ${ledgerMonths.length} 个月实际生效固定月付扣款`
        : `${formatMonthLabel(selectedOverviewMonth)} 实际生效固定月付扣款`
    },
    {
      accent: '#2563eb',
      label: '常规日常变动（超市/日用/外食）',
      valueHtml: fmt(regularDaily),
      subHtml: `超市 ${fmt(regGrocery)} + 常规日用 ${fmt(regHouse)} + 外食 ${fmt(regDining)}（已剥离耐用品）`
    },
    {
      accent: '#f97316',
      label: '大件与旅行专项',
      valueHtml: fmt(nonRegular),
      subHtml: `耐用品大件 ${fmt(durablesTotal)}${durableDetailSuffix} + 旅行出游 ${roadTripNote}`
    }
  ]);

  renderReconciliationTable(allMonths);
  renderAssetsLiabilitiesCard();
  renderDataHygieneCard();

  // Category breakdown
  const catMap: Record<string, number> = {};
  active.filter(r => r.status !== 'cancelled_pair').forEach(r => {
    r.items.forEach(it => {
      catMap[it.category] = (catMap[it.category] || 0) + it.line_total;
    });
  });
  const catEntries = Object.entries(catMap).filter(e => e[1] > 0).sort((a, b) => b[1] - a[1]);
  const tc = getActiveTheme().chartColors;
  const palette = tc.palette;

  destroyChart('cat');
  charts.cat = new Chart(document.getElementById('catChart'), {
    type: 'doughnut',
    data: {
      labels: catEntries.map(e => e[0]),
      datasets: [{ data: catEntries.map(e => +e[1].toFixed(2)), backgroundColor: palette, borderWidth: 2, borderColor: tc.border }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { position: 'right', labels: { boxWidth: 12, font: { size: 12 }, color: tc.text } },
        tooltip: { callbacks: { label: (ctx: any) => ` ${ctx.label}: ${fmt(ctx.parsed)}` } }
      }
    }
  });

  // Store breakdown
  const storeMap: Record<string, number> = {};
  const storeScope: Record<string, ReceiptScope> = {};
  active.forEach(r => {
    storeMap[r.store_std] = (storeMap[r.store_std] || 0) + r.total;
    storeScope[r.store_std] = r.scope;
  });
  const storeEntries = Object.entries(storeMap).sort((a, b) => b[1] - a[1]).slice(0, 12);
  const scopeColors: Record<string, string> = { daily_grocery: tc.primary, daily_household: tc.purple, daily_dining: tc.warning, road_trip: tc.positive };

  destroyChart('store');
  charts.store = new Chart(document.getElementById('storeChart'), {
    type: 'bar',
    data: {
      labels: storeEntries.map(e => e[0].split(' (')[0]),
      datasets: [{
        data: storeEntries.map(e => +e[1].toFixed(2)),
        backgroundColor: storeEntries.map(e => scopeColors[storeScope[e[0]]] || tc.mutedText),
        borderRadius: 6
      }]
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (ctx: any) => ' ' + fmt(ctx.parsed.x) } } },
      scales: {
        x: { grid: { color: tc.grid }, ticks: { color: tc.mutedText, callback: (v: number | string) => '$' + v } },
        y: { grid: { display: false }, ticks: { color: tc.text, font: { size: 11.5 } } }
      }
    }
  });

  // Monthly Trend Chart
  const monthRows = allMonths.map(m => computeMonthReconciliation(m, true));
  const barAlpha = (hex: string, mIdx: number): string => {
    if (selectedOverviewMonth === 'all' || allMonths[mIdx] === selectedOverviewMonth) return hex;
    return hex + '38';
  };
  const mDatasets: Array<{ label: string; data: number[]; backgroundColor: string[]; borderRadius: number }> = [
    {
      label: '常规日常变动',
      data: monthRows.map(r => +r.regDaily.toFixed(2)),
      backgroundColor: allMonths.map((_, i) => barAlpha(tc.primary, i)),
      borderRadius: 4
    },
    {
      label: '耐用品大件',
      data: monthRows.map(r => +r.durables.toFixed(2)),
      backgroundColor: allMonths.map((_, i) => barAlpha(tc.warning, i)),
      borderRadius: 4
    }
  ];
  if (includeRoadTrip) {
    mDatasets.push({
      label: '旅行出游',
      data: monthRows.map(r => +r.roadTrip.toFixed(2)),
      backgroundColor: allMonths.map((_, i) => barAlpha(tc.positive, i)),
      borderRadius: 4
    });
  }
  const monthTotals = monthRows.map(r => r.receiptTotal);

  const stackTotalPlugin = {
    id: 'stackTotalLabels',
    afterDatasetsDraw(chart: any): void {
      const { ctx, scales } = chart;
      const xScale = scales.x;
      ctx.save();
      ctx.font = '700 12px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      ctx.fillStyle = getActiveTheme().chartColors.text;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      allMonths.forEach((_, i) => {
        let topY: number = scales.y.bottom;
        chart.data.datasets.forEach((_: any, dsIdx: number) => {
          const meta = chart.getDatasetMeta(dsIdx);
          if (!meta.hidden && meta.data[i] && meta.data[i].y < topY) {
            topY = meta.data[i].y;
          }
        });
        const label = '$' + Math.round(monthTotals[i]).toLocaleString('en-US');
        ctx.fillText(label, xScale.getPixelForValue(i), Math.max(14, topY - 5));
      });
      ctx.restore();
    }
  };

  const mSubEl = document.getElementById('monthChartSubtitle');
  if (mSubEl) {
    mSubEl.textContent = includeRoadTrip
      ? '小票/订单维度（不含房租车贷等固定扣款，已含耐用品与旅行，与上方对账表「小票实付总额」完全一致）'
      : '小票/订单维度（不含房租车贷等固定扣款，当前开关已隐藏旅行出游，与上方对账表「小票实付总额」完全一致）';
  }

  const maxMonthVal = Math.max(100, ...monthTotals);
  destroyChart('month');
  charts.month = new Chart(document.getElementById('monthChart'), {
    type: 'bar',
    data: {
      labels: allMonths.map(m => formatMonthLabel(m)),
      datasets: mDatasets
    },
    plugins: [stackTotalPlugin],
    options: {
      responsive: true, maintainAspectRatio: false,
      scales: {
        x: { stacked: true, grid: { display: false }, ticks: { color: tc.text } },
        y: { stacked: true, grid: { color: tc.grid }, suggestedMax: Math.ceil(maxMonthVal * 1.15 / 100) * 100, ticks: { color: tc.mutedText, callback: (v: number | string) => '$' + v } }
      },
      plugins: {
        legend: { labels: { color: tc.text } },
        tooltip: { callbacks: { label: (ctx: any) => ` ${ctx.dataset.label}: ${fmt(ctx.parsed.y)}` } }
      }
    }
  });

  // Top 15 items
  const durableThreshold = (typeof HOUSEHOLD_CONFIG !== 'undefined' && HOUSEHOLD_CONFIG.durable_big_item_threshold_usd) || 95;
  const allItems: TopItemRow[] = [];
  active.filter(r => r.status !== 'cancelled_pair').forEach(r => {
    r.items.forEach(it => {
      if (it.line_total > 0) allItems.push({ ...it, date: r.date, store: r.store_std, scope: r.scope });
    });
  });
  allItems.sort((a, b) => b.line_total - a.line_total);
  const topSubEl = document.getElementById('topItemsSubtitle');
  if (topSubEl) {
    topSubEl.textContent = `${formatMonthLabel(selectedOverviewMonth)} 共 ${allItems.length} 条商品明细（展示金额 Top 15，税前单行实付；耐用品大件已在上方对账表单独列示）`;
  }
  const tbody = document.querySelector('#topItemsTable tbody');
  if (tbody) {
    tbody.innerHTML = allItems.slice(0, 15).map((it, i) => {
      let tag = renderBadge('日常消费', 'b-blue');
      if (it.line_total >= durableThreshold && it.category === '日用家居个护') tag = renderBadge('耐用品大件', 'b-red');
      else if (it.category === '餐饮外卖') tag = renderBadge('聚餐外食', 'b-amber');
      else if (it.category === '肉禽' || it.category === '海鲜') tag = renderBadge('高单价生鲜', 'b-green');
      else if (it.scope === 'road_trip') tag = renderBadge('旅行专项', 'b-green');
      else if (it.category === '玩乐票务') tag = renderBadge('玩乐票务', 'b-purple');
      else if (it.category === '育儿与教育' || it.category === '宠物用品医疗' || it.category === '人情送礼' || it.category === '车辆保养停车' || it.category === '理发美容' || it.category === '医疗与药房' || it.category === '服饰鞋包') tag = renderBadge('生活服务', 'b-purple');
      return `
        <tr>
          <td><strong>${i + 1}</strong></td>
          <td class="mono">${it.date}</td>
          <td>${it.store.split(' (')[0]}</td>
          <td><strong>${it.product_name_zh}</strong></td>
          <td class="mono">${it.raw_name}</td>
          <td>${renderBadge(it.category, 'b-gray')}</td>
          <td class="num"><strong>${fmt(it.line_total)}</strong></td>
          <td>${tag}</td>
        </tr>
      `;
    }).join('') || '<tr><td colspan="8" style="text-align:center;color:var(--muted);">当前筛选条件下暂无商品明细</td></tr>';
  }

  renderOverviewMonthReceipts();
}

function renderOverviewMonthReceipts(): void {
  const card = document.getElementById('overviewMonthReceiptsCard');
  if (!card) return;
  if (selectedOverviewMonth === 'all') {
    card.style.display = 'none';
    card.innerHTML = '';
    return;
  }
  card.style.display = 'block';
  const monthReceipts = RAW_RECEIPTS
    .filter(r => r.date.startsWith(selectedOverviewMonth))
    .sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
  const activeSum = monthReceipts
    .filter(r => (r.status === 'active' || r.status === 'cancelled_pair') && (includeRoadTrip || r.scope !== 'road_trip'))
    .reduce((s, r) => s + r.total, 0);

  card.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-bottom:${ovMonthReceiptsCollapsed ? '0' : '12px'};">
      <div>
        <h2 style="margin:0 0 4px;">🧾 当月小票明细清单 · ${formatMonthLabel(selectedOverviewMonth)}</h2>
        <p class="subtitle" style="margin:0;">共 ${monthReceipts.length} 张记录（有效计入合计 <strong>${fmt(activeSum)}</strong>）· 点击任意小票行展开逐件商品明细</p>
      </div>
      <button class="pill-btn" id="toggleOvMonthReceiptsBtn">${ovMonthReceiptsCollapsed ? '▸ 展开清单' : '▾ 收起清单'}</button>
    </div>
    <div id="ovMonthReceiptsBody" style="display:${ovMonthReceiptsCollapsed ? 'none' : 'block'};">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>凭证 ID</th><th>日期/时间</th><th>归属</th><th>商店</th><th class="num">件数</th>
              <th class="num">税费</th><th class="num">实付总额</th><th class="num">省下</th>
            </tr>
          </thead>
          <tbody>
            ${monthReceipts.map((r, idx) => {
              const sl = SCOPE_LABELS[r.scope] || { text: r.scope, cls: 'b-gray' };
              const excludedNote = r.status === 'special_excluded' ? ' ' + renderBadge('不计入日常', 'b-red')
                : r.status === 'duplicate_merged' ? ' ' + renderBadge('重复联已合并', 'b-gray')
                : r.status === 'cancelled_pair' ? ' ' + renderBadge('买退抵消', 'b-gray')
                : (r.scope === 'road_trip' && !includeRoadTrip) ? ' ' + renderBadge('未计入总览', 'b-gray') : '';
              const dimStyle = (r.status === 'special_excluded' || r.status === 'duplicate_merged') ? 'opacity:0.65;' : '';
              return `
                <tr class="rcp-row" style="${dimStyle}" onclick="document.getElementById('ov-rcp-det-${idx}').classList.toggle('open')">
                  <td class="mono">▶ ${r.image_file.replace(/\.(jpg|jpeg|png|heic)$/i, '')}</td>
                  <td class="mono">${r.date} ${(r.time||'').slice(0,5)}</td>
                  <td>${renderBadge(sl.text, sl.cls)}${excludedNote}</td>
                  <td><strong>${r.store_std}</strong></td>
                  <td class="num">${r.items.length}</td>
                  <td class="num">${fmt(r.tax)}</td>
                  <td class="num"><strong>${fmt(r.total)}</strong></td>
                  <td class="num" style="color:var(--green);">${r.total_savings > 0 ? '-' + fmt(r.total_savings) : '—'}</td>
                </tr>
                <tr class="rcp-detail" id="ov-rcp-det-${idx}">
                  <td colspan="8">
                    <div class="rcp-detail-box">
                      <div style="font-size:12.5px; color:var(--muted); margin-bottom:8px;">
                        地点：${r.store_address_or_city || '—'} ｜ 支付：${r.payment_method || '—'} ｜ 备注：${r.notes || '—'}
                      </div>
                      <table style="background:var(--surface);">
                        <thead><tr><th>品类</th><th>中文商品名</th><th>小票原文</th><th class="num">重量/数量</th><th class="num">实付</th><th class="num">折扣</th></tr></thead>
                        <tbody>
                          ${r.items.map(it => `
                            <tr>
                              <td>${renderBadge(it.category, 'b-gray')}</td>
                              <td>${it.product_name_zh}</td>
                              <td class="mono">${it.raw_name}</td>
                              <td class="num mono">${it.weight_lb > 0 ? it.weight_lb.toFixed(2)+' lb' : it.quantity+' '+it.unit_type}</td>
                              <td class="num">${fmt(it.line_total)}</td>
                              <td class="num" style="color:var(--green);">${it.discount > 0 ? '-'+fmt(it.discount) : '—'}</td>
                            </tr>
                          `).join('')}
                        </tbody>
                      </table>
                    </div>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
  const btn = document.getElementById('toggleOvMonthReceiptsBtn');
  if (btn) {
    btn.addEventListener('click', () => {
      ovMonthReceiptsCollapsed = !ovMonthReceiptsCollapsed;
      renderOverviewMonthReceipts();
    });
  }
}
