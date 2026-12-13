// Sub-tab 2.1: Grocery Guide — Dynamic Store Cards + Whitelist Price DB + Matrix + Multi-Store Routes + Deals

interface GroceryStoreStats {
  store: string;
  trips: number;
  total: number;
  savings: number;
  catSpend: Record<string, number>;
  topItems: Record<string, number>;
}

interface DealEntry {
  date: string;
  store: string;
  name: string;
  paid: number;
  save: number;
}

function renderGroceryGuide(): void {
  const principles: HouseholdPrinciples = (PRICE_DB && PRICE_DB.household_principles) || (HOUSEHOLD_CONFIG && HOUSEHOLD_CONFIG.household_principles) || {};
  const bannerEl = document.getElementById('principlesBanner');
  if (bannerEl) {
    bannerEl.innerHTML = `
      <strong>🧭 家庭采购原则：</strong>
      <span style="margin-right:10px;">① <strong>损耗 ${principles.food_waste_rate || '<5%'}</strong>（按实际食量精准采购）；</span>
      <span style="margin-right:10px;">② <strong>${principles.chase_weekly_deals ? '追周报特价' : '不追周报特价'}</strong>（用反向过滤替代刷传单）；</span>
      <span style="margin-right:10px;">③ <strong>成熟白名单制</strong>（只围绕吃过且认可的熟悉好物比价）；</span>
      <span>④ <strong>全网常态价选店</strong>（围绕 ${(PRICE_DB.skus || []).length} 个核心 SKU 锁定平时最划算的门店）。</span>
    `;
  }

  const gReceipts = RAW_RECEIPTS.filter(r => r.status === 'active' && r.scope === 'daily_grocery');
  const totalSavings = round2(gReceipts.reduce((s, r) => s + Number(r.total_savings || 0), 0));

  // Aggregate top 5 grocery stores dynamically
  const storeStats: Record<string, GroceryStoreStats> = {};
  gReceipts.forEach(r => {
    const s = r.store_std;
    if (!storeStats[s]) storeStats[s] = { store: s, trips: 0, total: 0, savings: 0, catSpend: {}, topItems: {} };
    storeStats[s].trips += 1;
    storeStats[s].total = round2(storeStats[s].total + r.total);
    storeStats[s].savings = round2(storeStats[s].savings + Number(r.total_savings || 0));
    (r.items || []).forEach(it => {
      if (it.line_total > 0) {
        storeStats[s].catSpend[it.category] = (storeStats[s].catSpend[it.category] || 0) + it.line_total;
        const key = it.product_name_zh;
        storeStats[s].topItems[key] = (storeStats[s].topItems[key] || 0) + 1;
      }
    });
  });

  const topStores = Object.values(storeStats).sort((a, b) => b.total - a.total).slice(0, 5);
  const badgeCycle = ['b-blue', 'b-green', 'b-amber', 'b-purple', 'b-gray'];

  const overviewEl = document.getElementById('groceryOverviewCallout');
  if (overviewEl) {
    const topStoreNames = topStores.slice(0, 3).map(s => s.store.split(' (')[0]).join(' / ');
    overviewEl.innerHTML = `
      <strong>💡 家庭采购总评：</strong>全周期共记录 <strong>${gReceipts.length} 次</strong> 超市采购，主力门店为 <strong>${topStoreNames || '本地主力超市'}</strong>，累计通过会员立减与折扣省下 <strong>${fmt(totalSavings)}</strong>。以下卡片、矩阵与动线全部由小票数据自动生成。
    `;
  }

  const storeGuideCardsEl = document.getElementById('storeGuideCards');
  if (storeGuideCardsEl) {
    storeGuideCardsEl.innerHTML = topStores.map((st, idx) => {
      const avg = st.trips > 0 ? st.total / st.trips : 0;
      const topCats = Object.entries(st.catSpend).sort((a, b) => b[1] - a[1]).slice(0, 3);
      const freqItems = Object.entries(st.topItems).sort((a, b) => b[1] - a[1]).slice(0, 3);
      const pros = [
        ...topCats.map(([c, v]) => `主力品类 <strong>${c}</strong>（${fmt(v)}，占 ${(v / Math.max(st.total, 1) * 100).toFixed(0)}%）`),
        freqItems.length ? `高频复购：${freqItems.map(([n, cnt]) => `${n}(×${cnt})`).join('、')}` : ''
      ].filter(Boolean);
      const tip = st.savings > 0
        ? `🏷️ 累计在该店省下 <strong>${fmt(st.savings)}</strong>（含立减 / 清仓折扣）。`
        : `按常态价稳定采购，平均每次客单价 ${fmt(avg)}。`;
      return `
        <div class="store-card">
          <h3>${st.store.split(' (')[0]} <span class="badge ${badgeCycle[idx % badgeCycle.length]}">均单 ${fmt(avg)}</span></h3>
          <div class="store-meta"><span>${st.trips} 次 · 实付 ${fmt(st.total)}</span></div>
          <ul class="store-list">${pros.map(p => `<li>${p}</li>`).join('')}</ul>
          <div style="font-size:12px; color:#475569; background:#f8fafc; padding:8px; border-radius:8px; margin-top:auto;">${tip}</div>
        </div>
      `;
    }).join('');
  }

  // Cross-store comparisons from PRICE_DB.cross_store_comparisons
  const comparisons: CrossStoreComparison[] = (PRICE_DB && Array.isArray(PRICE_DB.cross_store_comparisons)) ? PRICE_DB.cross_store_comparisons : [];
  const compareCard = document.getElementById('compareCard');
  if (comparisons.length === 0 && compareCard) {
    compareCard.style.display = 'none';
  } else if (compareCard) {
    const compCats = Array.from(new Set(comparisons.map(c => c.cat)));
    const bar = document.getElementById('compareFilterBar');
    if (bar) {
      bar.innerHTML = '<button class="pill-btn active" data-cat="all">全部品类</button>' +
        compCats.map(c => `<button class="pill-btn" data-cat="${c}">${c}</button>`).join('');
      const drawCompare = (cat: string): void => {
        const rows = cat === 'all' ? comparisons : comparisons.filter(c => c.cat === cat);
        const tbody = document.querySelector('#compareTable tbody');
        if (!tbody) return;
        tbody.innerHTML = rows.map(r => `
          <tr>
            <td>${renderBadge(r.cat, 'b-blue')}</td>
            <td><strong>${r.item}</strong></td>
            <td style="color:#065f46; font-weight:500;">${r.best}</td>
            <td style="color:#475569;">${r.alt}</td>
            <td>${r.note}</td>
          </tr>
        `).join('');
      };
      drawCompare('all');
      bar.querySelectorAll<HTMLElement>('.pill-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          bar.querySelectorAll('.pill-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          drawCompare(btn.dataset.cat || 'all');
        });
      });
    }
  }

  // Whitelist SKU price DB
  let priceDbCat = 'all';
  const allBtn = document.querySelector('#priceDbFilterBar .pill-btn[data-pcat="all"]');
  if (allBtn) allBtn.textContent = `全部 (${(PRICE_DB.skus || []).length})`;

  function drawPriceDb(): void {
    const searchEl = document.getElementById('priceDbSearch') as HTMLInputElement | null;
    const q = (searchEl?.value || '').trim().toLowerCase();
    const rows = (PRICE_DB.skus || []).filter(s => {
      if (priceDbCat !== 'all' && s.category !== priceDbCat) return false;
      if (q) {
        const hay = `${s.name_zh} ${s.name_en} ${s.category} ${s.best_buy_store} ${s.saving_tip} ${(s.market_prices || []).map(m => m.store).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    const tbody = document.querySelector('#onlineBenchTable tbody');
    if (!tbody) return;
    tbody.innerHTML = rows.map(s => {
      const ha = s.household_actual;
      const yoursStr = ha && ha.price != null
        ? `<strong>${ha.store || ''}</strong>: $${Number(ha.price).toFixed(2)} ${s.unit.replace('$', '')}<br/><span class="mono">${ha.date || ''} ${ha.note ? '· ' + ha.note : ''}</span>`
        : renderBadge('暂未在近期小票出现', 'b-gray');
      const mktStr = (s.market_prices || []).map(m => {
        const pRange = m.price_low === m.price_high
          ? `$${Number(m.price_low).toFixed(2)}`
          : `$${Number(m.price_low).toFixed(2)}–$${Number(m.price_high).toFixed(2)}`;
        return `<div style="margin-bottom:3px;"><strong>${m.store}</strong>: ${pRange} ${s.unit.replace('$', '')} <span class="mono">${m.note || ''}</span></div>`;
      }).join('');
      return `
        <tr>
          <td>${renderBadge(s.category, 'b-blue')}</td>
          <td><strong>${s.name_zh}</strong><br/><span class="mono">${s.name_en} (${s.unit})</span></td>
          <td>${yoursStr}</td>
          <td style="font-size:12.5px;">${mktStr}</td>
          <td>${renderBadge(s.best_buy_store, 'b-green')}</td>
          <td style="font-size:12.5px; color:#334155;">${s.saving_tip}</td>
        </tr>
      `;
    }).join('');
  }
  drawPriceDb();
  document.querySelectorAll<HTMLElement>('#priceDbFilterBar .pill-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#priceDbFilterBar .pill-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      priceDbCat = btn.dataset.pcat || 'all';
      drawPriceDb();
    });
  });
  const searchInput = document.getElementById('priceDbSearch');
  if (searchInput) {
    searchInput.addEventListener('input', drawPriceDb);
  }

  // Store x Category Matrix (dynamic top 5 grocery stores)
  const stores = topStores.map(s => s.store);
  const cats: ItemCategory[] = ['日用家居个护', '零食饮料烘焙', '熟食速食冷冻', '蔬菜', '水果', '肉禽', '蛋奶豆制品', '主食粮油调味', '海鲜'];
  const mat: Record<string, Record<string, number>> = {};
  stores.forEach(s => {
    mat[s] = {};
    cats.forEach(c => { mat[s][c] = 0; });
  });
  gReceipts.forEach(r => {
    if (!mat[r.store_std]) return;
    r.items.forEach(it => {
      if (mat[r.store_std][it.category] !== undefined) mat[r.store_std][it.category] += it.line_total;
    });
  });
  let mHtml = '<table><thead><tr><th>品类</th>' + stores.map(s => `<th class="num">${s.split(' (')[0]}</th>`).join('') + '<th class="num">合计</th></tr></thead><tbody>';
  cats.forEach(c => {
    let rowSum = 0;
    mHtml += `<tr><td><strong>${c}</strong></td>`;
    stores.forEach(s => {
      const v = mat[s][c];
      rowSum += v;
      const bg = v > 150 ? 'background:#dbeafe; font-weight:700; color:#1e40af;' : v > 50 ? 'background:#eff6ff; font-weight:600;' : v === 0 ? 'color:#cbd5e1;' : '';
      mHtml += `<td class="num" style="${bg}">${v > 0 ? fmt(v) : '—'}</td>`;
    });
    mHtml += `<td class="num"><strong>${fmt(rowSum)}</strong></td></tr>`;
  });
  mHtml += '</tbody></table>';
  const matrixEl = document.getElementById('storeCatMatrix');
  if (matrixEl) matrixEl.innerHTML = mHtml;

  // Multi-store routes
  const clearanceKw = ((typeof HOUSEHOLD_CONFIG !== 'undefined' && HOUSEHOLD_CONFIG.evening_clearance_store_keyword) || '').trim().toLowerCase();
  const byDate: Record<string, Receipt[]> = {};
  RAW_RECEIPTS.filter(r => r.status === 'active' && r.scope !== 'road_trip').forEach(r => {
    if (!byDate[r.date]) byDate[r.date] = [];
    byDate[r.date].push(r);
  });
  const routeDates = Object.keys(byDate).filter(d => byDate[d].length >= 2).sort().reverse().slice(0, 12);
  const routesEl = document.getElementById('routesList');
  if (routesEl) {
    routesEl.innerHTML = routeDates.map(d => {
      const arr = byDate[d].sort((a, b) => (a.time || '').localeCompare(b.time || ''));
      const sum = arr.reduce((s, r) => s + r.total, 0);
      const steps = arr.map(r => {
        const isClearance = Boolean(clearanceKw) && (r.store_std || '').toLowerCase().includes(clearanceKw);
        return `<span class="route-step ${isClearance ? 'mega' : ''}">${(r.time || '').slice(0, 5)} ${r.store_std.split(' (')[0]} <strong>${fmt(r.total)}</strong></span>`;
      }).join('<span class="route-arrow">→</span>');
      return `<div class="route-item"><span class="route-date">${d}<br/><span style="font-size:11.5px; color:var(--muted); font-weight:500;">${arr.length} 家 · ${fmt(sum)}</span></span><div style="display:flex; flex-wrap:wrap; align-items:center; gap:6px; flex:1;">${steps}</div></div>`;
    }).join('') || '<p style="color:var(--muted); font-size:13px;">暂无同日多店串联记录。</p>';
  }

  // Deals table
  const deals: DealEntry[] = [];
  gReceipts.forEach(r => {
    r.items.forEach(it => {
      if (it.discount > 0) {
        deals.push({
          date: r.date + ' ' + (r.time || '').slice(0, 5),
          store: r.store_std.split(' (')[0],
          name: it.product_name_zh,
          paid: it.line_total,
          save: it.discount
        });
      }
    });
  });
  deals.sort((a, b) => b.save - a.save);
  const dealsSum = round2(deals.reduce((s, d) => s + d.save, 0));
  const dealsTitle = document.getElementById('dealsCardTitle');
  if (dealsTitle) dealsTitle.textContent = `🏷️ 折扣与清仓战绩榜（累计省下 ${fmt(dealsSum)}）`;
  const dealsTbody = document.querySelector('#dealsTable tbody');
  if (dealsTbody) {
    dealsTbody.innerHTML = deals.slice(0, 40).map(d => `
      <tr>
        <td class="mono">${d.date}</td>
        <td>${d.store}</td>
        <td>${d.name}</td>
        <td class="num">${fmt(d.paid)}</td>
        <td class="num" style="color:var(--green); font-weight:700;">-${fmt(d.save)}</td>
      </tr>
    `).join('') || '<tr><td colspan="5" style="text-align:center;color:var(--muted);">暂无折扣记录</td></tr>';
  }
}
