// Sub-tab 2.3: Dynamic Restock Cadence + Pet & FSA Ledger + Durable Warranty Index

interface RestockHistoryEntry {
  date: string;
  qty: string;
  price: number;
}

interface RestockHistoryGroup {
  item: string;
  store: string;
  entries: RestockHistoryEntry[];
}

interface PetFsaRow {
  date: string;
  store: string;
  desc: string;
  total: number;
}

interface WarrantyRow {
  date: string;
  store: string;
  title: string;
  raw: string;
  amount: number;
  file: string;
  badge: string;
}

const SHOPPING_CHECKED_KEY = 'hl_shopping_checked';
let selectedShopStore: string = 'all';

function loadShoppingChecked(): Set<string> {
  try {
    const raw = localStorage.getItem(SHOPPING_CHECKED_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr.map(String)) : new Set();
  } catch (_) {
    return new Set();
  }
}

function saveShoppingChecked(set: Set<string>): void {
  try {
    localStorage.setItem(SHOPPING_CHECKED_KEY, JSON.stringify(Array.from(set)));
  } catch (_) {}
}

function renderRestock(): void {
  // 0. Build Quick 30-Second Pre-Grocery Checklist (whitelist SKUs × latest purchase date × cadence)
  const latestReceiptDateStr = RAW_RECEIPTS.filter(r => r.status === 'active' && r.date)
    .map(r => r.date)
    .sort()
    .slice(-1)[0] || '2026-12-31';
  const latestRefMs = new Date(latestReceiptDateStr + 'T00:00:00').getTime();

  const lastBuyMap: Record<string, { lastDate: string; avgDays: number; count: number }> = {};
  const byZhDates: Record<string, string[]> = {};
  RAW_RECEIPTS.filter(r => r.status === 'active' && r.scope === 'daily_grocery').forEach(r => {
    (r.items || []).forEach(it => {
      if (!(it.line_total > 0)) return;
      const key = (it.product_name_zh || '').trim();
      if (!key) return;
      if (!byZhDates[key]) byZhDates[key] = [];
      byZhDates[key].push(r.date);
    });
  });
  Object.entries(byZhDates).forEach(([name, rawDates]) => {
    const dates = Array.from(new Set(rawDates)).sort();
    let avgDays = 0;
    if (dates.length >= 2) {
      let sum = 0;
      for (let i = 1; i < dates.length; i++) {
        const d1 = new Date(dates[i - 1] + 'T00:00:00').getTime();
        const d2 = new Date(dates[i] + 'T00:00:00').getTime();
        sum += Math.max(1, Math.round((d2 - d1) / 86400000));
      }
      avgDays = Math.round(sum / (dates.length - 1));
    }
    lastBuyMap[name] = { lastDate: dates[dates.length - 1], avgDays, count: dates.length };
  });

  const whitelistSkus = (PRICE_DB && Array.isArray(PRICE_DB.skus)) ? PRICE_DB.skus : [];
  const shopItems = whitelistSkus.map(sku => {
    const storeShort = (sku.best_buy_store || '待选门店').split(' (')[0];
    const matchEntry = lastBuyMap[sku.name_zh] || Object.entries(lastBuyMap).find(([k]) => k.includes(sku.name_zh.slice(0, 3)) || sku.name_zh.includes(k.slice(0, 3)))?.[1];
    let statusText = '📋 白名单';
    let statusCls = 'b-gray';
    let isDue = false;
    let lastDateStr = sku.household_actual?.date || '—';
    if (matchEntry) {
      lastDateStr = matchEntry.lastDate;
      const daysSince = Math.max(0, Math.round((latestRefMs - new Date(matchEntry.lastDate + 'T00:00:00').getTime()) / 86400000));
      if (matchEntry.avgDays > 0 && daysSince >= Math.round(matchEntry.avgDays * 0.8)) {
        isDue = true;
        statusText = `🔴 建议补货 (${daysSince}天前)`;
        statusCls = 'b-red';
      } else {
        statusText = `🟢 近期已买 (${daysSince}天前)`;
        statusCls = 'b-green';
      }
    }
    const basePrice = sku.household_actual && sku.household_actual.price !== null && sku.household_actual.price !== undefined
      ? `$${Number(sku.household_actual.price).toFixed(2)}`
      : (sku.market_prices && sku.market_prices.length
        ? `$${sku.market_prices[0].price_low.toFixed(2)}–$${sku.market_prices[0].price_high.toFixed(2)}`
        : '—');
    return {
      id: sku.id || sku.name_zh,
      name: sku.name_zh,
      store: storeShort,
      priceText: `${basePrice} ${sku.unit || ''}`.trim(),
      lastDate: lastDateStr,
      statusText,
      statusCls,
      isDue
    };
  }).sort((a, b) => Number(b.isDue) - Number(a.isDue) || a.store.localeCompare(b.store));

  const shopStores = Array.from(new Set(shopItems.map(x => x.store))).sort();
  if (selectedShopStore !== 'all' && !shopStores.includes(selectedShopStore)) {
    selectedShopStore = 'all';
  }
  const checkedSet = loadShoppingChecked();
  const visibleShopItems = selectedShopStore === 'all'
    ? shopItems
    : shopItems.filter(x => x.store === selectedShopStore);
  const dueCount = shopItems.filter(x => x.isDue && !checkedSet.has(x.id)).length;

  // 1. Dynamically compute restock cadence from recurring grocery items (>= 4 purchases)
  const itemHistory: Record<string, RestockHistoryGroup> = {};
  RAW_RECEIPTS.filter(r => r.status === 'active' && r.scope === 'daily_grocery')
    .sort((a, b) => a.date.localeCompare(b.date))
    .forEach(r => {
      (r.items || []).forEach(it => {
        if (!(it.line_total > 0)) return;
        const key = `${r.store_std}|||${it.product_name_zh}`;
        if (!itemHistory[key]) {
          itemHistory[key] = { item: it.product_name_zh, store: r.store_std.split(' (')[0], entries: [] };
        }
        itemHistory[key].entries.push({
          date: r.date,
          qty: it.weight_lb > 0 ? `${it.weight_lb.toFixed(1)}lb` : `${it.quantity}${it.unit_type}`,
          price: it.line_total
        });
      });
    });

  const restockRows = Object.values(itemHistory)
    .filter(x => x.entries.length >= 4)
    .map(x => {
      const dates = Array.from(new Set(x.entries.map(e => e.date))).sort();
      let avgDays = 0;
      if (dates.length >= 2) {
        let sumDiff = 0;
        for (let i = 1; i < dates.length; i++) {
          const d1 = new Date(dates[i - 1] + 'T00:00:00');
          const d2 = new Date(dates[i] + 'T00:00:00');
          sumDiff += Math.max(1, Math.round((d2.getTime() - d1.getTime()) / 86400000));
        }
        avgDays = Math.round(sumDiff / (dates.length - 1));
      }
      const recentDates = dates.slice(-4).map(d => d.slice(5)).join(' → ');
      const lastPrice = x.entries[x.entries.length - 1].price;
      const badge = avgDays <= 14 ? 'b-green' : avgDays <= 25 ? 'b-blue' : 'b-amber';
      return {
        item: x.item,
        store: x.store,
        dates: (dates.length > 4 ? '… → ' : '') + recentDates,
        count: dates.length,
        avgDays,
        cadence: avgDays > 0 ? `每 ~${avgDays} 天` : `${dates.length} 次`,
        badge,
        qty: x.entries[x.entries.length - 1].qty,
        tip: `共复购 ${dates.length} 次 · 最近一次实付 <strong>${fmt(lastPrice)}</strong>`
      };
    })
    .sort((a, b) => b.count - a.count || a.avgDays - b.avgDays)
    .slice(0, 10);

  // 2. Dynamically extract Pet & Pharmacy/FSA items
  const petRows: PetFsaRow[] = [];
  RAW_RECEIPTS.filter(r => r.status === 'active').forEach(r => {
    const storeLower = (r.store_std || '').toLowerCase();
    const isPetOrPharm = r.receipt_type === 'pet' || r.receipt_type === 'pharmacy' || storeLower.includes('pet') || storeLower.includes('cvs') || storeLower.includes('walgreens');
    (r.items || []).forEach(it => {
      const zh = it.product_name_zh || '';
      const en = (it.product_name_en || '').toLowerCase();
      const raw = (it.raw_name || '').toUpperCase();
      const isMatch = isPetOrPharm || it.category === '宠物用品医疗' || it.category === '医疗与药房' || raw.includes('-PET') || zh.includes('宠物') || zh.includes('猫') || zh.includes('FSA') || en.includes('cat') || en.includes('fsa');
      if (!isMatch || !(it.line_total > 0)) return;
      let totalInclTax: number;
      if ((r.items || []).length === 1) {
        totalInclTax = round2(r.total);
      } else {
        const taxRate = Number(r.subtotal || 0) > 0 ? (Number(r.tax || 0) / Number(r.subtotal)) : 0;
        totalInclTax = round2(it.line_total * (1 + taxRate));
      }
      const tag = (r.receipt_type === 'pharmacy' || it.category === '医疗与药房' || zh.includes('FSA') || en.includes('fsa'))
        ? renderBadge('FSA / 药房', 'b-green')
        : renderBadge('宠物', 'b-purple');
      petRows.push({
        date: r.date,
        store: (r.store_std || r.store_name || '').split(' (')[0],
        desc: `${tag} ${zh}`,
        total: totalInclTax
      });
    });
  });
  petRows.sort((a, b) => b.date.localeCompare(a.date));
  const petTotal = round2(petRows.reduce((s, r) => s + r.total, 0));

  // 3. Dynamically build Durable Warranty & Special Refund/Return Index
  const warrantyRows: WarrantyRow[] = [];
  RAW_RECEIPTS.forEach(r => {
    if (r.status === 'active') {
      getReceiptDurableItems(r).forEach(({ item: it, amount }) => {
        warrantyRows.push({
          date: r.date,
          store: r.store_std.split(' (')[0],
          title: it.product_name_zh,
          raw: it.raw_name,
          amount,
          file: r.image_file,
          badge: renderBadge('耐用品质保凭证', 'b-amber')
        });
      });
    } else if (r.status === 'special_excluded' || r.status === 'cancelled_pair') {
      warrantyRows.push({
        date: r.date,
        store: r.store_std.split(' (')[0],
        title: r.notes || (r.total < 0 ? '大额退款凭证' : '买退抵消/特殊凭证'),
        raw: r.items.map(i => i.raw_name).join(', ').slice(0, 48),
        amount: r.total,
        file: r.image_file,
        badge: r.total < 0 ? renderBadge('退款核对入账', 'b-green') : renderBadge('已抵消闭环', 'b-gray')
      });
    }
  });
  warrantyRows.sort((a, b) => b.date.localeCompare(a.date));

  const el = document.getElementById('tab-restock');
  if (!el) return;
  el.innerHTML = `
    <div class="card" id="quickShoppingCard" style="margin-bottom: 22px;">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-start; gap:10px; margin-bottom:12px;">
        <div>
          <h2 style="margin:0 0 4px;">🛍️ 出门买菜 30 秒速查清单（待补货 ${dueCount} 项）</h2>
          <p class="subtitle" style="margin:0;">聚合「补货周期 + 核心白名单常态价 + 首选门店」；勾选状态自动保存在本地浏览器，站超市门口一眼看完</p>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:8px;">
          <button type="button" class="pill-btn" id="copyShoppingListBtn">📋 复制待买清单</button>
          <button type="button" class="pill-btn" id="resetShoppingListBtn">🔄 重置勾选</button>
        </div>
      </div>
      <div class="filter-bar" id="shopStoreFilterBar" style="margin-bottom:12px;">
        <button type="button" class="pill-btn ${selectedShopStore === 'all' ? 'active' : ''}" data-shop-store="all">全部门店 (${shopItems.length})</button>
        ${shopStores.map(s => `<button type="button" class="pill-btn ${selectedShopStore === s ? 'active' : ''}" data-shop-store="${s}">${s}</button>`).join('')}
      </div>
      <div class="shop-checklist">
        ${visibleShopItems.map(it => {
          const isChecked = checkedSet.has(it.id);
          return `
            <label class="shop-row ${isChecked ? 'checked' : ''}" data-shop-id="${it.id}">
              <input type="checkbox" class="shop-check" data-shop-id="${it.id}" ${isChecked ? 'checked' : ''} />
              <div class="shop-row-main">
                <div class="shop-row-title">${it.name}</div>
                <div class="shop-row-meta">
                  <span>${it.store}</span>
                  <span class="mono">上次 ${it.lastDate}</span>
                  ${renderBadge(it.statusText, it.statusCls)}
                </div>
              </div>
              <div class="shop-price-pill mono">${it.priceText}</div>
            </label>
          `;
        }).join('') || '<div style="font-size:13px; color:var(--muted);">当前门店暂无白名单 SKU。</div>'}
      </div>
      <div id="shopCopyToast" style="display:none; margin-top:10px; font-size:12.5px; font-weight:600; color:var(--green);"></div>
    </div>

    <div class="card">
      <h2>🔁 高频刚需补货周期表（自动按小票复购间隔测算）</h2>
      <p class="subtitle">根据历史小票真实复购日期自动计算平均补货周期，防断货、防买重</p>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>高频刚需商品</th>
              <th>主力门店</th>
              <th>近期实测购买日期</th>
              <th>平均补货周期</th>
              <th>最近单次用量</th>
              <th>复购统计与参考价</th>
            </tr>
          </thead>
          <tbody>
            ${restockRows.map(r => `
              <tr>
                <td><strong>${r.item}</strong></td>
                <td>${r.store}</td>
                <td class="mono">${r.dates}</td>
                <td>${renderBadge(r.cadence, r.badge)}</td>
                <td>${r.qty}</td>
                <td>${r.tip}</td>
              </tr>
            `).join('') || '<tr><td colspan="6" style="text-align:center;color:var(--muted);">复购达到 4 次以上的商品将自动出现在此处</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>

    <div class="grid grid-2 section-gap">
      <div class="card">
        <h2>🐾 宠物与药房 FSA 专项明细</h2>
        <p class="subtitle">自动从日常小票中提取全部宠物耗材与 FSA 合规药房支出（合计 ${fmt(petTotal)}）</p>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>日期</th><th>商店</th><th>商品明细</th><th class="num">含税实付</th></tr>
            </thead>
            <tbody>
              ${petRows.map(p => `
                <tr><td class="mono">${p.date}</td><td>${p.store}</td><td>${p.desc}</td><td class="num">${fmt(p.total)}</td></tr>
              `).join('') || '<tr><td colspan="4" style="text-align:center;color:var(--muted);">暂无宠物或药房 FSA 记录</td></tr>'}
            </tbody>
          </table>
        </div>
        <div class="callout callout-blue" style="margin-top:14px; margin-bottom:0;">
          <strong>省钱提示：</strong>宠物主粮与猫砂稳定品牌后，使用 Autoship 定期购通常可再省 5%–10%；药房非处方常备药与日用医疗用品保留小票即可用于年度 FSA 报销。
        </div>
      </div>

      <div class="card">
        <h2>🛡️ 大件电子质保 / 退货 / 退款索引库</h2>
        <p class="subtitle">纸质热敏小票 3–6 个月就会褪色，系统自动为所有高价值耐用品与大额退款建立永久数字化凭证索引</p>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>日期</th><th>商店</th><th>大件商品 / 凭证</th><th class="num">金额</th><th>凭证 ID &amp; 状态</th></tr>
            </thead>
            <tbody>
              ${warrantyRows.map(w => `
                <tr>
                  <td class="mono">${w.date}</td>
                  <td>${w.store}</td>
                  <td><strong>${w.title}</strong><br/><span class="mono">${w.raw}</span></td>
                  <td class="num" style="${w.amount < 0 ? 'color:var(--green);' : ''}"><strong>${fmt(w.amount)}</strong></td>
                  <td><code>${w.file}</code><br/>${w.badge}</td>
                </tr>
              `).join('') || '<tr><td colspan="5" style="text-align:center;color:var(--muted);">暂无耐用品大件或特殊退款记录</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  el.querySelectorAll<HTMLElement>('#shopStoreFilterBar .pill-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedShopStore = btn.dataset.shopStore || 'all';
      renderRestock();
    });
  });

  el.querySelectorAll<HTMLInputElement>('.shop-check').forEach(cb => {
    cb.addEventListener('change', () => {
      const id = cb.dataset.shopId;
      if (!id) return;
      const next = loadShoppingChecked();
      if (cb.checked) next.add(id);
      else next.delete(id);
      saveShoppingChecked(next);
      const row = cb.closest('.shop-row');
      if (row) row.classList.toggle('checked', cb.checked);
    });
  });

  const resetBtn = document.getElementById('resetShoppingListBtn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      saveShoppingChecked(new Set());
      renderRestock();
    });
  }

  const copyBtn = document.getElementById('copyShoppingListBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const currentChecked = loadShoppingChecked();
      const pending = visibleShopItems.filter(it => !currentChecked.has(it.id));
      const grouped: Record<string, typeof pending> = {};
      pending.forEach(it => {
        if (!grouped[it.store]) grouped[it.store] = [];
        grouped[it.store].push(it);
      });
      const text = Object.keys(grouped).length
        ? Object.entries(grouped)
          .map(([st, list]) => `【${st}】\n` + list.map(x => `- [ ] ${x.name}（基准 ${x.priceText}）`).join('\n'))
          .join('\n\n')
        : '所有清单项目都已勾选！';
      const toast = document.getElementById('shopCopyToast');
      try {
        await navigator.clipboard.writeText(text);
        if (toast) {
          toast.style.display = 'block';
          toast.textContent = `✅ 已复制 ${pending.length} 项待买清单到剪贴板`;
          setTimeout(() => { toast.style.display = 'none'; }, 2400);
        }
      } catch (_) {
        if (toast) {
          toast.style.display = 'block';
          toast.style.color = 'var(--amber)';
          toast.textContent = '浏览器剪贴板受限，请手动截图或勾选使用。';
        }
      }
    });
  }
}
