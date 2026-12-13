// Sub-tab 2.5: Full Receipt & Item Explorer with Month/Scope/Category/Discount/LB filters

type ExplorerMode = 'items' | 'receipts';

interface ExplorerItemRow {
  r: Receipt;
  it: ReceiptItem;
}

let expMode: ExplorerMode = 'items';

function initExplorerControls(): void {
  const monthSelect = document.getElementById('expMonth') as HTMLSelectElement | null;
  if (monthSelect) {
    const monthSet = getAllReceiptMonths().reverse();
    monthSelect.innerHTML = '<option value="all">全部月份</option>' +
      monthSet.map(m => `<option value="${m}">${formatMonthLabel(m)}</option>`).join('');
  }

  const modeItemsBtn = document.getElementById('modeItems');
  const modeReceiptsBtn = document.getElementById('modeReceipts');
  if (modeItemsBtn) {
    modeItemsBtn.textContent = `📋 按商品明细 (${RAW_RECEIPTS.reduce((s, r) => s + (r.items || []).length, 0)} 条)`;
    modeItemsBtn.addEventListener('click', () => {
      expMode = 'items';
      modeItemsBtn.classList.add('active');
      if (modeReceiptsBtn) modeReceiptsBtn.classList.remove('active');
      renderExplorer();
    });
  }
  if (modeReceiptsBtn) {
    modeReceiptsBtn.textContent = `🧾 按小票汇总 (${RAW_RECEIPTS.length} 张)`;
    modeReceiptsBtn.addEventListener('click', () => {
      expMode = 'receipts';
      modeReceiptsBtn.classList.add('active');
      if (modeItemsBtn) modeItemsBtn.classList.remove('active');
      renderExplorer();
    });
  }

  ['expSearch', 'expMonth', 'expScope', 'expCat', 'expOnlyDisc', 'expOnlyLb'].forEach(id => {
    const node = document.getElementById(id);
    if (!node) return;
    node.addEventListener('input', renderExplorer);
    node.addEventListener('change', renderExplorer);
  });
}

function renderExplorer(): void {
  const searchEl = document.getElementById('expSearch') as HTMLInputElement | null;
  const monthEl = document.getElementById('expMonth') as HTMLSelectElement | null;
  const scopeEl = document.getElementById('expScope') as HTMLSelectElement | null;
  const catEl = document.getElementById('expCat') as HTMLSelectElement | null;
  const onlyDiscEl = document.getElementById('expOnlyDisc') as HTMLInputElement | null;
  const onlyLbEl = document.getElementById('expOnlyLb') as HTMLInputElement | null;
  const box = document.getElementById('expTableContainer');
  const statsEl = document.getElementById('expStats');
  if (!box) return;

  const q = (searchEl?.value || '').trim().toLowerCase();
  const month = monthEl?.value || 'all';
  const scope = scopeEl?.value || 'all';
  const cat = catEl?.value || 'all';
  const onlyDisc = Boolean(onlyDiscEl?.checked);
  const onlyLb = Boolean(onlyLbEl?.checked);

  if (expMode === 'items') {
    const rows: ExplorerItemRow[] = [];
    RAW_RECEIPTS.forEach(r => {
      if (month !== 'all' && !r.date.startsWith(month)) return;
      if (scope !== 'all' && r.scope !== scope) return;
      r.items.forEach(it => {
        if (cat !== 'all' && it.category !== cat) return;
        if (onlyDisc && !(it.discount > 0)) return;
        if (onlyLb && !(it.weight_lb > 0)) return;
        const hay = `${r.store_std} ${r.date} ${it.product_name_zh} ${it.product_name_en} ${it.raw_name} ${it.category} ${r.image_file}`.toLowerCase();
        if (q && !hay.includes(q)) return;
        rows.push({ r, it });
      });
    });
    rows.sort((a, b) => b.r.date.localeCompare(a.r.date));
    const total = rows.reduce((s, x) => s + x.it.line_total, 0);
    if (statsEl) {
      statsEl.innerHTML = `共匹配 <strong>${rows.length}</strong> 条商品明细 · 合计税前金额 <strong>${fmt(total)}</strong>`;
    }
    box.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>日期</th><th>商店</th><th>品类</th><th>中文商品名</th><th>小票原文</th>
            <th class="num">重量/规格</th><th class="num">实付</th><th class="num">折扣</th><th>凭证</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map(({ r, it }) => {
            const wStr = it.weight_lb > 0 ? `${it.weight_lb.toFixed(2)}lb ($${(it.line_total/it.weight_lb).toFixed(2)}/lb)` : `${it.quantity} ${it.unit_type}`;
            return `
              <tr>
                <td class="mono">${r.date}</td>
                <td>${r.store_std.split(' (')[0]}</td>
                <td>${renderBadge(it.category, 'b-gray')}</td>
                <td><strong>${it.product_name_zh}</strong></td>
                <td class="mono">${it.raw_name}</td>
                <td class="num mono">${wStr}</td>
                <td class="num"><strong>${fmt(it.line_total)}</strong></td>
                <td class="num" style="color:var(--green);">${it.discount > 0 ? '-' + fmt(it.discount) : '—'}</td>
                <td class="mono">${r.image_file.replace(/\.(jpg|jpeg|png|heic)$/i, '')}</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    `;
  } else {
    const rows = RAW_RECEIPTS.filter(r => {
      if (month !== 'all' && !r.date.startsWith(month)) return false;
      if (scope !== 'all' && r.scope !== scope) return false;
      if (onlyDisc && !(r.total_savings > 0)) return false;
      const hay = `${r.store_std} ${r.store_name} ${r.date} ${r.notes} ${r.image_file} ${r.items.map(i => i.product_name_zh).join(' ')}`.toLowerCase();
      if (q && !hay.includes(q)) return false;
      return true;
    }).sort((a, b) => b.date.localeCompare(a.date));
    const total = rows.filter(r => r.status === 'active' || r.status === 'cancelled_pair').reduce((s, r) => s + r.total, 0);
    if (statsEl) {
      statsEl.innerHTML = `共匹配 <strong>${rows.length}</strong> 张小票 · 有效实付合计 <strong>${fmt(total)}</strong>（点击任意行展开商品明细）`;
    }
    box.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>凭证 ID</th><th>日期/时间</th><th>归属</th><th>商店</th><th class="num">件数</th>
            <th class="num">税费</th><th class="num">实付总额</th><th class="num">省下</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map((r, idx) => {
            const sl = SCOPE_LABELS[r.scope] || { text: r.scope, cls: 'b-gray' };
            return `
              <tr class="rcp-row" onclick="document.getElementById('rcp-det-${idx}').classList.toggle('open')">
                <td class="mono">▶ ${r.image_file.replace(/\.(jpg|jpeg|png|heic)$/i, '')}</td>
                <td class="mono">${r.date} ${(r.time||'').slice(0,5)}</td>
                <td>${renderBadge(sl.text, sl.cls)}</td>
                <td><strong>${r.store_std}</strong></td>
                <td class="num">${r.items.length}</td>
                <td class="num">${fmt(r.tax)}</td>
                <td class="num"><strong>${fmt(r.total)}</strong></td>
                <td class="num" style="color:var(--green);">${r.total_savings > 0 ? '-' + fmt(r.total_savings) : '—'}</td>
              </tr>
              <tr class="rcp-detail" id="rcp-det-${idx}">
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
    `;
  }
}
