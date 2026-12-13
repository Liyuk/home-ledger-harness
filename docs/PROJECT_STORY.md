# 为什么我们造了 `home-ledger-harness`：AI Harness 时代的本地家庭账本与超市物价雷达

> **「你只需要几张小票图片，顺着这套工作流就能直接长出属于自己家的看板——不需要自己从零想产品功能；想要加减什么，随时一句话让 AI 按你自己的品味改。」**

在 GitHub 上已经有 5 万星的 Maybe Finance（社区分支 Sure）、2.5 万星以上的 Actual Budget 和 Firefly III、以及极客圈封神的 Beancount + Fava 的今天，再写一套家庭记账项目，乍看像是典型的“工程师重复造轮子”。

但当你真正把视角从**「银行流水聚合」**切换到**「超市小票 SKU 真相」**与**「AI Coding Agent 协同工作流」**时，你会发现整个开源生态里存在一块巨大的空白。

本文基于仓库内置的 **100% 合成西雅图 6 个月演示数据**（[`demo_data/`](../demo_data/README.md)，固定随机种子 `Seed = 20261213`，零个人隐私数据），完整拆解我们为什么造了 `home-ledger-harness`、它与主流开源/商业工具的本质差异、一套家庭账本如何从“盲目消费”演进到“清清爽爽省钱”，以及 AI 时代个人软件的工程品味。

👉 **[在线体验 6 个月交互式 Demo（GitHub Pages）](https://liyuk.github.io/home-ledger-harness/)** · 🏷️ **[`v1.0.0` 正式发布说明](https://github.com/Liyuk/home-ledger-harness/releases/tag/v1.0.0)**

![14 秒交互演示：12 套皮肤切换 · 分享中心 · 30 秒买菜清单](./screenshots/demo-walkthrough.gif)

---

## 一、核心痛点：银行流水看不见生活真相，手工记账活不过两周

大多数家庭记账工具会逼你在两条痛苦的路里二选一：

1. **商业 SaaS / 银行同步工具**（Monarch、YNAB 等）：每年付 \$100+，把银行和信用卡凭据交给 Plaid 等第三方聚合商，动不动因银行 MFA 轮换断连；最致命的是，它永远只告诉你：
   > *“2026-10-14 · COSTCO WHSE · -\$248.63”*
   你根本不知道这笔钱里有多少是涨了价的野生三文鱼、多少是娃的尿不湿、又有多少是一次性买的露营帐篷或降噪耳机。
2. **手工表格 / 复式记账**：热敏纸小票上印着 `KS ORG EGGS 24CT`、`WILD SOCKEYE FILLET` 这种神秘缩写，人肉敲 40 行明细还要算税费折扣，绝大多数家庭撑不过第二周就弃坑了。

**`home-ledger-harness` 的解法非常直接：把“记账软件”改造成一套 AI-Harness-Native 的本地工作流。**

你不需要从零构思产品功能，也不需要部署 Docker 和数据库：
- 支持**双模式录入**：买完菜顺手拍的小票丢进 `inbox/`，或者日常没有纸质小票时直接在对话里**口头随口记一笔（`VERBAL_ENTRY`）**——涵盖**完整 10 大生活服务分类（21 个子类）**：超市生鲜 8 类、外食、油费、车保保养、育儿教育、医疗药房（`FSA/HSA`）、机酒与玩乐票务、服饰、理发美容、宠物医疗、人情送礼；
- 让身边的 AI Coding Agent（**Antigravity / Claude Code / Cursor / Codex**）读一遍 [`AGENTS.md`](../AGENTS.md)，接管看图识字、缩写还原、门店对齐等**“语义脏活”**；
- 让纯 Python 标准库引擎 `core.py` 死磕 `$0.00` 严格对账、税费分摊与三阶梯现金流等**“数学死活”**，并通过 `--data-dir` / `--out-html` 把开源上游引擎与你本机的私有账本目录物理隔离；
- 最终生成一份零依赖的本地单文件 HTML 看板。以后想加一个“育儿支出筛选器”或者砍掉某个你不喜欢的图表，随时一句话让 AI 按你自己的品味改。

```mermaid
flowchart LR
    A["📸 小票照片 · 海报 · 口头记一笔\n(inbox/ 或 VERBAL_ENTRY)"] --> B["🤖 Stage 1: VLM / 对话解析\n还原 10 大分类 21 子类、$/lb 与税费\n(schemas/*.schema.json)"]
    B --> C["⚙️ Stage 2: core.py 门禁\n严格 $0.00 数学对账\n大件剥离、退货清洗与周期摊销"]
    C -- "<5% 账目偏差或字迹模糊" --> D["🔍 升级强视觉复核\n或请用户确认一眼"]
    D --> C
    C -- "100% 闭环通过" --> E["📁 外部私有 JSON 账本\n(--data-dir 或默认 data/ · gitignore)"]
    E --> F["🏗️ build_site.py\n编译严格 TS 并打包单文件 HTML"]
    F --> G["📊 本地 3-Tab 交互看板\n(serve.sh 2.5 秒自动热刷新)"]
```

---

## 二、6 个月西雅图演示实战：从“糊涂账”到“清爽省钱”的 Before vs. After

为了在不泄露任何真实家庭隐私的前提下把全部能力讲透，仓库内置了可 100% 复现的合成数据集生成脚本 [`generate_demo_data.py`](../app/scripts/generate_demo_data.py)（`Seed = 20261213`）：

- **虚拟家庭**：**Jordan & Taylor**，居住在西雅图东区（Seattle / Eastside, WA）的三口之家 + 1 只宠物 + 2 台车（2 成人 + 1 名 3 岁幼儿）。
- **数据规模**：`2026-07` 至 `2026-12` 连续 6 个月，共 **164 张小票、601 条商品明细、22 个核心白名单 SKU**，全部通过 `$0.00` 数学对账。
- **故事主线**：前 3 个月（`2026-07` – `2026-09`）模拟“记账前的糊涂状态”，后 3 个月（`2026-10` – `2026-12`）模拟“启用 `home-ledger-harness` 复盘后的轻优化”。

### Tab 1：总账与大头——一眼看清 6 个月 Before vs. After 拐点

![Tab 1: 总账与大头 — 6 个月对账表与 Before/After 趋势](./screenshots/tab1-overview.png)

在 **Tab 1（总账与大头）** 里，所有数字从底向上由小票与固定支出动态汇总，严格闭环：

| 阶段 | 月份 | 固定月付扣款 | 常规日常变动（超市+日用+外食） | 一次性耐用品 / 旅行专项 | 完整口径月总成本（含 \$280 预付摊销） |
|---|---|---:|---:|---:|---:|
| **Before（优化前）** | `2026-07` | \$5,895.00 | **\$1,788.16** | \$307.60（REI 帐篷含税） | \$8,270.76 |
| **Before（优化前）** | `2026-08` | \$5,900.00 | **\$1,760.76** | \$208.37（升降桌）+ \$395.00（奥林匹克国家公园） | \$8,544.13 |
| **Before（优化前）** | `2026-09` | \$5,907.00 | **\$1,842.05** | \$0.00 | \$8,029.05 |
| **After（优化后）** | `2026-10` | **\$5,830.00** | **\$1,196.19** | \$625.00（温哥华 3 日亲子游） | \$7,931.19 |
| **After（优化后）** | `2026-11` | **\$5,842.00** | **\$1,379.77** | \$362.72（降噪耳机含税） | \$7,864.49 |
| **After（优化后）** | `2026-12` | **\$5,831.00** | **\$1,082.82** | \$1,042.08（凤凰城 3 晚探亲机酒+植物园） | **\$8,235.90** |

9 月底做完一次复盘后，Jordan & Taylor 并没有“咬牙节衣缩食”，只是修掉了三个显而易见的漏洞：
1. **砍掉忘取消的重叠订阅（`-$85/月`，年省 `$1,020`）**：`Forgotten Boutique Fitness App`（\$49/月）与 `Overlapping Cloud & Streaming Bundle`（\$36/月）在 `2026-09` 终止扣款。
2. **修正超市与加油动线**：把高价精品超市（PCC / QFC）的常规蛋白质和鸡蛋切回 Costco，两台车加油从街边 Shell/Chevron（\$4.69–\$4.99/gal）切到顺路的 Costco Gas（\$3.89–\$4.19/gal），同时清理掉深夜便利店零食、重复囤货与非计划外食；零碎服务开销（如理发、宠物看诊、汽车保养、游泳课、人情送礼与 `FSA/HSA` 药房支出）通过拍照或 `VERBAL_ENTRY` 口头随口记一笔完整纳入 10 大生活服务分类（21 个子类）。
3. **自动剥离大件与旅行噪音 + 三类退货/数据卫生标记**：无论是 7 月的 REI 2 人帐篷（\$307.60，含 WA 10.25% 精确税费分摊）、11 月的降噪耳机（\$362.72），还是 8 月奥林匹克公园（\$395.00）、10 月温哥华（\$625.00）和 12 月凤凰城探亲（\$1,042.08）三次出游，全部自动归入独立专项桶；12 月演示数据还完整验证了**三类数据卫生标记规范**：`cancelled_pair`（同日买退抵消）、`special_excluded`（跨月网购独立退款隔离）与 `duplicate_merged`（刷卡副联去重）。同时，每月自动划转 \$800 的应急高息储蓄（`Emergency HYSA Reserve`）标记为 `include_in_local_cashflow: false`，绝不与日常消费混淆。

结果立竿见影：**常规日常变动开销从 Before（`Jul–Sep`）月均 `$1,797/月`（`$1,788` / `$1,761` / `$1,842`）降到 After（`Oct–Dec`）月均 `$1,220/月`（`$1,196` / `$1,380` / `$1,083`）；常规月度现金流（固定实付 + 常规日常变动）从 `$7,698/月` 降至 `$7,054/月`，在不降低生活品质的前提下每月稳稳省下 `~$644/月`（年化 `~$7,700/年`）**。

---

### Tab 2：日常开销与超市——门店画像、SKU `$/lb` 通胀雷达与 22 个白名单基线

![Tab 2: 日常开销与超市 — 门店卡片、跨店比价与 22-SKU 白名单库](./screenshots/tab2-grocery.png)

银行流水永远做不到的事，在 **Tab 2（日常开销与超市）** 里一览无余：

- **5 大子视图清晰分工**：`超市比价与攻略`、`通胀与菜价雷达`、`补货·宠物·质保`、`饮食优化 & 会员`、`全量小票与明细库`。
- **门店定位一目了然**：Costco 负责肉禽海鲜、24 枚有机鸡蛋与育儿大件（均单 \$249.31，6 个月立减省下 \$112.50）；Trader Joe's 负责小份乳制品、酸种吐司与 6 个月铁稳 \$0.99 的有机胡萝卜；Uwajimaya 负责亚洲青菜、香菇与超嫩有机豆腐。
- **可溯源的季节性 `$/lb` 通胀曲线**（每个点均可反查到具体小票与原始小票文本）：
  - **野生红三文鱼排**：7–8 月太平洋西北产季低至 `~$11.99/lb`，冬季涨到 `~$15.49/lb`（**+29%**）；
  - **华州蜜脆苹果**：夏季 `~$2.89/lb`，10 月本地丰收季腰斩至 `~$1.49/lb`（**-48%**）；
  - **上海青苗**：夏季 `~$1.69/lb` 涨至冬季 `~$2.55/lb`（**+51%**）；
  - **Costco 有机散养鸡蛋（24 枚）**：连续 6 个月稳在 `$8.99`（**0.0% 波动**），成为最直观的物价锚点。
- **22 个核心白名单 SKU 常态价格库**：只围绕家里吃过且认可的常买好物维护多店常态参考价，为后续的“反向海报过滤”提供黄金基准。
- **已落地的「🍽️ 外食饭店监控 + ✈️ 机票/酒店/玩乐票务汇总」（`Tab 2 → 🥗 饮食优化`）**：
  - **外食饭店监控**：自动聚合全部 `receipt_type === "dining"` 小票（共 32 顿、\$1,801.68），按单次消费档次自动评级（日常快餐 / 周末改善 / 大餐聚会），支持 **`÷3口之家 / ÷2位成人` 一键切换人均估算**，并给出 Before（`26.07–09` 日常外食 \$363.77/月）vs. After（`26.10–12` \$138.46/月，**-61.9%**）的真实压降对比；
  - **机票 · 酒店 · 玩乐票务汇总（Travel & Entertainment）**：不再只是纸上设想，引擎已把全部 `road_trip` 与 `entertainment / 玩乐票务` 自动归桶展示——涵盖 **Alaska Airlines 往返机票（SEA–PHX 3 人 \$540）**、**3 次出行共 6 晚酒店住宿**（天使港 + 本拿比 + 凤凰城）、沿途油费与渡轮，以及 **Woodland Park Zoo、Museum of Flight、Olympic National Park、Vancouver Aquarium、Phoenix Zoo & Botanical** 等动物园/博物馆/国家公园门票，全口径合计 **\$2,186.08**，并与 Tab 1 / Tab 3 旅行专项严丝合缝闭环。

---

### Tab 3：基础大开销（固定支出）——三阶梯真总账、双人分摊与 What-If 模拟器

![Tab 3: 基础大开销 — 三阶梯总账、Jordan/Taylor 分摊与 What-If 模拟器](./screenshots/tab3-cashflow.png)

很多家庭算不清“我们家每个月到底要花多少钱”，往往是被**半年付车险、年付手机套餐、车牌年检费**和**偶发大件**搅浑了账。**Tab 3** 用一套直观的**三阶梯总账（3-Step Cost Ladder）**彻底理清：

1. **第 1 阶梯 · 纯月度现金流（`~$7,051/月`）**：每月真金白银从银行卡扣出的固定账单（\$5,831）+ 常态日常变动流水（\$1,220），剔除半年/年付预缴大单干扰。
2. **第 2 阶梯 · 完整常态成本（`~$7,331/月`）**：第 1 阶梯 + 中长期预付账单月均摊销（\$280/月 = 双车半年全险 \$1,260/6mo + 华州双车年审 \$420/yr + 双线年付手机 \$420/yr），反映家庭真实的月均底盘。
3. **第 3 阶梯 · 独立专项桶（`$2,940.77` 已录合计）**：一次性耐用品（\$878.69）与 3 次家庭出游专项（\$2,062.08）单独归桶、留存保修与行程回忆索引，绝不拉歪第 1/2 阶梯的常态基线。

此外，页面还自带**按支付人拆分**（Jordan `\$3,468/月 · 56.8%` vs. Taylor `\$2,643/月 · 43.2%`，区分每月实付与中长期摊销）以及浏览器内实时联动的 **What-If 模拟器**：随手取消勾选任意订阅项，整个三阶梯总账的月度与年度净节省立刻同步刷新。

---

## 三、开源与商业家庭记账生态横评：为什么我们还是自己造了它？

动手之前，我们先系统调研了社区最主流的 7 类开源与商业方案（基于 2025–2026 年公开仓库与产品形态）：

| 项目 / 产品 | 核心定位与社区热度 | 数据输入方式 | 数据颗粒度 | 部署与运维门槛 | 隐私边界 | AI 结合方式 | 典型痛点 |
|---|---|---|---|---|---|---|---|
| **Firefly III**<br>*(AGPL-3.0)* | 老牌全功能自托管复式财务管家<br>（GitHub ~24k+ Stars） | CSV / MT940 / CAMT 导入、API、手动录入 | **商户/账户流水级**<br>（支持手动拆账，无原生 SKU 单价追踪） | **中偏高**：PHP 单体 + MySQL/MariaDB/PostgreSQL，通常需 Docker Compose 双容器 | 100% 自托管私有，需自管服务端安全与备份 | 原生无 OCR；需外挂社区 Docker 工具或 n8n | 重运维、界面偏传统财务软件；超市混杂小票拆单非常痛苦 |
| **Actual Budget**<br>*(MIT)* | Local-First 信封预算工具，YNAB 最佳开源平替<br>（GitHub ~25k–30k+ Stars） | SimpleFIN / GoCardless 第三方桥接，或 CSV/QFX 导入 | **商户/分类预算级**<br>（围绕“每一块钱分配信封”） | **中**：桌面端可单机运行（SQLite）；多端同步需自托管 Node.js CRDT Sync Server | 优秀：本地 SQLite + CRDT，支持 E2EE | 原生无小票 OCR；社区用 `actual-ai` 做流水分类 | 强绑定“信封预算”哲学，不按月分配每一分钱反而有心理负担；缺单品价格雷达 |
| **Beancount + Fava**<br>*(GPL-2.0 / MIT)* | 工程师纯文本复式记账事实标准<br>（~6.3k + ~2.6k Stars） | Python `beangulp` 解析银行 CSV/OFX，或手写 `.beancount` | **会计科目级**<br>（极度严谨的多币种、持仓成本、税务追踪） | **低至中（学习曲线陡）**：纯文本 + Git + Python CLI / Fava Web UI | 极佳：纯本地文本，天然配合 Git，永不过时 | 经典派用 `smart_importer`；现代派用 LLM OCR 转语法 | 复式借贷心智成本高；把 40 行超市小票拆成平衡分录极其繁琐 |
| **Maybe → Sure**<br>*(AGPL-3.0)* | 颜值最高的开源净资产与财富看板<br>（原 `maybe-finance/maybe` ~54.2k Stars 已归档；社区接棒 **`we-promise/sure`** ~16k–19.5k+ Stars） | 银行连接器（Plaid / SimpleFIN 等）或 CSV 导入 | **账户/资产净值级**<br>（聚焦银行卡、投资组合、房贷、净资产曲线） | **高**：Ruby on Rails + Hotwire + PostgreSQL 重型全栈容器 | 自托管私有；开启实时银行同步仍需外部聚合接口 | 社区分支有 `sure-mcp-server` 等外围实验 | 原主库归档依赖社区 Fork；偏“财富仪表盘”，不解决买菜性价比与消费结构 |
| **ezBookkeeping**<br>*(MIT)* | 轻量级自托管个人记账应用<br>（GitHub ~6k+ Stars） | Web/PWA 手动记账、导入 CSV/Excel/OFX/Beancount 等 | **交易/分类级**<br>（收支、转账、图片附件、交易地图） | **低（容器级）**：Go 后端（~30MB 内存）+ Vue 3 + SQLite/MySQL/PG | 自托管私有，支持 2FA / Passkeys / OIDC | **提供官方 MCP Server 与 Agent Skills** | 仍是传统的“数据库后台 + 多端表单”范式，缺买菜单位成本与三阶梯摊销分析 |
| **AI Receipt Trackers**<br>*（如 BiteSpend、GroceryTracker Pro）* | 垂直赛道的移动端 AI 小票与买菜比价 SaaS | 手机拍照 / PDF 上传，云端 OCR 解析 | **SKU 单品级**<br>（逐行品名、跨店历史比价、个人通胀率） | **零门槛**（App Store / Google Play 下载即用） | **云端托管**：需注册账号上传小票至厂商云端 | 产品核心即云端 Vision OCR + 品名归一化 | 闭源 SaaS、扫描限额 + Pro 订阅；只管买菜不管房租/保险/年付摊销，形成数据孤岛 |
| **商业标杆**<br>*（Monarch / YNAB）* | 北美商业个人财务双雄<br>（Monarch ~\$99.99/yr；YNAB ~\$109/yr） | **Plaid / MX / Finicity** 自动拉取全美银行与投资账户 | **商户交易级 / 净资产级**<br>（极少触及单品 SKU） | **零门槛**（商业云端 SaaS + 原生 App） | **隐私让渡**：财务流水全量托管给第三方聚合商 | 账单订阅识别、分类预测、基础问答 | 贵（\$100+/年）；Plaid 经常因 MFA 断连；大卖场混杂消费仍是单一黑盒 |
| **`home-ledger-harness`**<br>*(MIT)* | **AI-Harness-Native 本地家庭账本与 SKU 物价雷达** | **小票照片 / 促销海报**丢进 `inbox/`，由 AI Agent 驱动两级 VLM 解析 | **SKU 单品 + `$/lb` / `$/gal` + 账单级 `$0.00` 对账** | **极简无服务**：零 Docker、零数据库、纯 Python 3 标准库生成**单文件 HTML** | **100% Local-First**：`data/`、`inbox/`、`outputs/` 默认 gitignore，零外部账号与遥测 | **Agent 即操作员**：`AGENTS.md` + JSON Schema + Python 校验门禁，天然适配主流 Coding Agent | **刻意不做全能财务软件**：不做自动绑卡同步、不做股票净资产与复式报税报表 |

### 诚实边界：谁**不**适合用 `home-ledger-harness`？

好的工具选型必须敢于划清边界。如果你的核心诉求属于以下情况，直接用社区成熟方案会幸福得多：
- **你需要实时自动同步 10+ 张信用卡、支票账户和券商持仓，追求“零拍照”全自动流水聚合** → 请选 **Monarch Money**、**Actual Budget**（配 SimpleFIN/GoCardless）或 **Sure**。
- **你需要严格的复式记账、资产负债表、多币种汇率损益与报税级审计** → **Beancount + Fava** 或 **Firefly III** 是无可争议的工业级标准。
- **你很少去大型商超采购，绝大多数消费是单笔小额扫码，且不用本地 AI Coding Agent** → **ezBookkeeping** 或移动端记账 App 会顺手得多。

`home-ledger-harness` 真正服务的，是**重视隐私、常在商超采购、想知道家庭真实物价与固定生活底盘、并且已经习惯把 AI Coding Agent 当作日常副驾驶的人**。

---

## 四、自然延伸方向：顺着这套架构还能长出什么？

因为整套系统的数据底座是清晰、可审计的本地 JSON，任何新想法都只需要在 `AGENTS.md` 里加一段规约、在前端加一个小模块，就能自然长出来。以下是三个最顺滑的延伸方向：

### 1. 白名单反向过滤超市海报（已内置可运行 CLI）
传统逛超市海报的逻辑是“超市推送 200 个商品，你在里面大海捞针，结果顺手买了一堆本来不需要的打折零食”。
有了 `whitelist_prices.json` 之后，方向彻底反过来——而且已经内置了纯 Python 3 标准库脚本 [`app/scripts/filter_flyer.py`](../app/scripts/filter_flyer.py) 与合成样例 [`demo_data/sample_weekly_flyer.txt`](../demo_data/sample_weekly_flyer.txt)：
- **优先零操作网上抓取**：让 AI Agent 主动检索常去超市本周线上特价（Flipp、Costco Coupon Book、门店 Weekly Ad），管道直连 `python3 app/scripts/filter_flyer.py --stdin`（同样支持本地拍照上传或粘贴促销邮件）；
- 自动用你家的核心白名单过滤掉 **70%–95% 的无关促销噪音**（内置样例实测从 25 条中过滤 18 条，过滤率 **72.0%**）；
- 对比你家 `household_actual` 常态价，直接输出一张 Markdown 表标出 **`✅ REAL DEAL`（真打折）**、**`❌ FAKE SALE`（伪促销）** 与 **`➖ NORMAL`**。

```bash
python3 app/scripts/filter_flyer.py --demo
```

### 2. 单引擎 + 外部私有数据解耦模式（`--data-dir` / `--out-html`）
很多自托管工具一旦自己改了几行代码，个人数据与程序代码就混在同一个仓库里，既不敢轻易 `git push` 又难同步上游更新。`home-ledger-harness` 原生支持**单引擎 + 外部私有数据目录解耦**：
- 开源仓库只做纯净的上游引擎（`core.py`、`build_site.py`、`export_csv.py`、`app/web/src/`）；
- 个人真实账本完全放在 Git 仓库之外的独立加密/同步目录中；
- 日常自用发现新需求 → 直接迭代开源仓库代码并提 PR/push → 一行命令重新指向本地私有目录生成新看板，**零代码分叉、零隐私泄露风险**：
```bash
python3 app/scripts/core.py --data-dir /path/to/private/data
python3 app/scripts/build_site.py --data-dir /path/to/private/data --out-html /path/to/private/outputs/index.html
```

### 3. Local-First + 匿名众包菜价的隐私分层思考
很多人在看到 `$/lb` 物价雷达后都会问：“如果大家都能共享附近超市的实测菜价，岂不是天然形成一个实时本地通胀指数？”
但我们必须守住一条不可妥协的**隐私分层红线**：
- **第 1 层（绝对私有，永不出本地）**：原始小票照片、家庭房租/房贷、育儿学费、双人分摊比例、银行卡尾号、完整月度总支出——全部物理隔离在 gitignored 的本地 `data/` 与 `inbox/` 中，**零上传、零云端账号**。
- **第 2 层（可选、显式脱敏的公共物价信号）**：如果未来想做社区级本地菜价雷达，唯一允许导出的只是彻底剥离身份后的极简四元组：`(metro_zip3, store_brand, canonical_sku, unit_price_usd, YYYY-MM)`，例如 `("981", "Costco", "Wild Pacific Sockeye Salmon", 13.49, "2026-10")`。家庭账本永远是私密的，而公开价格信号可以安全流动——两者在物理架构上彻底解耦。

---

## 五、工程品味：为什么坚持“严格无框架 TypeScript + 零依赖 Python + 确定性 CI”？

个人软件最怕两件事：**半年后依赖全挂（Dependency Rot）**，以及**AI 改两行代码把整套账算歪**。我们在工程选型上刻意保持极度克制：

1. **后端纯 Python 3 标准库（零 `pip install`）**：
   - [`app/scripts/core.py`](../app/scripts/core.py) 与 [`app/scripts/build_site.py`](../app/scripts/build_site.py) 不依赖任何第三方 Python 包，macOS / Linux 克隆即跑。
   - **确定性数学护栏**：`round(sum(items.line_total) + tax + tip, 2) == round(total, 2)` 必须严丝合缝（仅对极少数分摊舍入容忍 `$0.01`），耐用品税费分摊、周期账单 `effective_from / effective_to` 切片全部写死在纯函数和不变量断言里——**绝不把加减法交给概率模型去“猜”**。
2. **前端严格无框架 TypeScript（`strict: true`，零 React/Vue/Webpack）**：
   - [`package.json`](../package.json) 里只有一个 `devDependency`（`typescript`），[`tsconfig.json`](../tsconfig.json) 开启 `strict: true`、`noImplicitAny: true`、`noUnusedLocals: true`。
   - [`app/web/src/types.ts`](../app/web/src/types.ts) 与 5 份正式的 JSON Schema（Draft 2020-12，位于 [`schemas/`](../schemas/)）严格对齐。AI Agent 无论帮你加什么新卡片，只要字段名写错或类型不匹配，`npm run typecheck` 当场报错拦截，彻底避免“改完页面白屏”。
   - 编译产物直接由 `build_site.py` 内联进单个 `index.html`，离线双击就能看。
3. **GitHub Actions 持续验证（[`.github/workflows/ci.yml`](../.github/workflows/ci.yml)）**：
   - 每次提交自动跑三道门禁：`npm run typecheck`（严格 TS 静态检查）→ `python3 app/scripts/core.py --demo`（164 张合成小票 `$0.00` 闭环校验）→ `build_site.py --demo` 构建与内联 JS 语法检查。
4. **12 套独立皮肤 × 3 套布局的语义 Token 抽象（[`themes.ts`](../app/web/src/themes.ts) / [`themes.css`](../app/web/themes.css)）**：
   - 产品层面坚持**「1 套克制专业的默认主视觉（瑞士金融极简）+ 按场景分组的低打扰皮肤库」**：日常查账默认零干扰，顶栏收拢为单一的 **`🎨 外观`** 浮层（带一键 **`恢复默认`** 与 `?theme=<id>` URL 直达参数）；同时通过纯 CSS 变量（`data-theme`）与结构布局（`data-layout`: `classic` / `bento` / `editorial`）彻底解耦，提供 **12 套风格完全独立的皮肤**（含纯白无投影的 Notion 风、莫兰迪奶油轻奢、点阵纹理的 Hobonichi 手账、100% 纯黑白灰阶的墨水屏、System 7 横纹窗口的复古经典 Mac OS、液态/极光毛玻璃、新粗野波普等），并自动同步重绘 Chart.js 图表配色。
5. **100% 本地浏览器合成的「分享中心」（[`share.ts`](../app/web/src/share.ts)）**：
   - 很多人想在小红书或博客复盘「这个月到底花在哪」，但最怕两件事：**暴露隐私（城市/店名/人名）**和**暴露真实收入/支出水平**。
   - 右上角内置 `📤 分享中心`（支持 `?share=1` 直达），直接用原生 HTML5 Canvas 在浏览器本地渲染 **5 类 2× Retina 高清战报卡**（月度总览 / 超市采购 / 旅行账单 / 固定支出结构 / 外食档位），支持 `3:4` 竖图与 `16:9` 横图、一键复制或下载 PNG，默认开启**脱敏模式**，并支持**仅显示百分比**模式（零数据上传、零外部依赖库）。
6. **移动端自动表格卡片化与首列吸左（[`components.ts`](../app/web/src/components.ts) / [`styles.css`](../app/web/styles.css)）**：
   - 针对手机竖屏看 8–11 列宽表格的痛点，前端通过轻量 `MutationObserver` 自动把明细/目录型宽表转为**「单条一卡」的键值对竖排卡片**（自动隐藏 `#` 与 `小票原文` 等噪音列）；对账表与品类矩阵保留横滑并固定**首列吸左**；KPI 收紧为 **2×2 紧凑网格**，让手机端查账同样清爽。

<p>
  <img src="./screenshots/share-center.png" alt="分享中心（5 类高清账单卡 · 本地生成）" width="66%" />
  <img src="./screenshots/mobile-view.png" alt="移动端响应式卡片视图" width="28%" />
</p>

7. **出门买菜 30 秒速查清单与跨年维度筛选（[`restock.ts`](../app/web/src/tabs/restock.ts) / [`overview.ts`](../app/web/src/tabs/overview.ts)）**：
   - 在 `Tab 2 → 🔁 补货 · 宠物 · 质保` 顶部聚合「复购补货提醒 + 白名单常态价 + 首选门店」，支持按门店筛选、本地勾选记忆与一键复制按店分组的待买清单；
   - 在 `Tab 1 → 📆 年份` 新增跨年筛选（`全部年份 / 2026 / 2027 ...`），保证记满一年后月度对账表依然清晰耐看。

---

## 六、尾声：让工具服务于人的秩序感

AI Coding Agent 的普及，正在把大量过去“因为开发与维护成本太高而不得不订阅商业 SaaS”的场景，重新拉回到**「个人定制软件（Personal Software）」**的领地。

在这套新范式里，最舒服的分工其实是：
- **AI 负责语义脏活**：看图识字、翻译小票黑话、归类门店、记录口头碎账与过滤海报噪音；
- **确定性代码守住数学底线**：`$0.00` 对账、类型检查、外部私有目录解耦与单文件零依赖交付；
- **人来定义品味与好生活**：决定哪些开支该被剥离出焦虑视野、哪些白名单好物值得长期守护，以及想给家里添一个什么样的新功能。

> **表面上是个家庭记账网页，底层其实是一套属于自己家的迷你 Google Travel + 超市全品类比价引擎——把不同渠道的同一个 SKU / 油价 / 机酒对齐，结合你自己的生活品味做减法。**

如果你也想用几张小票就长出属于自己家的账本，欢迎直接克隆 [`home-ledger-harness`](https://github.com/Liyuk/home-ledger-harness)，让你的 AI Agent 读一遍 [`AGENTS.md`](../AGENTS.md) 就可以开工。
