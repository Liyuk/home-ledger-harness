// Sub-tab 2.4: Diet Structure Optimizer, Store Memberships, Restaurant Monitor & Travel/Ticket Summary

interface FoodCategoryMeta {
  key: ItemCategory;
  name: string;
  color: string;
}

interface RestaurantAggregate {
  store: string;
  visits: number;
  totalSpend: number;
  dailyVisits: number;
  tripVisits: number;
  lastDate: string;
}

type TravelTicketBucket = 'flight' | 'hotel' | 'transport' | 'ticket' | 'trip_dining';

interface TravelEntertainmentRow {
  date: string;
  store: string;
  bucket: TravelTicketBucket;
  scope: ReceiptScope;
  detail: string;
  total: number;
  nights: number;
}

let diningHeadcountMode: 2 | 3 = 3;

function detectDefaultDiningHeadcount(): 2 | 3 {
  if (typeof HOUSEHOLD_CONFIG !== 'undefined') {
    const text = `${HOUSEHOLD_CONFIG.household_name || ''} ${HOUSEHOLD_CONFIG.region || HOUSEHOLD_CONFIG.household_location || ''}`.toLowerCase();
    if (text.includes('family of 3') || text.includes('toddler') || text.includes('3口')) {
      return 3;
    }
  }
  return 2;
}

function getRestaurantTier(avgVisit: number): { label: string; cls: string } {
  if (avgVisit < 45) return { label: '🍔 日常快餐档', cls: 'b-green' };
  if (avgVisit < 85) return { label: '🍣 周末改善档', cls: 'b-blue' };
  return { label: '🥩 大餐聚会档', cls: 'b-amber' };
}

function classifyTravelEntertainment(r: Receipt): TravelTicketBucket {
  const itemText = (r.items || [])
    .map(it => `${it.product_name_zh || ''} ${it.product_name_en || ''} ${it.raw_name || ''}`)
    .join(' ')
    .toLowerCase();
  const hay = `${r.store_std || ''} ${r.store_name || ''} ${r.notes || ''} ${itemText}`.toLowerCase();

  if (
    hay.includes('airline') ||
    hay.includes('airways') ||
    hay.includes('flight') ||
    hay.includes('机票') ||
    hay.includes('航空') ||
    hay.includes('airfare')
  ) {
    return 'flight';
  }
  if (
    r.receipt_type === 'entertainment' ||
    r.receipt_type === 'other' ||
    (r.items || []).some(it => it.category === '玩乐票务')
  ) {
    return 'ticket';
  }
  if (
    r.receipt_type === 'travel_rental' &&
    ((r.items || []).some(it => it.unit_type === 'night') ||
      hay.includes('hotel') ||
      hay.includes('lodge') ||
      hay.includes('inn') ||
      hay.includes('airbnb') ||
      hay.includes('酒店'))
  ) {
    return 'hotel';
  }
  if (r.receipt_type === 'dining') {
    return 'trip_dining';
  }
  return 'transport';
}

function renderOptimizer(): void {
  const el = document.getElementById('tab-optimizer');
  if (!el) return;

  diningHeadcountMode = detectDefaultDiningHeadcount();

  const foodCatMeta: FoodCategoryMeta[] = [
    { key: '零食饮料烘焙', name: '零食饮料烘焙', color: '#f59e0b' },
    { key: '熟食速食冷冻', name: '熟食速食冷冻', color: '#8b5cf6' },
    { key: '蔬菜', name: '蔬菜', color: '#10b981' },
    { key: '水果', name: '水果', color: '#06b6d4' },
    { key: '肉禽', name: '肉禽', color: '#ef4444' },
    { key: '蛋奶豆制品', name: '蛋奶豆制品', color: '#3b82f6' },
    { key: '主食粮油调味', name: '主食粮油调味', color: '#64748b' },
    { key: '海鲜', name: '生鲜海鲜', color: '#0ea5e9' }
  ];
  const foodTotals: Record<string, number> = Object.fromEntries(foodCatMeta.map(c => [c.key, 0]));
  RAW_RECEIPTS.filter(r => r.status === 'active' && r.scope === 'daily_grocery').forEach(r => {
    (r.items || []).forEach(it => {
      if (Object.prototype.hasOwnProperty.call(foodTotals, it.category)) {
        foodTotals[it.category] += Number(it.line_total || 0);
      }
    });
  });
  const foodCats = foodCatMeta
    .map(c => ({ name: c.name, key: c.key, val: round2(foodTotals[c.key]), color: c.color }))
    .sort((a, b) => b.val - a.val);
  const sum = round2(foodCats.reduce((s, c) => s + c.val, 0));
  const snackVal = round2(foodTotals['零食饮料烘焙'] || 0);
  const seafoodVal = round2(foodTotals['海鲜'] || 0);
  const snackPct = sum > 0 ? ((snackVal / sum) * 100).toFixed(1) : '0.0';
  const seafoodPct = sum > 0 ? ((seafoodVal / sum) * 100).toFixed(1) : '0.0';
  const allMonths = getAllReceiptMonths();
  const monthCount = Math.max(1, allMonths.length);

  const memberships: StoreMembership[] = (typeof HOUSEHOLD_CONFIG !== 'undefined' && Array.isArray(HOUSEHOLD_CONFIG.store_memberships))
    ? HOUSEHOLD_CONFIG.store_memberships
    : [];

  // ------------------------------------------------------------------
  // 1. Dynamic Restaurant Monitor (all active receipt_type === "dining")
  // ------------------------------------------------------------------
  const diningReceipts = RAW_RECEIPTS.filter(r => r.status === 'active' && r.receipt_type === 'dining');
  const restaurantMap: Record<string, RestaurantAggregate> = {};
  diningReceipts.forEach(r => {
    const key = r.store_std || r.store_name || 'Unknown Restaurant';
    if (!restaurantMap[key]) {
      restaurantMap[key] = {
        store: key,
        visits: 0,
        totalSpend: 0,
        dailyVisits: 0,
        tripVisits: 0,
        lastDate: r.date || ''
      };
    }
    const agg = restaurantMap[key];
    agg.visits += 1;
    agg.totalSpend = round2(agg.totalSpend + Number(r.total || 0));
    if (r.scope === 'road_trip') agg.tripVisits += 1;
    else agg.dailyVisits += 1;
    if ((r.date || '') > agg.lastDate) agg.lastDate = r.date || '';
  });

  const restaurantRows = Object.values(restaurantMap).sort((a, b) => b.totalSpend - a.totalSpend || b.visits - a.visits);
  const totalDiningAll = round2(diningReceipts.reduce((s, r) => s + Number(r.total || 0), 0));
  const totalDiningDaily = round2(diningReceipts.filter(r => r.scope !== 'road_trip').reduce((s, r) => s + Number(r.total || 0), 0));
  const totalDiningVisits = diningReceipts.length;

  // Before (Jul-Sep) vs After (Oct-Dec) monthly average comparison
  const splitIdx = allMonths.length >= 2 ? Math.ceil(allMonths.length / 2) : allMonths.length;
  const beforeMonths = allMonths.slice(0, splitIdx);
  const afterMonths = allMonths.slice(splitIdx);
  const beforeSet = new Set(beforeMonths);
  const afterSet = new Set(afterMonths);

  const beforeDiningAll = diningReceipts.filter(r => beforeSet.has((r.date || '').slice(0, 7)));
  const afterDiningAll = diningReceipts.filter(r => afterSet.has((r.date || '').slice(0, 7)));
  const beforeDailyDining = beforeDiningAll.filter(r => r.scope !== 'road_trip');
  const afterDailyDining = afterDiningAll.filter(r => r.scope !== 'road_trip');

  const beforeAvgAll = beforeMonths.length ? round2(beforeDiningAll.reduce((s, r) => s + r.total, 0) / beforeMonths.length) : 0;
  const afterAvgAll = afterMonths.length ? round2(afterDiningAll.reduce((s, r) => s + r.total, 0) / afterMonths.length) : 0;
  const beforeAvgDaily = beforeMonths.length ? round2(beforeDailyDining.reduce((s, r) => s + r.total, 0) / beforeMonths.length) : 0;
  const afterAvgDaily = afterMonths.length ? round2(afterDailyDining.reduce((s, r) => s + r.total, 0) / afterMonths.length) : 0;
  const dailyDropPct = beforeAvgDaily > 0 ? (((beforeAvgDaily - afterAvgDaily) / beforeAvgDaily) * 100).toFixed(1) : '0.0';
  const dailySavedMo = round2(Math.max(0, beforeAvgDaily - afterAvgDaily));
  const beforeRangeLabel = beforeMonths.length
    ? `${beforeMonths[0].slice(2).replace('-', '.')}–${beforeMonths[beforeMonths.length - 1].slice(5)}`
    : '前期';
  const afterRangeLabel = afterMonths.length
    ? `${afterMonths[0].slice(2).replace('-', '.')}–${afterMonths[afterMonths.length - 1].slice(5)}`
    : '后期';

  // ------------------------------------------------------------------
  // 2. Dynamic Travel & Entertainment Summary (Flights / Hotels / Tickets)
  // ------------------------------------------------------------------
  const teReceipts = RAW_RECEIPTS
    .filter(r =>
      r.status === 'active' &&
      (r.scope === 'road_trip' ||
        r.receipt_type === 'entertainment' ||
        (r.items || []).some(it => it.category === '玩乐票务'))
    )
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  const teRows: TravelEntertainmentRow[] = teReceipts.map(r => {
    const bucket = classifyTravelEntertainment(r);
    const nights = (r.items || []).reduce((ns, it) => ns + (it.unit_type === 'night' ? Number(it.quantity || 0) : 0), 0);
    const detail = (r.items || []).map(it => it.product_name_zh || it.product_name_en).filter(Boolean).join(' + ') || r.notes || '—';
    return {
      date: r.date,
      store: (r.store_std || r.store_name || '').split(' (')[0],
      bucket,
      scope: r.scope,
      detail,
      total: round2(r.total),
      nights
    };
  });

  const bucketTotals: Record<TravelTicketBucket, number> = {
    flight: 0,
    hotel: 0,
    transport: 0,
    ticket: 0,
    trip_dining: 0
  };
  const bucketCounts: Record<TravelTicketBucket, number> = {
    flight: 0,
    hotel: 0,
    transport: 0,
    ticket: 0,
    trip_dining: 0
  };
  let totalHotelNights = 0;

  teRows.forEach(row => {
    bucketTotals[row.bucket] = round2(bucketTotals[row.bucket] + row.total);
    bucketCounts[row.bucket] += 1;
    totalHotelNights += row.nights;
  });

  const teGrandTotal = round2(teRows.reduce((s, r) => s + r.total, 0));
  const teTripTotal = round2(teRows.filter(r => r.scope === 'road_trip').reduce((s, r) => s + r.total, 0));
  const teDailyEntTotal = round2(teRows.filter(r => r.scope !== 'road_trip').reduce((s, r) => s + r.total, 0));

  const bucketMeta: Record<TravelTicketBucket, { label: string; cls: string }> = {
    flight: { label: '✈️ 机票航旅', cls: 'b-blue' },
    hotel: { label: '🏨 酒店住宿', cls: 'b-purple' },
    transport: { label: '🚗 租车/渡轮/加油', cls: 'b-gray' },
    ticket: { label: '🎟️ 玩乐票务', cls: 'b-green' },
    trip_dining: { label: '🍽️ 旅途餐饮', cls: 'b-amber' }
  };

  el.innerHTML = `
    <div class="grid grid-2">
      <div class="card">
        <h2>🥗 家庭超市饮食结构体检</h2>
        <p class="subtitle">仅统计「吃进嘴里的」超市食物支出（共 ${monthCount} 个月，合计 ${fmt(sum)}，不含日用个护与外食）</p>
        <div id="dietBars"></div>
        <div class="callout callout-amber" style="margin-top:16px;">
          <strong>体检结论：</strong><br/>
          ✅ <strong>优点</strong>：生鲜蔬菜、水果与蛋奶豆腐蛋白结构均衡，按需高频补货损耗率低。<br/>
          ⚠️ <strong>可优化点</strong>：<strong>零食/烘焙/饮料占比 ${snackPct}%（${fmt(snackVal)}）</strong>，而<strong>生鲜海鲜/鱼类占 ${seafoodPct}%（${fmt(seafoodVal)}）</strong>，可通过下方滑块模拟把部分零食预算置换为优质蛋白。
        </div>
        <div class="sim-box">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
            <strong>🎛️ 饮食预算微调模拟器：</strong>
            <span id="simLabel" class="badge b-blue">缩减零食烘焙 30%</span>
          </div>
          <input type="range" id="snackSlider" min="0" max="60" step="5" value="30" />
          <p id="simResult" style="margin:8px 0 0; font-size:13.5px;"></p>
        </div>
      </div>

      <div class="card">
        <h2>🎟️ 现有会员与积分清单（轻管理、不盲目办卡）</h2>
        <p class="subtitle">读取自 <code>household_config.json</code>，如实记录现有会员与积分体系，省去为低频消费额外办卡的心智成本</p>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>门店</th><th>当前会员 / 积分状态</th><th>费用</th><th>实操建议</th></tr>
            </thead>
            <tbody>
              ${memberships.map(m => `
                <tr>
                  <td><strong>${m.store}</strong></td>
                  <td>${m.status}</td>
                  <td>${renderBadge(m.fee_badge, m.fee_badge_cls || 'b-gray')}</td>
                  <td>${m.tip}</td>
                </tr>
              `).join('') || '<tr><td colspan="4" style="text-align:center;color:var(--muted);">可在 household_config.json 的 store_memberships 中配置门店会员清单</td></tr>'}
            </tbody>
          </table>
        </div>
        <div class="callout callout-green" style="margin-top:14px; margin-bottom:0;">
          <strong>⏱️ 买菜时间成本提醒：</strong><br/>
          平时固定只跑 <strong>2–3 家主力门店</strong> 即可覆盖 95% 家庭白名单需求，把顺路门店串联在同一次出行中，每周可省出 <strong>1.5–2 小时</strong>。
        </div>
      </div>
    </div>

    <div class="card section-gap">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-start; gap:12px; margin-bottom:14px;">
        <div>
          <h2 style="margin:0 0 4px;">🍽️ 外食饭店监控（按门店消费频次与档次自动评级）</h2>
          <p class="subtitle" style="margin:0;">
            自动汇总全部 <code>receipt_type === "dining"</code> 小票（共 <strong>${totalDiningVisits}</strong> 顿，合计 <strong>${fmt(totalDiningAll)}</strong>；其中日常外食 ${fmt(totalDiningDaily)} + 旅途餐饮 ${fmt(round2(totalDiningAll - totalDiningDaily))}）
          </p>
        </div>
        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
          <span style="font-size:12.5px; color:var(--muted); font-weight:600;">人均估算：</span>
          <button class="pill-btn ${diningHeadcountMode === 3 ? 'active' : ''}" data-headcount="3">👨‍👩‍👧 按 3 口之家</button>
          <button class="pill-btn ${diningHeadcountMode === 2 ? 'active' : ''}" data-headcount="2">👫 按 2 位成人</button>
        </div>
      </div>

      ${afterMonths.length > 0 ? `
        <div class="callout callout-blue" style="margin-bottom:16px;">
          <strong>📉 Before (${beforeRangeLabel}) vs. After (${afterRangeLabel}) 外食月均对比：</strong><br/>
          日常外食从优化前 <strong>${fmt(beforeAvgDaily)}/月</strong>（${beforeDailyDining.length} 顿）降至优化后 <strong>${fmt(afterAvgDaily)}/月</strong>（${afterDailyDining.length} 顿），
          月均降幅 <strong>-${dailyDropPct}%</strong>（每月稳稳省下 <strong>${fmt(dailySavedMo)}</strong>）；
          若计入旅途餐饮，全口径外食分别为 <strong>${fmt(beforeAvgAll)}/月</strong> → <strong>${fmt(afterAvgAll)}/月</strong>。
        </div>
      ` : ''}

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>餐厅 / 门店</th>
              <th>消费档次</th>
              <th class="num">到店次数</th>
              <th class="num">累计实付</th>
              <th class="num">单次均价</th>
              <th class="num" id="diningPerPersonHeader">估算人均 (÷${diningHeadcountMode}人)</th>
              <th>场景归属</th>
            </tr>
          </thead>
          <tbody id="restaurantMonitorBody"></tbody>
        </table>
      </div>
    </div>

    <div class="card section-gap">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-start; gap:12px; margin-bottom:14px;">
        <div>
          <h2 style="margin:0 0 4px;">✈️ 机票 · 酒店 · 玩乐票务汇总（Travel &amp; Entertainment）</h2>
          <p class="subtitle" style="margin:0;">
            自动聚合所有 <code>road_trip</code> 旅行出游与 <code>entertainment / 玩乐票务</code> 亲子门票（共 <strong>${teRows.length}</strong> 笔，合计 <strong>${fmt(teGrandTotal)}</strong>：旅行专项 ${fmt(teTripTotal)} + 日常亲子票务 ${fmt(teDailyEntTotal)}）
          </p>
        </div>
        <div>${renderBadge(`全口径合计 ${fmt(teGrandTotal)}`, 'b-blue')}</div>
      </div>

      <div class="grid grid-4" style="margin-bottom:18px;">
        <div class="kpi-card" style="--accent: #2563eb;">
          <div class="kpi-label">✈️ 机票航旅 (Flights)</div>
          <div class="kpi-value">${fmt(bucketTotals.flight)}</div>
          <div class="kpi-sub">${bucketCounts.flight} 笔行程机票</div>
        </div>
        <div class="kpi-card" style="--accent: #7c3aed;">
          <div class="kpi-label">🏨 酒店住宿 (Hotels)</div>
          <div class="kpi-value">${fmt(bucketTotals.hotel)}</div>
          <div class="kpi-sub">${bucketCounts.hotel} 笔住宿 · 共 ${totalHotelNights} 晚</div>
        </div>
        <div class="kpi-card" style="--accent: #64748b;">
          <div class="kpi-label">🚗 租车 / 渡轮 / 加油</div>
          <div class="kpi-value">${fmt(bucketTotals.transport)}</div>
          <div class="kpi-sub">${bucketCounts.transport} 笔交通与沿途加油</div>
        </div>
        <div class="kpi-card" style="--accent: #059669;">
          <div class="kpi-label">🎟️ 玩乐与景区票务</div>
          <div class="kpi-value">${fmt(bucketTotals.ticket)}</div>
          <div class="kpi-sub">${bucketCounts.ticket} 笔动物园 / 博物馆 / 公园 / 水族馆</div>
        </div>
      </div>

      ${bucketTotals.trip_dining > 0 ? `
        <div class="callout callout-green" style="margin-bottom:16px;">
          <strong>🧭 口径核对说明：</strong>上方四项机酒/交通/票务合计 <strong>${fmt(round2(bucketTotals.flight + bucketTotals.hotel + bucketTotals.transport + bucketTotals.ticket))}</strong>，加上旅途餐饮 <strong>${fmt(bucketTotals.trip_dining)}</strong>（${bucketCounts.trip_dining} 笔），总计 <strong>${fmt(teGrandTotal)}</strong>（与 Tab 1 / Tab 3 旅行出游专项 ${fmt(teTripTotal)} + 日常玩乐票务 ${fmt(teDailyEntTotal)} 严丝合缝）。
        </div>
      ` : ''}

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>日期</th>
              <th>分类桶</th>
              <th>场馆 / 航司 / 酒店</th>
              <th>明细摘要</th>
              <th>归属口径</th>
              <th class="num">实付总额</th>
            </tr>
          </thead>
          <tbody>
            ${teRows.map(row => {
              const bm = bucketMeta[row.bucket];
              const scopeBadge = row.scope === 'road_trip'
                ? renderBadge('旅行专项', 'b-green')
                : renderBadge('日常亲子玩乐', 'b-purple');
              return `
                <tr>
                  <td class="mono">${row.date}</td>
                  <td>${renderBadge(bm.label, bm.cls)}</td>
                  <td><strong>${row.store}</strong></td>
                  <td>${row.detail}</td>
                  <td>${scopeBadge}</td>
                  <td class="num"><strong>${fmt(row.total)}</strong></td>
                </tr>
              `;
            }).join('') || '<tr><td colspan="6" style="text-align:center;color:var(--muted);">暂无机酒或玩乐票务记录</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;

  function renderRestaurantRows(): void {
    const tbody = document.getElementById('restaurantMonitorBody');
    const hdr = document.getElementById('diningPerPersonHeader');
    if (hdr) hdr.textContent = `估算人均 (÷${diningHeadcountMode}人)`;
    if (!tbody) return;
    tbody.innerHTML = restaurantRows.map(r => {
      const avgVisit = r.visits > 0 ? round2(r.totalSpend / r.visits) : 0;
      const perPerson = round2(avgVisit / diningHeadcountMode);
      const tier = getRestaurantTier(avgVisit);
      const scopeTags: string[] = [];
      if (r.dailyVisits > 0) scopeTags.push(renderBadge('日常外食', 'b-amber'));
      if (r.tripVisits > 0) scopeTags.push(renderBadge('旅途打卡', 'b-green'));
      return `
        <tr>
          <td><strong>${r.store}</strong><br/><span class="mono">最近：${r.lastDate || '—'}</span></td>
          <td>${renderBadge(tier.label, tier.cls)}</td>
          <td class="num">${r.visits} 次</td>
          <td class="num"><strong>${fmt(r.totalSpend)}</strong></td>
          <td class="num">${fmt(avgVisit)}</td>
          <td class="num"><strong>${fmt(perPerson)}</strong> /人</td>
          <td>${scopeTags.join(' ')}</td>
        </tr>
      `;
    }).join('') || '<tr><td colspan="7" style="text-align:center;color:var(--muted);">暂无外食小票记录</td></tr>';
  }

  renderRestaurantRows();
  el.querySelectorAll<HTMLElement>('button[data-headcount]').forEach(btn => {
    btn.addEventListener('click', () => {
      const val = Number(btn.dataset.headcount);
      diningHeadcountMode = val === 2 ? 2 : 3;
      el.querySelectorAll('button[data-headcount]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderRestaurantRows();
    });
  });

  const dietBarsEl = document.getElementById('dietBars');
  if (dietBarsEl) {
    dietBarsEl.innerHTML = foodCats.map(c => {
      const pct = sum > 0 ? (c.val / sum * 100).toFixed(1) : '0.0';
      return `
        <div class="bar-row">
          <div class="bar-head"><span><strong>${c.name}</strong></span><span>${fmt(c.val)} (${pct}%)</span></div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%; background:${c.color};"></div></div>
        </div>
      `;
    }).join('');
  }

  const slider = document.getElementById('snackSlider') as HTMLInputElement | null;
  if (!slider) return;
  function updateSim(): void {
    if (!slider) return;
    const pct = +slider.value;
    const saved = round2(snackVal * (pct / 100));
    const annualSaved = round2((saved / monthCount) * 12);
    const salmonLbs = (saved / 12.99).toFixed(1);
    const shrimpBags = (saved / 15.99).toFixed(1);
    const simLabelEl = document.getElementById('simLabel');
    const simResultEl = document.getElementById('simResult');
    if (simLabelEl) simLabelEl.textContent = `缩减零食烘焙 ${pct}%`;
    if (simResultEl) {
      simResultEl.innerHTML = pct === 0
        ? `保持当前零食烘焙预算（${monthCount} 个月合计 ${fmt(snackVal)}），生鲜海鲜保持 ${fmt(seafoodVal)}。`
        : `${monthCount} 个月可腾出 <strong>${fmt(saved)}</strong> 预算（年化省 <strong>${fmt(annualSaved)}</strong>），相当于可以额外多买约 <strong>${salmonLbs} 磅三文鱼</strong> 或 <strong>${shrimpBags} 大袋冷冻虾仁</strong>！`;
    }
  }
  slider.addEventListener('input', updateSim);
  updateSim();
}
