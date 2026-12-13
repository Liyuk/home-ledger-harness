#!/usr/bin/env python3
"""Bundle modular data/ (or demo_data/) and app/web/ assets into a standalone interactive HTML dashboard."""

from __future__ import annotations

import argparse
import html as html_lib
import json
import subprocess
from pathlib import Path

from core import (
    PROJECT_ROOT,
    load_assets_liabilities,
    load_base_costs,
    load_household_config,
    load_receipts,
    load_whitelist_prices,
    resolve_data_dir,
    validate_all,
)

WEB_DIR = PROJECT_ROOT / "app" / "web"
SRC_DIR = WEB_DIR / "src"
COMPILED_DIR = WEB_DIR / "compiled"
COMPILED_TABS_DIR = COMPILED_DIR / "tabs"

TAB_JS_ORDER = [
    "overview.js",
    "grocery.js",
    "radar.js",
    "restock.js",
    "optimizer.js",
    "explorer.js",
    "cashflow.js",
]


def _ensure_compiled_web() -> None:
    """Compile app/web/src/*.ts -> app/web/compiled/*.js via local tsc when missing or stale."""
    expected_outputs = [
        COMPILED_DIR / "themes.js",
        COMPILED_DIR / "components.js",
        COMPILED_DIR / "share.js",
    ] + [COMPILED_TABS_DIR / name for name in TAB_JS_ORDER]
    needs_compile = any(not p.exists() for p in expected_outputs)

    if not needs_compile:
        src_files = list(SRC_DIR.rglob("*.ts"))
        tsconfig = PROJECT_ROOT / "tsconfig.json"
        if tsconfig.exists():
            src_files.append(tsconfig)
        newest_src = max((p.stat().st_mtime for p in src_files), default=0.0)
        oldest_out = min(p.stat().st_mtime for p in expected_outputs)
        if newest_src > oldest_out:
            needs_compile = True

    if needs_compile:
        try:
            subprocess.run(
                ["npx", "--no-install", "tsc"],
                cwd=PROJECT_ROOT,
                check=True,
            )
        except (FileNotFoundError, subprocess.CalledProcessError) as exc:
            raise RuntimeError(
                "TypeScript compilation failed. Run `npm install && npm run build:web` "
                "in the project root first."
            ) from exc


def _read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def _safe_json_for_script(obj: object) -> str:
    return json.dumps(obj, ensure_ascii=False).replace("</", "<\\/")


def build_site(
    demo: bool = False,
    data_dir: Path | None = None,
    out_path: Path | None = None,
) -> tuple[Path, int]:
    resolved_data_dir, is_demo = resolve_data_dir(demo=demo, data_dir=data_dir)
    report = validate_all(data_dir=resolved_data_dir)
    receipts = load_receipts(data_dir=resolved_data_dir)
    whitelist_db = load_whitelist_prices(data_dir=resolved_data_dir)
    base_costs = load_base_costs(data_dir=resolved_data_dir)
    assets_liabilities = load_assets_liabilities(data_dir=resolved_data_dir)
    household_cfg = load_household_config(data_dir=resolved_data_dir)

    _ensure_compiled_web()
    styles_css = _read_text(WEB_DIR / "styles.css")
    themes_css = _read_text(WEB_DIR / "themes.css")
    themes_js = _read_text(COMPILED_DIR / "themes.js")
    components_js = _read_text(COMPILED_DIR / "components.js")
    share_js = _read_text(COMPILED_DIR / "share.js")
    tabs_js = "\n\n".join(_read_text(COMPILED_TABS_DIR / name) for name in TAB_JS_ORDER)

    receipt_count = report["receipt_count"]
    item_count = report["item_count"]
    sku_count = report["whitelist_sku_count"]

    months = sorted({r["date"][:7] for r in receipts if r.get("date")})
    date_range_str = f"{months[0].replace('-', '.')} – {months[-1].replace('-', '.')}" if len(months) > 1 else (months[0] if months else "")
    rt_total = round(sum(float(r.get("total", 0) or 0) for r in receipts if r.get("status") == "active" and r.get("scope") == "road_trip"), 2)

    site_title = html_lib.escape(household_cfg.get("site_title") or "Home Ledger & Grocery Price Radar")
    region = html_lib.escape(household_cfg.get("region") or household_cfg.get("household_location") or "Local")
    data_label = "demo_data/" if is_demo else (f"{resolved_data_dir.name}/" if data_dir is not None else "data/")
    demo_badge_html = (
        '<div class="demo-pill" title="100% synthetic reproducible 6-month dataset — zero personal data">🧪 6-Month Synthetic Demo</div>'
        if is_demo else ""
    )
    demo_banner_html = (
        '<div class="demo-banner">'
        '<span>🧪 演示模式：当前展示为基于 Seattle 虚拟家庭 (Jordan &amp; Taylor) 随机生成的 6 个月全量合成数据（含 7–9 月优化前 vs. 10–12 月优化后对比），用于透明展示对账与分析逻辑。</span>'
        '<span class="mono" style="color:#92400e;">Seed: 20261213 · 0% Personal Data</span>'
        '</div>'
        if is_demo else ""
    )

    raw_payers = household_cfg.get("payers") or [{"id": "Member A", "label": "Member A", "icon": "👤"}]
    payers = []
    for idx, p in enumerate(raw_payers):
        if isinstance(p, dict) and p.get("id"):
            payers.append(p)
        elif isinstance(p, str) and p.strip():
            default_icon = "👨" if idx == 0 else ("👩" if idx == 1 else "👥")
            payers.append({"id": p.strip(), "label": p.strip(), "icon": default_icon})
    payer_btns_html = '<button class="pill-btn active" data-payer="all">全部支付人</button>\n' + "\n".join(
        f'            <button class="pill-btn" data-payer="{html_lib.escape(p["id"])}">{html_lib.escape(p.get("icon", "👤"))} {html_lib.escape(p.get("label", p["id"]))}</button>'
        for p in payers
    )

    sku_cats = []
    for s in whitelist_db.get("skus", []):
        c = s.get("category")
        if c and c not in sku_cats:
            sku_cats.append(c)
    sku_cat_btns_html = f'<button class="pill-btn active" data-pcat="all">全部 ({sku_count})</button>\n' + "\n".join(
        f'        <button class="pill-btn" data-pcat="{html_lib.escape(c)}">{html_lib.escape(c)}</button>'
        for c in sku_cats
    )

    html = f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
<title>{site_title} · {date_range_str}</title>
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.3/dist/chart.umd.min.js"></script>
<style>
{styles_css}
{themes_css}
</style>
</head>
<body>

<header>
  <div class="header-top">
    <div class="header-title">
      <h1>🧾 {site_title}</h1>
      <p>数据范围：{date_range_str} · {receipt_count} 张小票 · {item_count} 条已核对商品明细（{region} · $0.00 严格对账）</p>
    </div>
    <div class="header-controls">
      {demo_badge_html}
      <div class="appearance-wrap" id="appearanceWrap">
        <button type="button" class="header-action-btn" id="appearanceBtn" aria-expanded="false" aria-haspopup="true" title="切换皮肤主题与布局（默认：瑞士金融极简）">🎨 外观</button>
        <div class="appearance-popover" id="appearancePopover" aria-hidden="true">
          <div class="appearance-pop-head">
            <span>外观设置</span>
            <button type="button" class="appearance-reset-btn" id="resetThemeBtn">恢复默认</button>
          </div>
          <label class="appearance-label" for="themeSelect">皮肤主题（12 套 · 5 分组）</label>
          <select id="themeSelect" class="appearance-select" aria-label="切换皮肤"></select>
          <label class="appearance-label" for="layoutSelect">结构布局（3 模式）</label>
          <select id="layoutSelect" class="appearance-select" aria-label="切换布局"></select>
          <div class="appearance-hint">日常推荐默认「瑞士金融极简」，分享中心可独立切皮肤出图。</div>
        </div>
      </div>
      <button type="button" class="header-action-btn" id="openShareCenterBtn" title="打开分享中心，本地生成高清账单卡片">📤 分享中心</button>
      <div class="hot-reload-pill" id="hotReloadPill" title="检测到 HTTP 预览模式，每 2.5 秒自动检查更新并保持当前标签页">🔄 自动热更新已开启</div>
      <div class="scope-toggle">
        <label>
          <input type="checkbox" id="toggleRoadTrip" checked />
          总览计入旅行出游（${rt_total:,.2f}）
        </label>
      </div>
    </div>
  </div>
  <div class="tabs-wrap" id="tabsBar">
    <button class="tab-btn active" data-tab="overview">📊 1. 总账与大头</button>
    <button class="tab-btn" data-tab="daily">🛒 2. 日常开销与超市</button>
    <button class="tab-btn" data-tab="cashflow">🏠 3. 基础大开销（固定支出）</button>
  </div>
</header>
{demo_banner_html}
<main>
  <!-- TAB 1: OVERVIEW -->
  <section id="tab-overview" class="tab-panel active">
    <div class="card" style="padding: 16px 22px; margin-bottom: 22px;">
      <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px;">
        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:10px;">
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:6px;" id="overviewYearPicker"></div>
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:6px;" id="overviewMonthPicker"></div>
        </div>
        <div id="overviewMonthHint" class="mono" style="font-size:12.5px;">全周期汇总</div>
      </div>
    </div>

    <div class="grid grid-4" id="kpiGrid"></div>

    <div class="card section-gap" id="overviewReconcileCard"></div>

    <div class="card section-gap" id="assetsLiabilitiesCard"></div>

    <div class="grid grid-2 section-gap">
      <div class="card">
        <h2>🍰 消费品类结构（税前明细）</h2>
        <p class="subtitle">一眼看清钱主要花在「日用大件」「零食烘焙」「外食」还是「买菜生鲜」</p>
        <div class="chart-box"><canvas id="catChart"></canvas></div>
      </div>
      <div class="card">
        <h2>🏬 各商店消费排行 Top 12</h2>
        <p class="subtitle">按门店实付总额排序（蓝=超市 · 紫=家居百货 · 橙=外食 · 绿=出游）</p>
        <div class="chart-box"><canvas id="storeChart"></canvas></div>
      </div>
    </div>

    <div class="grid grid-2 section-gap">
      <div class="card">
        <h2>📅 月度消费趋势（{date_range_str}）</h2>
        <p class="subtitle" id="monthChartSubtitle">小票/订单维度（不含房租车贷等固定扣款，已含耐用品与旅行，与上方对账表「小票实付总额」完全一致）</p>
        <div class="chart-box"><canvas id="monthChart"></canvas></div>
      </div>
      <div class="card" id="dataHygieneCard"></div>
    </div>

    <div class="card section-gap">
      <h2>🔥 花销大头 Top 15（已还原 SKU 与小票缩写）</h2>
      <p class="subtitle" id="topItemsSubtitle">展示当前筛选范围内的税前单行金额 Top 15 商品明细</p>
      <div class="table-wrap">
        <table id="topItemsTable">
          <thead>
            <tr>
              <th>#</th>
              <th>日期</th>
              <th>商店</th>
              <th>还原后商品名</th>
              <th>小票原文</th>
              <th>品类</th>
              <th class="num">税前金额</th>
              <th>性质标签</th>
            </tr>
          </thead>
          <tbody></tbody>
        </table>
      </div>
    </div>

    <div class="card section-gap" id="overviewMonthReceiptsCard" style="display:none;"></div>
  </section>

  <!-- TAB 2: DAILY LIVING & GROCERIES (WITH 5 SUB-TABS) -->
  <section id="tab-daily" class="tab-panel">
    <div class="subtabs-wrap" id="dailySubTabsBar">
      <button class="subtab-btn active" data-subtab="grocery">🛒 超市比价与攻略</button>
      <button class="subtab-btn" data-subtab="radar">📈 通胀与菜价雷达</button>
      <button class="subtab-btn" data-subtab="restock">🔁 补货 · 宠物 · 质保</button>
      <button class="subtab-btn" data-subtab="optimizer">🥗 饮食优化 &amp; 会员</button>
      <button class="subtab-btn" data-subtab="explorer">🔍 全量小票与明细库</button>
    </div>

    <!-- SUB-TAB 2.1: GROCERY PRICE GUIDE -->
    <div id="tab-grocery" class="subtab-panel active">
      <div class="callout callout-green" id="groceryOverviewCallout"></div>

      <div class="grid grid-5" id="storeGuideCards"></div>

      <div class="card section-gap" id="compareCard">
        <h2>⚖️ 同类生鲜「跨店按 LB / 单价」实测对比表</h2>
        <p class="subtitle">点击下方品类标签筛选，直接看哪家买什么菜最划算</p>
        <div class="filter-bar" id="compareFilterBar"></div>
        <div class="table-wrap">
          <table id="compareTable">
            <thead>
              <tr>
                <th>品类</th>
                <th>单品</th>
                <th>推荐首选门店 &amp; 实测价</th>
                <th>对比门店 &amp; 实测价</th>
                <th>采购结论 &amp; 避坑建议</th>
              </tr>
            </thead>
            <tbody></tbody>
          </table>
        </div>
      </div>

      <div class="card section-gap">
        <h2>🌐 {sku_count} 个核心白名单 SKU 常态价格库（Reverse Flyer Filtering 基准）</h2>
        <p class="subtitle">仅围绕家庭吃过且认可的白名单 SKU 维护多店常态价，收到超市周报传单时 1 秒过滤 95% 噪音</p>
        <div class="callout callout-blue" id="principlesBanner" style="margin-bottom: 14px;"></div>
        <div class="filter-bar" id="priceDbFilterBar">
          <input type="text" id="priceDbSearch" placeholder="搜 SKU，如：三文鱼、鸡腿、鸡蛋、苹果、豆腐..." />
          {sku_cat_btns_html}
        </div>
        <div class="table-wrap">
          <table id="onlineBenchTable">
            <thead>
              <tr>
                <th>品类</th>
                <th>核心 SKU</th>
                <th>小票实测价</th>
                <th>本地多店常态参考价</th>
                <th>首选门店</th>
                <th>省钱实操建议</th>
              </tr>
            </thead>
            <tbody></tbody>
          </table>
        </div>
      </div>

      <div class="card section-gap">
        <h2>🧮 超市 × 品类消费分布矩阵（美元）</h2>
        <p class="subtitle">自动按消费额 Top 5 主力超市生成，看清每家门店真正贡献了哪些品类</p>
        <div class="table-wrap" id="storeCatMatrix"></div>
      </div>

      <div class="grid grid-2 section-gap">
        <div class="card">
          <h2>🚗 同日多店串联动线复盘</h2>
          <p class="subtitle">系统从付款时间戳自动还原的真实逛店顺序与同日多店串联记录</p>
          <div id="routesList"></div>
        </div>
        <div class="card">
          <h2 id="dealsCardTitle">🏷️ 折扣与清仓战绩榜</h2>
          <p class="subtitle">每一笔 Instant Savings 与晚间清仓折扣都有小票可溯源</p>
          <div class="table-wrap" style="max-height: 400px; overflow-y: auto;">
            <table id="dealsTable">
              <thead>
                <tr><th>日期/时间</th><th>商店</th><th>商品</th><th class="num">实付</th><th class="num">省下</th></tr>
              </thead>
              <tbody></tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- SUB-TAB 2.2: INFLATION & PRICE RADAR -->
    <div id="tab-radar" class="subtab-panel">
      <div class="grid grid-4" id="radarKpiGrid"></div>

      <div class="card section-gap">
        <h2>📈 高频单品「时间-价格」交互曲线</h2>
        <p class="subtitle">自动从全周期小票提取高频复购单品，点击查看历史实测价格曲线与逐笔小票溯源</p>
        <div class="filter-bar" id="radarButtons"></div>
        <div class="grid grid-2" style="align-items: center;">
          <div class="chart-box"><canvas id="radarChart"></canvas></div>
          <div id="radarInsightBox"></div>
        </div>
      </div>

      <div class="card section-gap">
        <h2>⚖️ 全部称重商品（$/LB）价格总表</h2>
        <p class="subtitle">所有按磅（LB）计价的生鲜记录，支持按品类/门店筛选与按单价排序</p>
        <div class="filter-bar">
          <select id="lbCatFilter">
            <option value="all">全部品类</option>
            <option value="蔬菜">蔬菜</option>
            <option value="水果">水果</option>
            <option value="肉禽">肉禽</option>
            <option value="海鲜">海鲜</option>
          </select>
          <select id="lbStoreFilter">
            <option value="all">全部门店</option>
          </select>
          <select id="lbSort">
            <option value="price_asc">折合 $/LB：从低到高</option>
            <option value="price_desc">折合 $/LB：从高到低</option>
            <option value="date_desc">购买日期：从新到旧</option>
          </select>
        </div>
        <div class="table-wrap">
          <table id="lbTable">
            <thead>
              <tr>
                <th>日期</th><th>商店</th><th>品类</th><th>商品名称</th>
                <th class="num">购买重量 (LB)</th><th class="num">折合 $/LB</th><th class="num">行实付</th>
              </tr>
            </thead>
            <tbody></tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- SUB-TAB 2.3: RESTOCK, PET & WARRANTY -->
    <div id="tab-restock" class="subtab-panel"></div>

    <!-- SUB-TAB 2.4: DIET & MEMBERSHIP OPTIMIZER -->
    <div id="tab-optimizer" class="subtab-panel"></div>

    <!-- SUB-TAB 2.5: FULL EXPLORER -->
    <div id="tab-explorer" class="subtab-panel">
      <div class="card">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-bottom:14px;">
          <div>
            <h2 style="margin:0;">🔍 全量小票与商品明细库</h2>
            <p class="subtitle" style="margin:4px 0 0;">支持中文名、英文名、小票原文、店名实时检索；点击小票行可展开逐行明细</p>
          </div>
          <div style="display:flex; gap:6px;">
            <button class="pill-btn active" id="modeItems">📋 按商品明细 ({item_count} 条)</button>
            <button class="pill-btn" id="modeReceipts">🧾 按小票汇总 ({receipt_count} 张)</button>
          </div>
        </div>

        <div class="filter-bar">
          <input type="text" id="expSearch" placeholder="搜商品、店名或原文，如：鸡蛋、Costco、三文鱼、Uwajimaya..." />
          <select id="expMonth"><option value="all">全部月份</option></select>
          <select id="expScope">
            <option value="all">全部归属</option>
            <option value="daily_grocery">日常 · 超市</option>
            <option value="daily_household">日常 · 家居/宠物/药房</option>
            <option value="daily_dining">日常 · 外食</option>
            <option value="road_trip">旅行出游</option>
            <option value="special_refund_or_zero">特殊单据(退款/凭证)</option>
            <option value="duplicate">已去重重复联</option>
          </select>
          <select id="expCat">
            <option value="all">全部品类</option>
            <option value="肉禽">肉禽</option>
            <option value="海鲜">海鲜</option>
            <option value="蔬菜">蔬菜</option>
            <option value="水果">水果</option>
            <option value="蛋奶豆制品">蛋奶豆制品</option>
            <option value="主食粮油调味">主食粮油调味</option>
            <option value="熟食速食冷冻">熟食速食冷冻</option>
            <option value="零食饮料烘焙">零食饮料烘焙</option>
            <option value="日用家居个护">日用家居个护</option>
            <option value="服饰鞋包">服饰鞋包</option>
            <option value="理发美容">理发美容</option>
            <option value="餐饮外卖">餐饮外卖</option>
            <option value="加油租车出行">加油租车出行</option>
            <option value="车辆保养停车">车辆保养停车</option>
            <option value="育儿与教育">育儿与教育</option>
            <option value="医疗与药房">医疗与药房</option>
            <option value="玩乐票务">玩乐票务</option>
            <option value="宠物用品医疗">宠物用品医疗</option>
            <option value="人情送礼">人情送礼</option>
            <option value="税费押金袋子">税费押金袋子</option>
            <option value="其他">其他</option>
          </select>
          <label style="font-size:13px; display:flex; align-items:center; gap:5px; cursor:pointer;">
            <input type="checkbox" id="expOnlyDisc" /> 只看有折扣
          </label>
          <label style="font-size:13px; display:flex; align-items:center; gap:5px; cursor:pointer;">
            <input type="checkbox" id="expOnlyLb" /> 只看按 LB 称重
          </label>
        </div>

        <div id="expStats" style="font-size:13px; color:var(--muted); margin-bottom:10px;"></div>
        <div class="table-wrap" id="expTableContainer"></div>
      </div>
    </div>
  </section>

  <!-- TAB 3: BASE COST MANAGER & FULL MONTHLY CASHFLOW -->
  <section id="tab-cashflow" class="tab-panel">
    <div class="card" id="costLadderCard" style="margin-bottom: 24px;"></div>

    <div class="grid grid-4" id="cashflowKpiGrid"></div>

    <div class="card section-gap" id="payerSplitCard"></div>

    <div class="grid grid-2 section-gap">
      <div class="card">
        <h2 id="cashflowDoughnutTitle">🍩 家庭常态月度预算全拆解</h2>
        <p class="subtitle">每月实付固定 + 中长期预付摊销 + 小票实测变动日常流水（已剔除一次性耐用品与旅行）</p>
        <div class="chart-box"><canvas id="cashflowDoughnutChart"></canvas></div>
      </div>
      <div class="card">
        <h2>📊 现金流结构堆叠与核心控制亮点</h2>
        <p class="subtitle">每月实付扣款 vs 中长期预付摊销 vs 变动生活费占比</p>
        <div class="chart-box" style="height:195px;"><canvas id="cashflowStackChart"></canvas></div>
        <div id="cashflowHighlights" style="margin-top:16px;"></div>
      </div>
    </div>

    <div class="card section-gap" id="monthlyActualsCard"></div>

    <div class="card section-gap">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-start; gap:12px; margin-bottom:12px;">
        <div>
          <h2 style="margin:0 0 4px;">🧾 固定支出与订阅管理器（Base Cost Manager · What-If 模拟 &amp; 续费复盘日程）</h2>
          <p class="subtitle" style="margin:0;">数据源：<code>{data_label}base_costs.json</code> · 区分「每月实付扣款」与「中长期预付摊销」，支持 What-If 模拟与支付人/周期筛选</p>
        </div>
        <div style="display:flex; flex-direction:column; gap:8px; align-items:flex-end;">
          <div class="filter-bar" id="fixedHorizonFilterBar" style="margin-bottom:0;">
            <button class="pill-btn active" data-horizon="all">全部周期</button>
            <button class="pill-btn" data-horizon="monthly">📅 每月实付</button>
            <button class="pill-btn" data-horizon="mid_long_term">📦 中长期预付</button>
          </div>
          <div class="filter-bar" id="fixedPayerFilterBar" style="margin-bottom:0;">
            {payer_btns_html}
          </div>
        </div>
      </div>
      <div id="whatifBanner" class="whatif-banner"></div>
      <div class="table-wrap">
        <table id="fixedCostsTable">
          <thead>
            <tr>
              <th style="text-align:center;">模拟</th>
              <th>期限分组</th>
              <th>类别</th>
              <th>支付人</th>
              <th>项目名称</th>
              <th>供应商 / 渠道</th>
              <th>缴费周期 / 起始时间</th>
              <th>续费 / 复盘日程</th>
              <th class="num">月均金额</th>
              <th class="num">年化金额</th>
              <th>备注与优化提示</th>
            </tr>
          </thead>
          <tbody></tbody>
        </table>
      </div>
    </div>

    <div class="grid grid-2 section-gap">
      <div class="card" id="drinkOptCard"></div>
      <div class="card">
        <h2>🤖 订阅重叠与年度现金流备忘</h2>
        <p class="subtitle">高阶工具订阅与待定项追踪（随 What-If 勾选实时联动）</p>
        <div class="callout callout-amber" style="margin-bottom:12px;" id="aiMemoCallout"></div>
        <div class="callout callout-blue" style="margin-bottom:0;" id="tbdMemoCallout"></div>
      </div>
    </div>
  </section>
</main>

<div class="share-modal-backdrop" id="shareCenterModal" aria-hidden="true" role="dialog" aria-modal="true" aria-label="分享中心">
  <div class="share-modal">
    <div class="share-modal-header">
      <h2>📤 分享中心（5 类高清账单卡片 · 本地生成）</h2>
      <button type="button" class="share-close-btn" id="closeShareCenterBtn" aria-label="关闭分享中心">×</button>
    </div>
    <div class="share-modal-body">
      <div class="share-controls">
        <div>
          <span class="share-field-label">1. 选择卡片类型</span>
          <div class="share-card-grid" id="shareCardTypeGrid"></div>
        </div>
        <div>
          <label class="share-field-label" for="shareMonthSelect">2. 数据周期</label>
          <select id="shareMonthSelect" class="share-select"></select>
        </div>
        <div>
          <label class="share-field-label" for="shareSkinSelect">3. 卡片皮肤（默认继承当前主题）</label>
          <select id="shareSkinSelect" class="share-select"></select>
        </div>
        <div>
          <span class="share-field-label">4. 画幅比例</span>
          <div class="share-ratio-row">
            <button type="button" class="share-ratio-btn active" data-ratio="3:4">📱 3:4 竖图（小红书）</button>
            <button type="button" class="share-ratio-btn" data-ratio="16:9">🖥️ 16:9 横图（博客）</button>
          </div>
        </div>
        <div>
          <span class="share-field-label">5. 隐私保护</span>
          <div class="share-toggle-row">
            <label><input type="checkbox" id="shareMaskPrivacy" checked /> 脱敏模式（隐藏城市/店名/支付人）</label>
            <label><input type="checkbox" id="sharePercentOnly" /> 仅显示百分比（隐藏真实金额）</label>
          </div>
        </div>
        <div class="share-actions">
          <button type="button" class="share-btn-primary" id="shareDownloadBtn">⬇️ 下载高清 PNG</button>
          <button type="button" class="share-btn-secondary" id="shareCopyBtn">📋 复制图片</button>
        </div>
        <div class="share-toast" id="shareToast"></div>
      </div>
      <div class="share-preview-stage">
        <canvas id="sharePreviewCanvas"></canvas>
        <div class="share-preview-note">2× Retina 高清渲染 · 全程在浏览器本地合成，不上传任何数据</div>
      </div>
    </div>
  </div>
</div>

<footer>
  Home Ledger Harness · Local-First AI-Native Household Ledger · 数据源自 <code>{data_label}receipts/*.json</code>（{receipt_count} 张小票 / {item_count} 条明细）、<code>{data_label}base_costs.json</code> 与 <code>{data_label}whitelist_prices.json</code>
</footer>

<script>
const RAW_RECEIPTS = {_safe_json_for_script(receipts)};
const PRICE_DB = {_safe_json_for_script(whitelist_db)};
const BASE_COSTS = {_safe_json_for_script(base_costs)};
const ASSETS_LIABILITIES = {_safe_json_for_script(assets_liabilities)};
const HOUSEHOLD_CONFIG = {_safe_json_for_script(household_cfg)};
const IS_DEMO_MODE = {_safe_json_for_script(is_demo)};

{themes_js}

{components_js}

{tabs_js}

{share_js}

initThemeControls();
initTabNavigation();
initHttpHotReload();
initOverviewControls();
initExplorerControls();
initCashflowControls();
initShareCenter();

registerThemeRerenderHook(() => {{
  renderOverview();
  renderRadar();
  renderCashflow();
  refreshSharePreviewIfOpen();
}});

renderOverview();
renderGroceryGuide();
renderRadar();
renderRestock();
renderOptimizer();
renderExplorer();
renderCashflow();
initMobileTableEnhancer();
</script>
</body>
</html>
"""

    if out_path is not None:
        target = out_path
    elif demo or is_demo:
        target = PROJECT_ROOT / "docs" / "index.html"
    else:
        target = PROJECT_ROOT / "outputs" / "site" / "index.html"

    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(html, encoding="utf-8")
    return target, len(html.encode("utf-8"))


def main() -> None:
    parser = argparse.ArgumentParser(description="Build standalone household ledger HTML dashboard.")
    parser.add_argument("--demo", action="store_true", help="Build from demo_data/ into docs/index.html")
    parser.add_argument("--data-dir", type=Path, default=None, help="Path to custom data directory (e.g. ../data)")
    parser.add_argument("--out-html", "--out", dest="out_html", type=Path, default=None, help="Optional custom output HTML path")
    args = parser.parse_args()

    out_file, size_bytes = build_site(demo=args.demo, data_dir=args.data_dir, out_path=args.out_html)
    print(f"Built standalone site ({size_bytes:,} bytes):")
    print(f"  {out_file}")


if __name__ == "__main__":
    main()
