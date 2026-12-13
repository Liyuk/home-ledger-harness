// Sub-tab 2.2: Inflation & Price Radar — Fully Dynamic Recurring SKU Tracker + Weighted $/LB Table

interface RadarPricePoint {
  d: string;
  p: number;
  raw: string;
  img: string;
  disc: boolean;
}

interface RadarSkuSeries {
  key: string;
  store: string;
  unit: string;
  category: ItemCategory;
  points: RadarPricePoint[];
}

interface RadarSkuStats extends RadarSkuSeries {
  first: number;
  last: number;
  minP: number;
  maxP: number;
  chg: number;
  spread: number;
}

interface WeightedItemRow {
  date: string;
  store: string;
  cat: ItemCategory;
  name: string;
  lb: number;
  perLb: number;
  total: number;
}

function renderRadar(): void {
  // Dynamically group recurring grocery SKUs by (store_std, product_name_zh)
  const skuMap: Record<string, RadarSkuSeries> = {};
  RAW_RECEIPTS.filter(r => r.status === 'active' && r.scope === 'daily_grocery')
    .sort((a, b) => a.date.localeCompare(b.date))
    .forEach(r => {
      (r.items || []).forEach(it => {
        if (!(it.line_total > 0)) return;
        const usePerLb = Number(it.weight_lb || 0) > 0;
        const val = usePerLb
          ? round2(it.line_total / it.weight_lb)
          : round2(it.line_total / Math.max(1, it.quantity || 1));
        if (!(val > 0)) return;
        const mapKey = `${r.store_std}|||${it.product_name_zh}`;
        if (!skuMap[mapKey]) {
          skuMap[mapKey] = {
            key: it.product_name_zh,
            store: r.store_std.split(' (')[0],
            unit: usePerLb ? '$/lb' : `$/${it.unit_type || '件'}`,
            category: it.category,
            points: []
          };
        }
        const pts = skuMap[mapKey].points;
        if (!pts.some(p => p.d === r.date && p.p === val)) {
          pts.push({
            d: r.date,
            p: val,
            raw: it.raw_name,
            img: r.image_file.replace(/\.(jpg|jpeg|png|heic)$/i, ''),
            disc: it.discount > 0
          });
        }
      });
    });

  const recurring: RadarSkuStats[] = Object.values(skuMap)
    .filter(s => s.points.length >= 3)
    .map(s => {
      const prices = s.points.map(p => p.p);
      const first = prices[0];
      const last = prices[prices.length - 1];
      const minP = Math.min(...prices);
      const maxP = Math.max(...prices);
      const chg = first > 0 ? ((last - first) / first) * 100 : 0;
      const spread = minP > 0 ? ((maxP - minP) / minP) * 100 : 0;
      return { ...s, first, last, minP, maxP, chg, spread };
    });

  // Sort for display: prioritize biggest movers + most frequent
  const tracked = [...recurring]
    .sort((a, b) => (Math.abs(b.chg) * 0.6 + b.points.length * 4) - (Math.abs(a.chg) * 0.6 + a.points.length * 4))
    .slice(0, 10);

  // Build 4 dynamic KPI cards
  const biggestUp = [...recurring].sort((a, b) => b.chg - a.chg)[0];
  const biggestDown = [...recurring].sort((a, b) => a.chg - b.chg)[0];
  const rockSteady = [...recurring].sort((a, b) => a.spread - b.spread || b.points.length - a.points.length)[0];
  const mostVolatile = [...recurring].sort((a, b) => b.spread - a.spread)[0];

  renderKpiGrid('radarKpiGrid', [
    biggestUp ? {
      accent: 'var(--red)',
      label: `🚨 最大涨幅预警 · ${biggestUp.key}`,
      valueHtml: `${biggestUp.chg >= 0 ? '+' : ''}${biggestUp.chg.toFixed(1)}%`,
      subHtml: `${biggestUp.store}：$${biggestUp.first.toFixed(2)} (${biggestUp.points[0].d.slice(5)}) → $${biggestUp.last.toFixed(2)} (${biggestUp.points[biggestUp.points.length - 1].d.slice(5)}) ${biggestUp.unit}`
    } : { accent: 'var(--red)', label: '涨幅预警', valueHtml: '—', subHtml: '暂无足够复购样本' },
    biggestDown ? {
      accent: 'var(--green)',
      label: `🎉 最大降幅抄底 · ${biggestDown.key}`,
      valueHtml: `${biggestDown.chg >= 0 ? '+' : ''}${biggestDown.chg.toFixed(1)}%`,
      subHtml: `${biggestDown.store}：$${biggestDown.first.toFixed(2)} → $${biggestDown.last.toFixed(2)} ${biggestDown.unit}（共 ${biggestDown.points.length} 次实测）`
    } : { accent: 'var(--green)', label: '降幅抄底', valueHtml: '—', subHtml: '暂无足够复购样本' },
    mostVolatile ? {
      accent: 'var(--amber)',
      label: `⚠️ 最大振幅波动 · ${mostVolatile.key}`,
      valueHtml: `±${mostVolatile.spread.toFixed(1)}%`,
      subHtml: `${mostVolatile.store}：区间 $${mostVolatile.minP.toFixed(2)} – $${mostVolatile.maxP.toFixed(2)} ${mostVolatile.unit}`
    } : { accent: 'var(--amber)', label: '振幅波动', valueHtml: '—', subHtml: '暂无足够复购样本' },
    rockSteady ? {
      accent: 'var(--primary)',
      label: `⚓ 价格铁稳锚点 · ${rockSteady.key}`,
      valueHtml: `${rockSteady.spread.toFixed(1)}% 波动`,
      subHtml: `${rockSteady.store}：${rockSteady.points.length} 次实测稳定在 $${rockSteady.minP.toFixed(2)} ${rockSteady.unit}`
    } : { accent: 'var(--primary)', label: '价格锚点', valueHtml: '—', subHtml: '暂无足够复购样本' }
  ]);

  const btnBox = document.getElementById('radarButtons');
  if (btnBox) {
    btnBox.innerHTML = tracked.map((t, idx) => `<button class="pill-btn ${idx === 0 ? 'active' : ''}" data-idx="${idx}">${t.key} (${t.points.length}次)</button>`).join('');
  }

  function drawTracked(idx: number): void {
    const t = tracked[idx];
    if (!t) return;
    const prices = t.points.map(p => p.p);

    const tc = getActiveTheme().chartColors;
    const lineColor = t.chg > 5 ? tc.danger : t.chg < -5 ? tc.positive : tc.primary;
    destroyChart('radar');
    charts.radar = new Chart(document.getElementById('radarChart'), {
      type: 'line',
      data: {
        labels: t.points.map(p => p.d),
        datasets: [{
          label: `${t.key} (${t.unit})`,
          data: prices,
          borderColor: lineColor,
          backgroundColor: lineColor + '22',
          fill: true, tension: 0.25, pointRadius: 6, pointHoverRadius: 8
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        scales: {
          x: { grid: { color: tc.grid }, ticks: { color: tc.mutedText } },
          y: { beginAtZero: false, grid: { color: tc.grid }, ticks: { color: tc.mutedText, callback: (v: number | string) => '$' + Number(v).toFixed(2) } }
        },
        plugins: {
          legend: { labels: { color: tc.text } },
          tooltip: { callbacks: { label: (ctx: any) => ` $${Number(ctx.parsed.y).toFixed(2)} (${t.unit})` } }
        }
      }
    });

    const trendNote = t.chg > 10
      ? `趋势提示：近期呈明显上涨趋势（+${t.chg.toFixed(1)}%），建议留意同品类应季平替或等待回落。`
      : t.chg < -10
        ? `趋势提示：近期价格显著回落（${t.chg.toFixed(1)}%），正处于高性价比应季抄底区间。`
        : `趋势提示：全周期价格保持稳健（区间振幅 ${t.spread.toFixed(1)}%），属于可靠的日常主食/生鲜锚点。`;

    const insightBox = document.getElementById('radarInsightBox');
    if (insightBox) {
      insightBox.innerHTML = `
        <div class="callout ${t.chg > 5 ? 'callout-amber' : t.chg < -5 ? 'callout-green' : 'callout-blue'}">
          <h3 style="margin:0 0 8px;">${t.key} · ${t.store}</h3>
          <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:10px; margin-bottom:12px;">
            <div style="background:var(--surface); padding:10px; border-radius:8px; text-align:center; border:1px solid var(--border);">
              <div style="font-size:11.5px; color:var(--muted);">历史最低</div>
              <div style="font-size:18px; font-weight:800; color:var(--green);">$${t.minP.toFixed(2)}</div>
            </div>
            <div style="background:var(--surface); padding:10px; border-radius:8px; text-align:center; border:1px solid var(--border);">
              <div style="font-size:11.5px; color:var(--muted);">历史最高</div>
              <div style="font-size:18px; font-weight:800; color:var(--red);">$${t.maxP.toFixed(2)}</div>
            </div>
            <div style="background:var(--surface); padding:10px; border-radius:8px; text-align:center; border:1px solid var(--border);">
              <div style="font-size:11.5px; color:var(--muted);">首末涨跌幅</div>
              <div style="font-size:18px; font-weight:800;">${t.chg > 0 ? '+' : ''}${t.chg.toFixed(1)}%</div>
            </div>
          </div>
          <p style="margin:0 0 10px;">${trendNote}</p>
          <div style="font-size:12px; color:#334155; background:rgba(255,255,255,0.75); border-radius:8px; padding:8px 10px; max-height:160px; overflow-y:auto;">
            <strong>📄 小票来源明细（每点 100% 可追溯）：</strong>
            ${t.points.map(p => `<div class="mono" style="margin-top:3px;">${p.d} · ${p.img} · $${p.p.toFixed(2)} ${p.disc ? '[折扣]' : ''} · ${p.raw}</div>`).join('')}
          </div>
        </div>
      `;
    }
  }
  if (tracked.length) drawTracked(0);
  if (btnBox) {
    btnBox.querySelectorAll<HTMLElement>('.pill-btn').forEach(b => {
      b.addEventListener('click', () => {
        btnBox.querySelectorAll('.pill-btn').forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        drawTracked(Number(b.dataset.idx || 0));
      });
    });
  }

  // All weighted items table
  const lbItems: WeightedItemRow[] = [];
  RAW_RECEIPTS.filter(r => r.status === 'active' && r.scope === 'daily_grocery').forEach(r => {
    r.items.forEach(it => {
      if (it.weight_lb > 0 && it.line_total > 0) {
        lbItems.push({
          date: r.date,
          store: r.store_std,
          cat: it.category,
          name: it.product_name_zh,
          lb: it.weight_lb,
          perLb: it.line_total / it.weight_lb,
          total: it.line_total
        });
      }
    });
  });

  // Populate store filter dynamically
  const lbStoreSelect = document.getElementById('lbStoreFilter') as HTMLSelectElement | null;
  if (lbStoreSelect) {
    const stores = Array.from(new Set(lbItems.map(x => x.store))).sort();
    lbStoreSelect.innerHTML = '<option value="all">全部门店</option>' +
      stores.map(s => `<option value="${s}">${s.split(' (')[0]}</option>`).join('');
  }

  function drawLbTable(): void {
    const catEl = document.getElementById('lbCatFilter') as HTMLSelectElement | null;
    const stEl = document.getElementById('lbStoreFilter') as HTMLSelectElement | null;
    const sortEl = document.getElementById('lbSort') as HTMLSelectElement | null;
    const cat = catEl?.value || 'all';
    const st = stEl?.value || 'all';
    const sort = sortEl?.value || 'price_asc';

    const rows = lbItems.filter(x => (cat === 'all' || x.cat === cat) && (st === 'all' || x.store === st));
    if (sort === 'price_asc') rows.sort((a, b) => a.perLb - b.perLb);
    else if (sort === 'price_desc') rows.sort((a, b) => b.perLb - a.perLb);
    else rows.sort((a, b) => b.date.localeCompare(a.date));

    const tbody = document.querySelector('#lbTable tbody');
    if (!tbody) return;
    tbody.innerHTML = rows.map(r => `
      <tr>
        <td class="mono">${r.date}</td>
        <td>${r.store.split(' (')[0]}</td>
        <td>${renderBadge(r.cat, 'b-gray')}</td>
        <td><strong>${r.name}</strong></td>
        <td class="num">${r.lb.toFixed(2)} lb</td>
        <td class="num"><strong style="color:${r.perLb < 1.5 ? 'var(--green)' : r.perLb > 4.5 ? 'var(--red)' : 'var(--text)'};">$${r.perLb.toFixed(2)}/lb</strong></td>
        <td class="num">${fmt(r.total)}</td>
      </tr>
    `).join('') || '<tr><td colspan="7" style="text-align:center;color:var(--muted);">暂无称重商品记录</td></tr>';
  }
  ['lbCatFilter', 'lbStoreFilter', 'lbSort'].forEach(id => {
    const node = document.getElementById(id);
    if (node) node.addEventListener('change', drawLbTable);
  });
  drawLbTable();
}
