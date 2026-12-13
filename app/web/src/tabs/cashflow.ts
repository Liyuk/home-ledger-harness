// Tab 3: Base Cost Manager & Full Monthly Cashflow (100% Data-Driven)
// 3-Step Cost Ladder + What-If Simulator + Dynamic Payers + Multi-Month Actuals Table

const whatIfEnabled: Record<string, boolean> = {};

function initCashflowControls(): void {
  const items = (BASE_COSTS && BASE_COSTS.items) || [];
  items.forEach(it => {
    if (whatIfEnabled[it.id] === undefined) {
      whatIfEnabled[it.id] = true;
    }
  });

  document.querySelectorAll<HTMLElement>('#fixedHorizonFilterBar .pill-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#fixedHorizonFilterBar .pill-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedFixedHorizon = btn.dataset.horizon || 'all';
      renderFixedCostsTable();
    });
  });

  document.querySelectorAll<HTMLElement>('#fixedPayerFilterBar .pill-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#fixedPayerFilterBar .pill-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedFixedPayer = btn.dataset.payer || 'all';
      renderFixedCostsTable();
    });
  });
}

function getLatestBaseMonth(): string {
  if (BASE_COSTS && BASE_COSTS.summary && BASE_COSTS.summary.as_of_month) {
    return BASE_COSTS.summary.as_of_month;
  }
  const months = getAllReceiptMonths();
  return months.length ? months[months.length - 1] : '2026-12';
}

function formatHorizonBadge(it: BaseCostItem): string {
  const h = getBaseItemHorizon(it);
  if (h === 'mid_long_term') return renderBadge('📦 中长期预付', 'b-purple');
  if (h === 'variable_tbd') return renderBadge('⏳ 待定 TBD', 'b-amber');
  return renderBadge('📅 每月实付', 'b-blue');
}

function formatCadenceBadge(it: BaseCostItem): string {
  const c = it.billing_cadence;
  const eff = it.effective_from && it.effective_from > '2026-07' ? ` · 始于 ${it.effective_from}` : '';
  if (c === 'annual') return `${renderBadge('年付 Annual ($' + (it.billed_amount || 0).toLocaleString() + ')', 'b-purple')}<span class="mono">${eff}</span>`;
  if (c === 'semi_annual') return `${renderBadge('半年付 6mo ($' + (it.billed_amount || 0).toLocaleString() + ')', 'b-purple')}<span class="mono">${eff}</span>`;
  if (c === 'variable_tbd') return `${renderBadge('不定额 TBD', 'b-amber')}<span class="mono">${eff}</span>`;
  return `${renderBadge('按月 Monthly', 'b-gray')}<span class="mono">${eff}</span>`;
}

function formatReviewBadge(it: BaseCostItem): string {
  const r = it.renewal_or_review_date || '';
  if (!r || r === 'monthly') return renderBadge('🔄 每月自动扣款', 'b-gray');
  if (r === 'TBD') return renderBadge('⏳ 待周期稳定补全', 'b-gray');
  if (r === 'semi_annual') return renderBadge('📅 半年续保 (6-Month)', 'b-purple');
  if (r.includes('annual')) return renderBadge('📅 年付续费 (Annual)', 'b-purple');
  return renderBadge(`⏰ ${r} 复盘`, 'b-amber');
}

function renderCostLadder(allActiveItems: BaseCostItem[]): void {
  const container = document.getElementById('costLadderCard');
  if (!container) return;

  const varEst: Partial<VariableLivingEstimate> = BASE_COSTS.variable_living_monthly_estimate || {};
  const varMonthly = Number(varEst.total_variable_regular_monthly_usd || 0);
  const varAnnual = round2(varMonthly * 12);

  const dailyReceipts = RAW_RECEIPTS.filter(r => r.status === 'active' && r.scope !== 'road_trip');
  const durableItemsList: Array<{ label: string; amount: number }> = [];
  dailyReceipts.forEach(r => {
    getReceiptDurableItems(r).forEach(({ item: it, amount }) => {
      const label = (it.product_name_zh || it.product_name_en || it.raw_name || '耐用品').split('(')[0].trim();
      durableItemsList.push({ label, amount: round2(amount) });
    });
  });
  const durablesTotal = round2(durableItemsList.reduce((s, d) => s + d.amount, 0));
  const durablesDetailHtml = durableItemsList.length
    ? durableItemsList.map(d => `${d.label} <code>${fmt(d.amount)}</code>`).join(' + ')
    : '当前周期暂无耐用品大件';

  const isFlightReceipt = (r: Receipt): boolean => {
    const hay = `${r.store_std || ''} ${r.store_name || ''} ${r.notes || ''} ${(r.items || []).map(i => `${i.product_name_zh} ${i.product_name_en} ${i.raw_name}`).join(' ')}`.toLowerCase();
    return hay.includes('airline') || hay.includes('airways') || hay.includes('flight') || hay.includes('机票') || hay.includes('航空');
  };
  const rtReceipts = RAW_RECEIPTS.filter(r => r.status === 'active' && r.scope === 'road_trip');
  const rtFlightReceipts = rtReceipts.filter(r => isFlightReceipt(r));
  const rtHotelReceipts = rtReceipts.filter(r => !isFlightReceipt(r) && r.receipt_type === 'travel_rental' && (r.items || []).some(it => it.unit_type === 'night'));
  const rtRentalReceipts = rtReceipts.filter(r => !isFlightReceipt(r) && r.receipt_type === 'travel_rental' && !(r.items || []).some(it => it.unit_type === 'night'));
  const rtDiningReceipts = rtReceipts.filter(r => r.receipt_type === 'dining');
  const rtGasReceipts = rtReceipts.filter(r => r.receipt_type === 'gas');
  const rtParkReceipts = rtReceipts.filter(r => r.receipt_type === 'other' || r.receipt_type === 'entertainment' || (r.items || []).some(it => it.category === '玩乐票务'));

  const rtFlights = round2(rtFlightReceipts.reduce((s, r) => s + r.total, 0));
  const rtHotels = round2(rtHotelReceipts.reduce((s, r) => s + r.total, 0));
  const rtHotelNights = rtHotelReceipts.reduce((s, r) => s + (r.items || []).reduce((ns, it) => ns + (it.unit_type === 'night' ? (it.quantity || 0) : 0), 0), 0);
  const rtRental = round2(rtRentalReceipts.reduce((s, r) => s + r.total, 0));
  const rtDining = round2(rtDiningReceipts.reduce((s, r) => s + r.total, 0));
  const rtGas = round2(rtGasReceipts.reduce((s, r) => s + r.total, 0));
  const rtParks = round2(rtParkReceipts.reduce((s, r) => s + r.total, 0));
  const roadTripTotal = round2(rtReceipts.reduce((s, r) => s + r.total, 0));
  const nonRecurringTotal = round2(durablesTotal + roadTripTotal);

  const baseline = summarizeBaseCosts(allActiveItems);
  const simulatedItems = allActiveItems.filter(it => whatIfEnabled[it.id] !== false);
  const simulated = summarizeBaseCosts(simulatedItems);

  const step1Monthly = round2(simulated.monthlyCashOutflow + varMonthly);
  const step1Annual = round2(simulated.monthlyCashOutflowAnnual + varAnnual);
  const baseStep1Monthly = round2(baseline.monthlyCashOutflow + varMonthly);
  const step1SavedMonthly = round2(Math.max(0, baseStep1Monthly - step1Monthly));

  const step2DeltaMonthly = simulated.midLongTermAmortized;
  const step2DeltaAnnual = simulated.midLongTermAnnual;
  const step2Monthly = round2(simulated.totalBaseAmortized + varMonthly);
  const step2Annual = round2(simulated.totalBaseAmortizedAnnual + varAnnual);
  const baseStep2Monthly = round2(baseline.totalBaseAmortized + varMonthly);
  const step2SavedMonthly = round2(Math.max(0, baseStep2Monthly - step2Monthly));
  const step2SavedAnnual = round2(Math.max(0, (baseline.totalBaseAmortizedAnnual + varAnnual) - step2Annual));

  const disabledNames = allActiveItems
    .filter(it => whatIfEnabled[it.id] === false && (it.monthly_amount || 0) > 0)
    .map(it => `${it.name_zh || it.name} (${fmt(it.monthly_amount)}/月)`);

  const enabledMlt = simulatedItems.filter(it => getBaseItemHorizon(it) === 'mid_long_term');
  const mltParts = enabledMlt.map(it => {
    const unit = it.billing_cadence === 'annual' ? '/年' : it.billing_cadence === 'semi_annual' ? '/6个月' : '/月';
    const amt = it.billed_amount != null ? `$${Number(it.billed_amount).toLocaleString()}${unit}` : `${fmt(it.monthly_amount)}/月`;
    return `${it.name_zh || it.name} ${amt}`;
  });
  const mltDetailText = mltParts.length ? mltParts.join(' + ') : '已在 What-If 中关闭';

  const scaleDenom = Math.max(step2Monthly, 1);
  const cashFixedPct = ((simulated.monthlyCashOutflow / scaleDenom) * 100).toFixed(1);
  const varPct = ((varMonthly / scaleDenom) * 100).toFixed(1);
  const mltPct = ((step2DeltaMonthly / scaleDenom) * 100).toFixed(1);

  const statusHtml = step2SavedMonthly > 0
    ? `<div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
        <span class="badge b-green" style="font-size:12.5px; padding:5px 12px;">
          🎛️ What-If 模拟联动：已关闭 ${disabledNames.join(' + ')}（省 ${fmt(step2SavedMonthly)}/月 · ${fmtWhole(step2SavedAnnual)}/年）
        </span>
        <button class="pill-btn" id="ladderWhatifReset" type="button" style="padding:4px 10px; font-size:12px;">恢复全开</button>
      </div>`
    : `<span class="badge b-blue" style="font-size:12.5px; padding:5px 12px;">
        📊 当前口径：全量基准（可在下方 Base Cost Manager 勾选 What-If 实时联动）
      </span>`;

  container.innerHTML = `
    <div class="ladder-header">
      <div>
        <h2 style="margin:0 0 4px;">🪜 家庭开销三阶梯总览 (3-Step Cost Ladder)</h2>
        <p class="subtitle" style="margin:0;">把「每月现金扣款」「中长期预付摊销」与「单独立项大件/出游」彻底分层，一眼看清真实常态水位</p>
      </div>
      ${statusHtml}
    </div>

    <div class="ladder-grid">
      <div class="ladder-step ladder-step-1">
        <div>
          <div class="ladder-step-top">
            ${renderBadge('第 1 阶梯 · 纯月度现金流', 'b-blue')}
            ${step1SavedMonthly > 0 ? renderBadge(`What-If 省 -${fmt(step1SavedMonthly)}/月`, 'b-green') : '<span class="mono">不含半年/年付预付</span>'}
          </div>
          <div class="ladder-step-title">纯月度常态现金支出（不含半年/年付预付）</div>
          <p class="ladder-step-sub">去掉半年付/年付预付账单后，每个月实打实从账户扣出的常态开销</p>
        </div>

        <div>
          <div class="ladder-hero">
            <span class="ladder-amount" style="color:var(--primary);">~${fmt(step1Monthly)}</span>
            <span style="font-size:14px; font-weight:700; color:var(--muted);">/ 月</span>
            <span class="ladder-annual">（~${fmtWhole(step1Annual)} / 年）</span>
            ${step1SavedMonthly > 0 ? `<span class="mono" style="text-decoration:line-through;">原 ~${fmt(baseStep1Monthly)}</span>` : ''}
          </div>
          <div class="ladder-bar-track" title="相对完整常态总成本占比">
            <div class="ladder-bar-seg" style="width:${cashFixedPct}%; background:var(--primary);"></div>
            <div class="ladder-bar-seg" style="width:${varPct}%; background:var(--green);"></div>
          </div>
        </div>

        <div class="ladder-formula">
          <strong>公式拆解：</strong><br/>
          每月实际固定扣款 (<strong>${fmt(simulated.monthlyCashOutflow)}</strong>) + 常态日常变动流水 (<strong>~${fmt(varMonthly)}</strong>) = <strong style="color:var(--primary);">~${fmt(step1Monthly)} / 月</strong>
          <div style="margin-top:10px; padding-top:10px; border-top:1px dashed #cbd5e1; font-size:12px; color:#475569; line-height:1.65;">
            <strong>其中每月实际固定扣款明细：</strong><br/>
            ${simulatedItems
              .filter(it => getBaseItemHorizon(it) === 'monthly' && Number(it.monthly_amount || 0) > 0)
              .map(it => {
                const amt = Number(it.monthly_amount);
                const amtStr = Number.isInteger(amt) ? fmtWhole(amt) : fmt(amt);
                return `${(it.name_zh || it.name).split('（')[0]} <strong>${amtStr}</strong>`;
              })
              .join(' + ')} = <strong>${fmt(simulated.monthlyCashOutflow)}</strong>
          </div>
        </div>
      </div>

      <div class="ladder-step ladder-step-2">
        <div>
          <div class="ladder-step-top">
            ${renderBadge('第 2 阶梯 · 完整常态成本', 'b-purple')}
            ${step2SavedMonthly > 0 ? renderBadge(`What-If 省 -${fmt(step2SavedMonthly)}/月`, 'b-green') : '<span class="mono">含预付月均摊销</span>'}
          </div>
          <div class="ladder-step-title">＋ 中长期预付摊销（半年付 / 年付账单月均）</div>
          <p class="ladder-step-sub">算上中长期预付摊销后的完整常态月均成本</p>
        </div>

        <div>
          <div class="ladder-delta-pill">
            <span>+${fmt(step2DeltaMonthly)} / 月</span>
            <span style="font-weight:500;">（${fmtWhole(step2DeltaAnnual)} / 年 = ${mltDetailText}）</span>
          </div>
          <div class="ladder-hero" style="margin-top:8px;">
            <span class="ladder-amount" style="color:var(--purple);">~${fmt(step2Monthly)}</span>
            <span style="font-size:14px; font-weight:700; color:var(--muted);">/ 月</span>
            <span class="ladder-annual">（~${fmtWhole(step2Annual)} / 年）</span>
            ${step2SavedMonthly > 0 ? `<span class="mono" style="text-decoration:line-through;">原 ~${fmt(baseStep2Monthly)}</span>` : ''}
          </div>
          <div class="ladder-bar-track" title="固定扣款 + 日常流水 + 预付摊销 = 100%">
            <div class="ladder-bar-seg" style="width:${cashFixedPct}%; background:var(--primary);"></div>
            <div class="ladder-bar-seg" style="width:${varPct}%; background:var(--green);"></div>
            <div class="ladder-bar-seg" style="width:${mltPct}%; background:var(--purple);"></div>
          </div>
        </div>

        <div class="ladder-formula">
          <strong>累计公式：</strong><br/>
          第 1 阶梯 (<strong>~${fmt(step1Monthly)}</strong>) + 预付摊销 (<strong>${fmt(step2DeltaMonthly)}</strong>) = <strong style="color:var(--purple);">~${fmt(step2Monthly)} / 月</strong>
        </div>
      </div>

      <div class="ladder-step ladder-step-3">
        <div>
          <div class="ladder-step-top">
            ${renderBadge('第 3 阶梯 · 独立专项桶', 'b-amber')}
            <span class="mono">不摊入月均常态</span>
          </div>
          <div class="ladder-step-title">＋ 偶发大件 &amp; 专项出游（单独立项，不混入常态）</div>
          <p class="ladder-step-sub">独立项目/升级专项桶，单独核对、不扭曲月均生活费</p>
        </div>

        <div>
          <div class="ladder-hero">
            <span class="ladder-amount" style="color:var(--amber);">${fmt(nonRecurringTotal)}</span>
            <span style="font-size:13px; font-weight:700; color:#92400e;">已录专项合计</span>
          </div>
          <div class="ladder-bucket-list">
            <div class="ladder-bucket-item">
              <strong>🏠 耐用大件含税（${fmt(durablesTotal)}）：</strong>
              ${durablesDetailHtml}
            </div>
            <div class="ladder-bucket-item">
              <strong>✈️ 旅行出游专项（${fmt(roadTripTotal)} · ${rtReceipts.length} 笔）：</strong>
              ${rtFlights > 0 ? `机票 <code>${fmt(rtFlights)}</code> + ` : ''}酒店 ${rtHotelNights}晚 <code>${fmt(rtHotels)}</code> + 餐饮 <code>${fmt(rtDining)}</code> + 渡轮/租车 <code>${fmt(rtRental)}</code> + 加油 <code>${fmt(rtGas)}</code>${rtParks > 0 ? ` + 玩乐门票 <code>${fmt(rtParks)}</code>` : ''}
            </div>
          </div>
        </div>

        <div class="ladder-pending-note">
          🧭 原则：任何大件升级或长途自驾游均自动归入本桶，绝不污染第 1 / 第 2 阶梯常态基准。
        </div>
      </div>
    </div>
  `;

  const resetBtn = document.getElementById('ladderWhatifReset');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      allActiveItems.forEach(it => { whatIfEnabled[it.id] = true; });
      updateCashflowSimulation();
    });
  }
}

function updateWhatIfBanner(allActiveItems: BaseCostItem[]): void {
  const banner = document.getElementById('whatifBanner');
  if (!banner) return;

  const baseline = summarizeBaseCosts(allActiveItems);
  const simulatedItems = allActiveItems.filter(it => whatIfEnabled[it.id] !== false);
  const simulated = summarizeBaseCosts(simulatedItems);

  const monthlySaved = round2(Math.max(0, baseline.totalBaseAmortized - simulated.totalBaseAmortized));
  const annualSaved = round2(Math.max(0, baseline.totalBaseAmortizedAnnual - simulated.totalBaseAmortizedAnnual));
  const disabledNames = allActiveItems
    .filter(it => whatIfEnabled[it.id] === false && (it.monthly_amount || 0) > 0)
    .map(it => `${it.name_zh || it.name} (${fmt(it.monthly_amount)}/月)`);

  const topRemovableAi = allActiveItems
    .filter(it => it.removable_for_whatif && Number(it.monthly_amount || 0) > 0)
    .sort((a, b) => Number(b.monthly_amount || 0) - Number(a.monthly_amount || 0))[0];

  banner.className = 'whatif-banner' + (monthlySaved > 0 ? ' has-savings' : '');
  banner.innerHTML = `
    <div>
      <div style="font-size:13.5px; font-weight:700; color:${monthlySaved > 0 ? '#065f46' : '#1e3a8a'};">
        🎛️ Base Cost What-If 模拟测算器（勾选左侧复选框即时模拟取消/精简订阅）
      </div>
      <div style="font-size:12.5px; color:#475569; margin-top:3px;">
        ${monthlySaved > 0
          ? `已模拟关闭：<strong>${disabledNames.join(' + ')}</strong>`
          : '当前为全量开启基准（可勾选取消任意可选项或 AI 订阅实时查看月度与年度节省效果）'}
      </div>
    </div>
    <div class="whatif-metrics">
      <div class="whatif-metric">
        <span class="lbl">模拟每月实付扣款</span>
        <span class="val" style="color:var(--primary);">${fmt(simulated.monthlyCashOutflow)}<span style="font-size:12px;font-weight:500;color:var(--muted);">/月</span></span>
      </div>
      <div class="whatif-metric">
        <span class="lbl">模拟真实固定底盘 (含摊销)</span>
        <span class="val" style="color:var(--text);">${fmt(simulated.totalBaseAmortized)}<span style="font-size:12px;font-weight:500;color:var(--muted);">/月</span></span>
      </div>
      <div class="whatif-metric">
        <span class="lbl">模拟月度节省 (Monthly)</span>
        <span class="val" style="color:${monthlySaved > 0 ? 'var(--green)' : 'var(--muted)'};">${monthlySaved > 0 ? '-' + fmt(monthlySaved) : '$0.00'}<span style="font-size:12px;font-weight:500;">/月</span></span>
      </div>
      <div class="whatif-metric">
        <span class="lbl">模拟年度节省 (Annual)</span>
        <span class="val" style="color:${annualSaved > 0 ? 'var(--green)' : 'var(--muted)'};">${annualSaved > 0 ? '-' + fmtWhole(annualSaved) : '$0'}<span style="font-size:12px;font-weight:500;">/年</span></span>
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        ${topRemovableAi ? `<button class="pill-btn" id="whatifPresetAiOne" type="button">模拟精简 ${topRemovableAi.name_zh || topRemovableAi.name}</button>` : ''}
        <button class="pill-btn" id="whatifPresetReset" type="button">恢复全开</button>
      </div>
    </div>
  `;

  const presetOne = document.getElementById('whatifPresetAiOne');
  if (presetOne && topRemovableAi) {
    presetOne.addEventListener('click', () => {
      allActiveItems.forEach(it => { whatIfEnabled[it.id] = true; });
      whatIfEnabled[topRemovableAi.id] = false;
      updateCashflowSimulation();
    });
  }
  const presetReset = document.getElementById('whatifPresetReset');
  if (presetReset) {
    presetReset.addEventListener('click', () => {
      allActiveItems.forEach(it => { whatIfEnabled[it.id] = true; });
      updateCashflowSimulation();
    });
  }
}

function renderFixedItemRow(it: BaseCostItem): string {
  const isOn = whatIfEnabled[it.id] !== false;
  const amt = it.monthly_amount;
  const annualAmt = getBaseItemAnnual(it);
  const moStr = amt === null || amt === undefined
    ? renderBadge('TBD', 'b-amber')
    : (amt === 0 ? '<strong style="color:var(--green);">$0.00</strong>' : `<strong>${fmt(amt)}</strong>${it.is_estimate ? ' <span class="mono">(估)</span>' : ''}`);
  const yrStr = annualAmt === null
    ? renderBadge('TBD', 'b-amber')
    : (annualAmt === 0 ? '<strong style="color:var(--green);">$0.00</strong>' : fmt(annualAmt));
  const rowCls = [
    !isOn ? 'whatif-off' : '',
    it.removable_for_whatif && isOn ? 'whatif-highlight' : ''
  ].filter(Boolean).join(' ');

  const statusBadge = (cat: string): string => {
    if (cat === 'ai_subscription') return renderBadge('AI 订阅', 'b-purple');
    if (cat === 'subscription' || cat === 'fitness') return renderBadge('弹性订阅', 'b-purple');
    if (cat === 'pet') return renderBadge('待补充 TBD', 'b-amber');
    return renderBadge('固定刚性', 'b-blue');
  };
  const pm = getPayerMeta(it.payer);
  const payerBadgeHtml = renderBadge(`${pm.icon || '👤'} ${pm.label}`, pm.badge_class || 'b-gray');

  return `
    <tr class="${rowCls}">
      <td class="whatif-keep" style="text-align:center;">
        <input type="checkbox" class="whatif-check" data-whatif-id="${it.id}" ${isOn ? 'checked' : ''} title="${it.removable_for_whatif ? 'What-If 可选开关：取消勾选模拟省钱' : '模拟开关'}" />
      </td>
      <td>${formatHorizonBadge(it)}</td>
      <td>${statusBadge(it.category)} <span class="mono">${it.category_zh || it.category}</span></td>
      <td>${payerBadgeHtml}</td>
      <td><strong>${it.name_zh || it.name}</strong><br/><span class="mono">${it.name_en || it.name}</span></td>
      <td>${it.vendor || '—'}</td>
      <td>${formatCadenceBadge(it)}</td>
      <td class="whatif-keep">${formatReviewBadge(it)}</td>
      <td class="num">${moStr}</td>
      <td class="num">${yrStr}</td>
      <td style="font-size:12.5px; color:#334155;">${it.notes}</td>
    </tr>
  `;
}

function renderFixedCostsTable(): void {
  const latestMonth = getLatestBaseMonth();
  const activeItems = getActiveBaseCostsForMonth(latestMonth, BASE_COSTS);
  const varEst: Partial<VariableLivingEstimate> = BASE_COSTS.variable_living_monthly_estimate || {};

  const simulatedAll = activeItems.filter(it => whatIfEnabled[it.id] !== false);
  const simSummary = summarizeBaseCosts(simulatedAll);
  const baselineSummary = summarizeBaseCosts(activeItems);
  const totalCombinedSim = round2(simSummary.totalBaseAmortized + Number(varEst.total_variable_regular_monthly_usd || 0));

  const filteredItems = activeItems.filter(it => {
    const okPayer = selectedFixedPayer === 'all' || it.payer === selectedFixedPayer;
    const h = getBaseItemHorizon(it);
    const okHorizon = selectedFixedHorizon === 'all' || h === selectedFixedHorizon;
    return okPayer && okHorizon;
  });

  const monthlyGroup = filteredItems.filter(it => getBaseItemHorizon(it) === 'monthly');
  const mltGroup = filteredItems.filter(it => getBaseItemHorizon(it) === 'mid_long_term');
  const tbdGroup = filteredItems.filter(it => getBaseItemHorizon(it) === 'variable_tbd');

  let rowsHtml = '';
  if (monthlyGroup.length) {
    rowsHtml += `
      <tr style="background:#eff6ff;">
        <td colspan="11" style="font-weight:700; color:#1e40af; font-size:12.5px; padding:8px 12px;">
          📅 第一组：每月实际固定扣款（Monthly Out-of-Pocket · 每月真正从账户扣出的固定钱）
        </td>
      </tr>
      ${monthlyGroup.map(renderFixedItemRow).join('')}
    `;
  }
  if (mltGroup.length) {
    rowsHtml += `
      <tr style="background:#f5f3ff;">
        <td colspan="11" style="font-weight:700; color:#5b21b6; font-size:12.5px; padding:8px 12px;">
          📦 第二组：中长期预付摊销（Mid/Long-Term Prepaid · 半年付 / 年付账单折合月均）
        </td>
      </tr>
      ${mltGroup.map(renderFixedItemRow).join('')}
    `;
  }
  if (tbdGroup.length) {
    rowsHtml += `
      <tr style="background:#fffbeb;">
        <td colspan="11" style="font-weight:700; color:#92400e; font-size:12.5px; padding:8px 12px;">
          ⏳ 待补全定额项目（Variable TBD）
        </td>
      </tr>
      ${tbdGroup.map(renderFixedItemRow).join('')}
    `;
  }
  if (!rowsHtml) {
    rowsHtml = `
      <tr>
        <td colspan="11" style="text-align:center; padding:20px; color:var(--muted);">
          当前筛选条件下暂无匹配项目
        </td>
      </tr>
    `;
  }

  const simDiff = round2(baselineSummary.totalBaseAmortized - simSummary.totalBaseAmortized);
  const simSuffix = simDiff > 0 ? `（What-If 已模拟省 ${fmt(simDiff)}/月）` : '';
  const payers = getConfiguredPayers();

  let summaryRows = '';
  if (selectedFixedPayer === 'all') {
    const outflowSplit = payers.map(p => `${p.label} ${fmt(simSummary.monthlyCashOutflowByPayer[p.id] || 0)}`).join(' + ');
    const amortSplit = payers.map(p => `${p.label} ${fmt(simSummary.byPayer[p.id] || 0)}`).join(' + ');
    if (selectedFixedHorizon === 'all' || selectedFixedHorizon === 'monthly') {
      summaryRows += `
        <tr style="background:#eff6ff; font-weight:700;">
          <td colspan="8">▶ 每月实际固定扣款小计（Monthly Cash Outflow：${outflowSplit}）${simSuffix}</td>
          <td class="num">${fmt(simSummary.monthlyCashOutflow)}</td>
          <td class="num">${fmt(simSummary.monthlyCashOutflowAnnual)}</td>
          <td style="font-size:12.5px; color:#1e40af;">每月真正从银行/信用卡扣出的固定支出（不含半年/年付摊销）</td>
        </tr>
      `;
    }
    if (selectedFixedHorizon === 'all' || selectedFixedHorizon === 'mid_long_term') {
      summaryRows += `
        <tr style="background:#f5f3ff; font-weight:700;">
          <td colspan="8">▶ 中长期预付摊销小计（Mid/Long-Term Prepaid）</td>
          <td class="num">${fmt(simSummary.midLongTermAmortized)}</td>
          <td class="num">${fmt(simSummary.midLongTermAnnual)}</td>
          <td style="font-size:12.5px; color:#5b21b6;">按实际缴费周期预付（半年/年付账单折合月均）</td>
        </tr>
      `;
    }
    if (selectedFixedHorizon === 'all') {
      summaryRows += `
        <tr style="background:#ecfdf5; font-weight:700;">
          <td colspan="8">▶ 真实月均固定底盘总计（True Amortized Base：${amortSplit}）${simSuffix}</td>
          <td class="num">${fmt(simSummary.totalBaseAmortized)}</td>
          <td class="num">${fmt(simSummary.totalBaseAmortizedAnnual)}</td>
          <td style="font-size:12.5px; color:#065f46;">叠加变动日常流水 ~${fmtWhole(varEst.total_variable_regular_monthly_usd || 0)}/月 → 常态总成本 ~${fmt(totalCombinedSim)}/月</td>
        </tr>
      `;
    }
  } else {
    const pm = getPayerMeta(selectedFixedPayer);
    const pCash = simSummary.monthlyCashOutflowByPayer[selectedFixedPayer] || 0;
    const pMlt = simSummary.midLongTermByPayer[selectedFixedPayer] || 0;
    const pMo = simSummary.byPayer[selectedFixedPayer] || 0;
    const pAnn = simSummary.byPayerAnnual[selectedFixedPayer] || 0;
    summaryRows = `
      <tr style="background:#ecfdf5; font-weight:700;">
        <td colspan="8">▶ ${pm.icon || '👤'} ${pm.label} 固定支出小计（每月实付 ${fmt(pCash)} + 中长期摊销 ${fmt(pMlt)}）${simSuffix}</td>
        <td class="num">${fmt(pMo)}</td>
        <td class="num">${fmt(pAnn)}</td>
        <td style="font-size:12.5px; color:#065f46;">${pm.role_note || '按最新生效月份口径动态汇总'}</td>
      </tr>
    `;
  }

  const tbody = document.querySelector('#fixedCostsTable tbody');
  if (!tbody) return;
  tbody.innerHTML = rowsHtml + summaryRows;
  tbody.querySelectorAll<HTMLInputElement>('.whatif-check').forEach(chk => {
    chk.addEventListener('change', (e: Event) => {
      const target = e.target as HTMLInputElement | null;
      const whatifId = target?.dataset.whatifId;
      if (target && whatifId) {
        whatIfEnabled[whatifId] = target.checked;
        updateCashflowSimulation();
      }
    });
  });
}

function renderCashflowSimulatedWidgets(activeItems: BaseCostItem[]): void {
  const simulatedItems = activeItems.filter(it => whatIfEnabled[it.id] !== false);
  const sum = summarizeBaseCosts(simulatedItems);
  const baseline = summarizeBaseCosts(activeItems);
  const varEst: Partial<VariableLivingEstimate> = BASE_COSTS.variable_living_monthly_estimate || {};
  const varTotalMo = Number(varEst.total_variable_regular_monthly_usd || 0);

  renderCostLadder(activeItems);
  updateWhatIfBanner(activeItems);

  const totalMo = round2(sum.totalBaseAmortized + varTotalMo);
  const totalYr = round2(sum.totalBaseAmortizedAnnual + varTotalMo * 12);
  const baseSavedMo = round2(Math.max(0, baseline.totalBaseAmortized - sum.totalBaseAmortized));

  const catTotals: Record<string, number> = {};
  simulatedItems.forEach(it => {
    if (it.monthly_amount == null) return;
    catTotals[it.category] = round2((catTotals[it.category] || 0) + Number(it.monthly_amount));
  });
  const rentMo = catTotals.housing || 0;
  const nonRentCashOutflow = round2(Math.max(0, sum.monthlyCashOutflow - rentMo - sum.aiMonthly));
  const nonRentTotalMo = round2(Math.max(0, totalMo - rentMo));
  const denomBase = Math.max(sum.totalBaseAmortized, 1);

  const titleEl = document.getElementById('cashflowDoughnutTitle');
  if (titleEl) {
    titleEl.textContent = `🍩 家庭常态月度预算全拆解（~${fmt(totalMo)}/月${baseSavedMo > 0 ? ` · What-If 省 ${fmt(baseSavedMo)}` : ''}）`;
  }

  renderKpiGrid('cashflowKpiGrid', [
    {
      accent: 'var(--primary)',
      label: '每月实际固定扣款 (Monthly Cash Outflow)',
      valueHtml: `${fmt(sum.monthlyCashOutflow)}<span style="font-size:14px;font-weight:600;color:var(--muted);"> /月</span>`,
      subHtml: `真正每月从账户扣出的固定钱 · 年化 <strong>${fmt(sum.monthlyCashOutflowAnnual)}</strong>${sum.aiMonthly > 0 ? `（含 AI ${fmt(sum.aiMonthly)}）` : ''}`
    },
    {
      accent: 'var(--purple)',
      label: '中长期预付摊销 (Mid/Long-Term Prepaid)',
      valueHtml: `${fmt(sum.midLongTermAmortized)}<span style="font-size:14px;font-weight:600;color:var(--muted);"> /月</span>`,
      subHtml: `半年付 / 年付账单折合月均 · 合计 <strong>${fmtWhole(sum.midLongTermAnnual)}/年</strong>`
    },
    {
      accent: 'var(--green)',
      label: '真实月均固定底盘 (True Amortized Base)',
      valueHtml: `${fmt(sum.totalBaseAmortized)}<span style="font-size:14px;font-weight:600;color:var(--muted);"> /月</span>`,
      subHtml: `年化 <strong>${fmt(sum.totalBaseAmortizedAnnual)}</strong> · 占总成本 ${(sum.totalBaseAmortized / Math.max(totalMo, 1) * 100).toFixed(1)}%`
    },
    {
      accent: 'var(--amber)',
      label: `家庭常态月均总成本 (含变动流水 ~${fmtWhole(varTotalMo)})`,
      valueHtml: `~${fmt(totalMo)}<span style="font-size:14px;font-weight:600;color:var(--muted);"> /月</span>`,
      subHtml: `年化约 <strong>~${fmt(totalYr)}</strong>${baseSavedMo > 0 ? `（已模拟省 ${fmt(baseSavedMo)}/月）` : '（不含一次性大件与旅行）'}`
    }
  ]);

  // Dynamic Payer Split Card
  const payers = getConfiguredPayers();
  const payerCardColors = [
    { bg: 'var(--purple-soft)', border: '#ddd6fe', title: '#5b21b6', hero: '#4c1d95', sub: '#6d28d9', badge: 'b-purple' },
    { bg: 'var(--green-soft)', border: '#a7f3d0', title: '#065f46', hero: '#064e3b', sub: '#047857', badge: 'b-green' },
    { bg: 'var(--primary-soft)', border: '#bfdbfe', title: '#1e3a8a', hero: '#1e40af', sub: '#2563eb', badge: 'b-blue' }
  ];

  const payerSplitCard = document.getElementById('payerSplitCard');
  if (payerSplitCard) {
    payerSplitCard.innerHTML = `
      <h2>👥 按支付人拆分（区分每月实付 vs 中长期摊销）</h2>
      <p class="subtitle">每月实际固定扣款 <strong>${fmt(sum.monthlyCashOutflow)}/月</strong> + 中长期预付摊销 <strong>${fmt(sum.midLongTermAmortized)}/月</strong> = 真实固定底盘 <strong>${fmt(sum.totalBaseAmortized)}/月（${fmt(sum.totalBaseAmortizedAnnual)}/年）</strong></p>
      <div class="grid grid-${Math.min(Math.max(payers.length, 1), 3)}">
        ${payers.map((p, idx) => {
          const st = payerCardColors[idx % payerCardColors.length];
          const pMo = sum.byPayer[p.id] || 0;
          const pAnn = sum.byPayerAnnual[p.id] || 0;
          const pCash = sum.monthlyCashOutflowByPayer[p.id] || 0;
          const pMlt = sum.midLongTermByPayer[p.id] || 0;
          const pCashItems = simulatedItems
            .filter(it => it.payer === p.id && getBaseItemHorizon(it) === 'monthly' && Number(it.monthly_amount || 0) > 0)
            .map(it => `${(it.name_zh || it.name).split('（')[0]} <code>${fmt(it.monthly_amount)}</code>`)
            .join(' + ') || '无';
          const pMltItems = simulatedItems
            .filter(it => it.payer === p.id && getBaseItemHorizon(it) === 'mid_long_term' && Number(it.monthly_amount || 0) > 0)
            .map(it => `${(it.name_zh || it.name).split('（')[0]} <code>${fmt(it.monthly_amount)}/月</code>`)
            .join(' + ');
          return `
            <div style="background:${st.bg}; border:1px solid ${st.border}; border-radius:12px; padding:16px;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                <strong style="font-size:15px; color:${st.title};">${p.icon || '👤'} ${p.label} 固定支出</strong>
                ${renderBadge(`占底盘 ${(pMo / denomBase * 100).toFixed(1)}%`, st.badge)}
              </div>
              <div style="font-size:24px; font-weight:800; color:${st.hero}; margin-bottom:6px;">
                ${fmt(pMo)}<span style="font-size:13px; font-weight:600;"> /月</span>
                <span style="font-size:13px; font-weight:500; color:${st.sub}; margin-left:6px;">（年化 ${fmtWhole(pAnn)}）</span>
              </div>
              <div style="font-size:13px; color:${st.hero}; line-height:1.55;">
                <strong>每月实付 ${fmt(pCash)}/月：</strong>${pCashItems}<br/>
                ${pMlt > 0 ? `<strong>中长期摊销 ${fmt(pMlt)}/月：</strong>${pMltItems}<br/>` : ''}
                ${p.role_note ? `<strong>说明：</strong>${p.role_note}` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  // Doughnut breakdown
  const catColors: Record<string, string> = {
    housing: '#1d4ed8',
    childcare: '#14b8a6',
    auto: '#f97316',
    ai_subscription: '#7c3aed',
    subscription: '#8b5cf6',
    fitness: '#0ea5e9',
    utilities: '#ef4444',
    telecom: '#64748b',
    insurance: '#f59e0b'
  };
  const catNames: Record<string, string> = (typeof HOUSEHOLD_CONFIG !== 'undefined' && HOUSEHOLD_CONFIG.category_taxonomy && HOUSEHOLD_CONFIG.category_taxonomy.base_cost_categories) || {};
  const varDining = Number(varEst.dining_monthly_usd ?? 0);
  const budgetSlices = [
    ...Object.entries(catTotals).filter(([, v]) => v > 0).map(([k, v]) => ({
      label: `${catNames[k] || k} (${fmtWhole(v)})`,
      val: v,
      color: catColors[k] || '#475569'
    })),
    { label: `超市买菜与食品 (~$${varEst.grocery_monthly_usd || 0})`, val: Number(varEst.grocery_monthly_usd || 0), color: '#059669' },
    { label: `家居/日用/宠物 (~$${varEst.household_pet_monthly_usd || 0})`, val: Number(varEst.household_pet_monthly_usd || 0), color: '#06b6d4' },
    { label: `日常外食 (~$${varDining})`, val: varDining, color: '#ec4899' }
  ].filter(s => s.val > 0);

  const tc = getActiveTheme().chartColors;
  destroyChart('cfDoughnut');
  charts.cfDoughnut = new Chart(document.getElementById('cashflowDoughnutChart'), {
    type: 'doughnut',
    data: {
      labels: budgetSlices.map(s => s.label),
      datasets: [{
        data: budgetSlices.map(s => s.val),
        backgroundColor: budgetSlices.map(s => s.color),
        borderWidth: 2,
        borderColor: tc.border
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { position: 'right', labels: { boxWidth: 12, font: { size: 12 }, color: tc.text } },
        tooltip: {
          callbacks: {
            label: (ctx: any) => {
              const pct = (ctx.parsed / Math.max(totalMo, 1) * 100).toFixed(1);
              return ` ${ctx.label}: ${fmt(ctx.parsed)} (${pct}%)`;
            }
          }
        }
      }
    }
  });

  destroyChart('cfStack');
  charts.cfStack = new Chart(document.getElementById('cashflowStackChart'), {
    type: 'bar',
    data: {
      labels: [
        `月均全成本 (${fmt(totalMo)})`,
        `非房租支出 (${fmt(nonRentTotalMo)})`
      ],
      datasets: [
        { label: `住房 (${fmtWhole(rentMo)})`, data: [rentMo, 0], backgroundColor: tc.primary, borderRadius: 4 },
        { label: `其他每月实付 (${fmt(nonRentCashOutflow)})`, data: [nonRentCashOutflow, nonRentCashOutflow], backgroundColor: tc.mutedText, borderRadius: 4 },
        { label: `中长期预付摊销 (${fmt(sum.midLongTermAmortized)})`, data: [sum.midLongTermAmortized, sum.midLongTermAmortized], backgroundColor: tc.warning, borderRadius: 4 },
        ...(sum.aiMonthly > 0 ? [{ label: `AI 订阅 (${fmtWhole(sum.aiMonthly)})`, data: [sum.aiMonthly, sum.aiMonthly], backgroundColor: tc.purple, borderRadius: 4 }] : []),
        { label: `变动日常流水 (~${fmtWhole(varTotalMo)})`, data: [varTotalMo, varTotalMo], backgroundColor: tc.positive, borderRadius: 4 }
      ]
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      scales: {
        x: { stacked: true, grid: { color: tc.grid }, ticks: { color: tc.mutedText, callback: (v: number | string) => '$' + Number(v).toLocaleString() } },
        y: { stacked: true, grid: { display: false }, ticks: { color: tc.text, font: { size: 12 } } }
      },
      plugins: {
        legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11.5 }, color: tc.text } },
        tooltip: { callbacks: { label: (ctx: any) => ` ${ctx.dataset.label}: ${fmt(ctx.parsed.x)}` } }
      }
    }
  });

  const autoMo = catTotals.auto || 0;
  const telecomMo = catTotals.telecom || 0;
  const highlightsEl = document.getElementById('cashflowHighlights');
  if (highlightsEl) {
    highlightsEl.innerHTML = `
      <div class="callout callout-green" style="margin-bottom:8px; padding:10px 14px;">
        <strong>⚡ 核心固定成本结构亮点：</strong><br/>
        ① <strong>住房占比 ${totalMo > 0 ? ((rentMo / totalMo) * 100).toFixed(1) : '0.0'}%</strong>（${fmtWhole(rentMo)}/月），非房租总生活成本约 <strong>${fmt(nonRentTotalMo)}/月</strong>；<br/>
        ② <strong>车辆月总成本 ${fmtWhole(autoMo)}/月</strong>，<strong>通讯总包（宽带 + 手机预付摊销）${fmt(telecomMo)}/月</strong>。
      </div>
    `;
  }

  // Dynamic Removable Subscriptions / AI Memo Callout
  const aiMemoEl = document.getElementById('aiMemoCallout');
  if (aiMemoEl) {
    const hasAiItems = activeItems.some(it => it.category === 'ai_subscription');
    const trackedAll = hasAiItems
      ? activeItems.filter(it => it.category === 'ai_subscription')
      : activeItems.filter(it => it.removable_for_whatif && Number(it.monthly_amount || 0) > 0);
    const enabledSub = trackedAll.filter(it => whatIfEnabled[it.id] !== false);
    const disabledSub = trackedAll.filter(it => whatIfEnabled[it.id] === false);
    const enabledMo = round2(enabledSub.reduce((s, it) => s + Number(it.monthly_amount || 0), 0));
    const baseSubMo = round2(trackedAll.reduce((s, it) => s + Number(it.monthly_amount || 0), 0));
    const subSavedMo = round2(Math.max(0, baseSubMo - enabledMo));
    const subPct = totalMo > 0 ? ((enabledMo / totalMo) * 100).toFixed(1) : '0.0';
    const enabledList = enabledSub.length
      ? enabledSub.map(it => `<code>${it.name_zh || it.name} (${fmtWhole(it.monthly_amount)})</code>`).join(' + ')
      : '<code>当前已全部关闭</code>';
    const disabledNote = disabledSub.length
      ? `<br/><span style="color:#065f46; font-weight:600;">🎛️ What-If 已模拟关闭 ${disabledSub.map(it => it.name_zh || it.name).join(' + ')} → 月省 ${fmt(subSavedMo)}（年省 ${fmtWhole(subSavedMo * 12)}）！</span>`
      : '';
    const titleLabel = hasAiItems ? 'AI 订阅' : '弹性可选订阅（健身/云服务/流媒体等）';
    aiMemoEl.innerHTML = `
      <strong>${titleLabel}月支出 ${fmt(enabledMo)}（年化 ${fmtWhole(enabledMo * 12)}，占家庭总支出 ${subPct}%）：</strong><br/>
      当前开启 ${enabledList}。建议每季度做一次使用率复盘，上方表格勾选即可实时模拟精简收益。${disabledNote}
    `;
  }
}

function updateCashflowSimulation(): void {
  const latestMonth = getLatestBaseMonth();
  const activeItems = getActiveBaseCostsForMonth(latestMonth, BASE_COSTS);
  renderCashflowSimulatedWidgets(activeItems);
  renderFixedCostsTable();
}

function renderCashflow(): void {
  updateCashflowSimulation();

  // Dynamic TBD Memo Callout
  const tbdMemoEl = document.getElementById('tbdMemoCallout');
  if (tbdMemoEl) {
    const tbdItems = (BASE_COSTS.items || []).filter(it => getBaseItemHorizon(it) === 'variable_tbd');
    if (tbdItems.length) {
      tbdMemoEl.innerHTML = tbdItems.map(it => `<strong>待定项 · ${it.name_zh || it.name}：</strong><br/>${it.notes}`).join('<br/><br/>');
    } else {
      tbdMemoEl.innerHTML = '<strong>固定账单完整度：</strong>所有已知固定与中长期预付项目均已录入并纳入时间轴计算。';
    }
  }

  // Dynamic Actual Monthly Totals Table across all months
  const actualMonths = getAllReceiptMonths();
  const payers = getConfiguredPayers();
  const aiProgressStr = actualMonths.map(mKey => {
    const mSum = summarizeBaseCosts(getActiveBaseCostsForMonth(mKey, BASE_COSTS));
    return `${parseInt(mKey.slice(5), 10)}月 ${fmt(mSum.aiMonthly)}`;
  }).join(' · ');

  const monthlyActualRows = actualMonths.map(mKey => {
    const mActiveBc = getActiveBaseCostsForMonth(mKey, BASE_COSTS);
    const mBcSum = summarizeBaseCosts(mActiveBc);
    const payerLine = payers.map(p => `${p.label} ${fmt(mBcSum.monthlyCashOutflowByPayer[p.id] || 0)}`).join(' / ');

    const mReceipts = RAW_RECEIPTS.filter(r => r.date.startsWith(mKey) && (r.status === 'active' || r.status === 'cancelled_pair'));
    const rtSpend = mReceipts.filter(r => r.scope === 'road_trip').reduce((s, r) => s + r.total, 0);
    const dailyAll = mReceipts.filter(r => r.scope !== 'road_trip').reduce((s, r) => s + r.total, 0);
    const durables = mReceipts.filter(r => r.scope !== 'road_trip').reduce((s, r) => s + getReceiptDurableAmount(r), 0);
    const dailyRegular = dailyAll - durables;

    const cashOutRegularTotal = round2(mBcSum.monthlyCashOutflow + dailyRegular);
    const cashOutFullTotal = round2(mBcSum.monthlyCashOutflow + dailyAll + rtSpend);
    const amortRegularTotal = round2(mBcSum.totalBaseAmortized + dailyRegular);
    const amortFullTotal = round2(mBcSum.totalBaseAmortized + dailyAll + rtSpend);

    const gSpend = mReceipts.filter(r => r.scope === 'daily_grocery').reduce((s, r) => s + r.total, 0);
    const hSpend = mReceipts.filter(r => r.scope === 'daily_household').reduce((s, r) => s + r.total, 0);
    const dSpend = mReceipts.filter(r => r.scope === 'daily_dining').reduce((s, r) => s + r.total, 0);
    const gDur = mReceipts.filter(r => r.scope === 'daily_grocery').reduce((s, r) => s + getReceiptDurableAmount(r), 0);
    const hDur = mReceipts.filter(r => r.scope === 'daily_household').reduce((s, r) => s + getReceiptDurableAmount(r), 0);

    return `
      <tr>
        <td><strong>${formatMonthLabel(mKey)}</strong></td>
        <td class="num">
          <strong>${fmt(mBcSum.monthlyCashOutflow)}</strong><br/>
          <span class="mono">${payerLine}</span>${mBcSum.aiMonthly > 0 ? `<br/><span class="mono">含 AI ${fmt(mBcSum.aiMonthly)}</span>` : ''}
        </td>
        <td class="num">
          <strong>${fmt(mBcSum.midLongTermAmortized)}</strong><br/>
          <span class="mono">半年/年付摊销</span>
        </td>
        <td class="num">
          <strong>${fmt(mBcSum.totalBaseAmortized)}</strong><br/>
          <span class="mono">实付+摊销</span>
        </td>
        <td class="num"><strong>${fmt(dailyRegular)}</strong><br/><span class="mono">超市${fmt(gSpend - gDur)} · 日用${fmt(hSpend - hDur)} · 外食${fmt(dSpend)}</span></td>
        <td class="num">${durables > 0 ? renderBadge(fmt(durables), 'b-red') : '—'}</td>
        <td class="num">${rtSpend > 0 ? renderBadge(fmt(rtSpend), 'b-green') : '—'}</td>
        <td class="num">
          <strong style="color:var(--primary);">${fmt(cashOutRegularTotal)}</strong> <span class="mono">(常规)</span><br/>
          <span class="mono">全口径 ${fmt(cashOutFullTotal)}</span>
        </td>
        <td class="num">
          <strong style="color:var(--green);">${fmt(amortRegularTotal)}</strong> <span class="mono">(常规)</span><br/>
          <span class="mono">全口径 ${fmt(amortFullTotal)}</span>
        </td>
      </tr>
    `;
  }).join('');

  const hasAnyAi = actualMonths.some(mKey => summarizeBaseCosts(getActiveBaseCostsForMonth(mKey, BASE_COSTS)).aiMonthly > 0);
  const monthlyActualsCard = document.getElementById('monthlyActualsCard');
  if (monthlyActualsCard) {
    monthlyActualsCard.innerHTML = `
      <h2>📅 各月实际总支出明细表（每月实付现金流 vs 真实摊销总成本）</h2>
      <p class="subtitle">固定支出按各月 <code>effective_from / effective_to</code> 动态生效${hasAnyAi ? `（AI 实付演变：${aiProgressStr}）` : '（支持月度波动实录与中长期摊销分离）'}，严格区分「每月实付现金流」与「真实摊销总成本」</p>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>月份</th>
              <th class="num">${hasAnyAi ? '每月实付固定 (含AI)' : '每月实付固定'}</th>
              <th class="num">中长期预付摊销</th>
              <th class="num">真实固定底盘</th>
              <th class="num">小票 · 日常常规</th>
              <th class="num">小票 · 一次性大件</th>
              <th class="num">小票 · 旅行出游</th>
              <th class="num">每月实付现金流<br/><span class="mono" style="font-weight:400;">(不含半年/年付摊销)</span></th>
              <th class="num">真实摊销总成本<br/><span class="mono" style="font-weight:400;">(含中长期摊销)</span></th>
            </tr>
          </thead>
          <tbody>${monthlyActualRows}</tbody>
        </table>
      </div>
    `;
  }

  // Guilt-Free Treat / Drink Fund Card
  const treat = BASE_COSTS.treat_fund || BASE_COSTS.drink_fund;
  const treatEl = document.getElementById('drinkOptCard');
  if (treatEl && treat) {
    treatEl.innerHTML = `
      <h2>🍵 ${treat.title || '饮品与小确幸基金 · Guilt-Free Fund ✨'}</h2>
      <p class="subtitle">${treat.receipt_sample_note || ''}</p>
      <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:10px; margin-bottom:14px;">
        <div style="background:var(--green-soft); padding:12px; border-radius:10px; text-align:center;">
          <div style="font-size:12px; color:#065f46;">周均小确幸基金</div>
          <div style="font-size:20px; font-weight:800; color:var(--green);">~$${Number(treat.weekly_usd || 0).toFixed(2)}<span style="font-size:12px;font-weight:500;">/周</span></div>
          <div style="font-size:11.5px; color:#065f46;">~$${Number(treat.monthly_usd || 0).toFixed(0)}/月 · ~$${Number(treat.annual_usd || 0).toFixed(0)}/年</div>
        </div>
        <div style="background:var(--primary-soft); padding:12px; border-radius:10px; text-align:center;">
          <div style="font-size:12px; color:#1e40af;">占年度总预算比例</div>
          <div style="font-size:20px; font-weight:800; color:var(--primary);">&lt; 1.0%</div>
          <div style="font-size:11.5px; color:#1e40af;">不影响大头财务目标</div>
        </div>
        <div style="background:var(--purple-soft); padding:12px; border-radius:10px; text-align:center;">
          <div style="font-size:12px; color:#5b21b6;">家庭决策状态</div>
          <div style="font-size:18px; font-weight:800; color:var(--purple);">已保留 · 无内耗</div>
          <div style="font-size:11.5px; color:#5b21b6;">高幸福感日常探索</div>
        </div>
      </div>
      <div class="callout callout-green" style="margin-bottom:0;">
        <strong>💖 家庭共识：</strong>${treat.consensus_note || 'Keep small high-happiness treats guilt-free — focus budget energy on big levers instead of micro-policing joy.'}
      </div>
    `;
  }
}
