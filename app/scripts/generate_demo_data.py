#!/usr/bin/env python3
"""Generate a deterministic, 100% synthetic 6-month Seattle family-of-3 dataset (2026-07 to 2026-12) in demo_data/.

Persona: Jordan & Taylor (2 Adults + 1 3-Year-Old Toddler + 1 Pet + 2 Cars in Seattle / Eastside, WA)
PRNG Seed: 20261213 (fully reproducible, organic natural variance)
Story Arc:
  - Before (2026-07 to 2026-09): Overlapping subscriptions + unoptimized PCC/QFC routing, Shell/Chevron gas & frequent dining
  - After  (2026-10 to 2026-12): Canceled 2 overlapping subscriptions (-$85/mo) + Costco/Costco Gas/TJ's/Uwajimaya routing
"""

from __future__ import annotations

import calendar
import json
import random
from pathlib import Path
from typing import Any

PROJECT_ROOT = Path(__file__).resolve().parents[2]
DEMO_DIR = PROJECT_ROOT / "demo_data"
RECEIPTS_DIR = DEMO_DIR / "receipts"

SEED = 20261213
RNG = random.Random(SEED)

WA_SALES_TAX = 0.1025  # Seattle, WA local + state sales tax on taxable non-grocery items


def r2(val: float) -> float:
    return round(float(val) + 1e-9, 2)


def write_json(path: Path, payload: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def rand_time(weekend: bool = False, evening: bool = False) -> str:
    if evening:
        h = RNG.randint(17, 20)
    elif weekend:
        h = RNG.randint(10, 17)
    else:
        h = RNG.randint(11, 19)
    m = RNG.randint(0, 59)
    return f"{h:02d}:{m:02d}"


def jitter_price(base: float, spread: float = 0.08) -> float:
    """Apply subtle realistic grocery price micro-jitter."""
    val = base + RNG.uniform(-spread, spread)
    return r2(max(0.25, val))


def pick_card(jordan_prob: float = 0.52) -> str:
    return "Jordan · Visa ****3184" if RNG.random() < jordan_prob else "Taylor · Mastercard ****7749"


def build_household_config() -> dict[str, Any]:
    return {
        "household_name": "Jordan & Taylor · Family of 3 (Seattle Synthetic Demo)",
        "site_title": "家庭账单与超市比价雷达 · Home Ledger Harness",
        "region": "Seattle / Eastside, WA (Synthetic Demo · 2 Adults + 1 Toddler + 1 Pet + 2 Cars)",
        "currency": "USD",
        "is_demo": True,
        "durable_big_item_threshold_usd": 95,
        "payers": [
            {
                "id": "Jordan",
                "label": "Jordan",
                "icon": "👤",
                "badge_class": "b-purple",
                "role_note": "承担2B2B公寓整租 ($2,850)、主力混动SUV车贷 ($460)、光纤宽带 ($75)、云/音乐/开发订阅 ($48) 及双车年审牌照摊销（日常超市/育儿/加油交替刷卡）",
            },
            {
                "id": "Taylor",
                "label": "Taylor",
                "icon": "👥",
                "badge_class": "b-green",
                "role_note": "承担3岁幼儿托幼 ($1,550)、全家医保 ($340)、通勤车贷 ($265)、水电垃圾 ($145)、健身流媒体 ($98)、双车半年保费及双线手机套餐",
            },
        ],
        "data_sources": {
            "import_credit_card_statements": False,
            "primary_inputs": ["receipt_photos", "base_costs_json", "whitelist_prices_json"],
        },
        "household_principles": {
            "food_waste_rate": "<5%",
            "chase_weekly_deals": False,
            "buying_strategy": "Proven Whitelist + Reverse Flyer Filtering",
        },
        "category_taxonomy": {
            "base_cost_categories": {
                "housing": "住房租金",
                "childcare": "托幼早教",
                "insurance": "家庭医疗保险",
                "auto": "车辆出行",
                "utilities": "水电能源",
                "telecom": "宽带通讯",
                "subscription": "数字与内容订阅",
                "fitness": "健身运动",
                "pet": "宠物耗材",
            },
            "receipt_types": [
                "grocery",
                "household",
                "household_retail",
                "dining",
                "pet",
                "pharmacy",
                "travel_rental",
                "gas",
                "entertainment",
                "service",
                "gift",
                "verbal_note",
                "other",
            ],
            "item_categories": [
                "肉禽",
                "海鲜",
                "蔬菜",
                "水果",
                "蛋奶豆制品",
                "主食粮油调味",
                "熟食速食冷冻",
                "零食饮料烘焙",
                "日用家居个护",
                "服饰鞋包",
                "理发美容",
                "餐饮外卖",
                "加油租车出行",
                "车辆保养停车",
                "育儿与教育",
                "医疗与药房",
                "玩乐票务",
                "宠物用品医疗",
                "人情送礼",
                "税费押金袋子",
                "其他",
            ],
        },
        "evening_clearance_store_keyword": "",
        "store_normalization_aliases": [
            {"canonical": "Costco Gas (Seattle)", "all_tokens": ["costco", "gas"]},
            {"canonical": "Costco (Seattle)", "match": "costco"},
            {"canonical": "Shell (Ballard)", "all_tokens": ["shell", "ballard"]},
            {"canonical": "Chevron (Fremont)", "all_tokens": ["chevron", "fremont"]},
            {"canonical": "Trader Joe's (Ballard)", "match": "trader joe"},
            {"canonical": "Uwajimaya (Seattle)", "match": "uwajimaya"},
            {"canonical": "QFC / Kroger", "any_tokens": ["qfc", "kroger"]},
            {"canonical": "PCC Community Markets", "match": "pcc"},
            {"canonical": "REI (Seattle Flagship)", "match": "rei"},
            {"canonical": "Target", "match": "target"},
            {"canonical": "Mud Bay (Pet)", "match": "mud bay"},
            {"canonical": "CVS Pharmacy", "match": "cvs"},
            {"canonical": "Bartell Drugs", "match": "bartell"},
            {"canonical": "Alaska Airlines", "match": "alaska air"},
            {"canonical": "Woodland Park Zoo", "match": "woodland park zoo"},
            {"canonical": "Museum of Flight", "match": "museum of flight"},
            {"canonical": "Olympic National Park", "match": "olympic natl park"},
            {"canonical": "Vancouver Aquarium", "match": "vancouver aquarium"},
            {"canonical": "Phoenix Zoo & Botanical", "any_tokens": ["phoenix zoo", "desert botanical"]},
            {"canonical": "WA State Ferries", "any_tokens": ["wsdot", "ferry"]},
            {"canonical": "Ballard Barber & Salon", "match": "ballard barber"},
            {"canonical": "Seattle Auto Care", "match": "seattle auto care"},
            {"canonical": "Bellevue Swim School", "match": "bellevue swim"},
            {"canonical": "Ballard Vet Clinic", "any_tokens": ["ballard vet", "ballard animal hospital"]},
            {"canonical": "Nordstrom Rack", "match": "nordstrom rack"},
        ],
        "store_memberships": [
            {
                "store": "Costco (Seattle)",
                "status": "Gold Star 家庭会员（大包装刚需核心）",
                "fee_badge": "$65 / 年",
                "fee_badge_cls": "b-blue",
                "tip": "锁定有机鸡蛋、野生红三文鱼、去骨鸡腿肉、华州蜜脆苹果与卷纸等大包装刚需",
            },
            {
                "store": "Trader Joe's (Ballard)",
                "status": "无会员体系（全员统一常态低价）",
                "fee_badge": "无需操作",
                "fee_badge_cls": "b-gray",
                "tip": "小份有机胡萝卜、牛油果、按根买香蕉、全脂鲜奶与冷冻快手菜，零浪费补货首选",
            },
            {
                "store": "Uwajimaya (Seattle)",
                "status": "免费积分卡（结账扫码累计）",
                "fee_badge": "免费积分",
                "fee_badge_cls": "b-green",
                "tip": "上海青苗、带皮五花肉、超嫩豆腐、亚洲面食与调味品绝对主力",
            },
            {
                "store": "QFC / Kroger",
                "status": "免费 Advantage 会员（数字优惠券 + 油费积分）",
                "fee_badge": "免费积分",
                "fee_badge_cls": "b-green",
                "tip": "10 月后从主力降级为顺路补缺站，仅在数字券叠加时购买应季蔬果",
            },
            {
                "store": "PCC Community Markets",
                "status": "社区有机超市（按需顺路购入）",
                "fee_badge": "按需消费",
                "fee_badge_cls": "b-gray",
                "tip": "单价较高，10 月优化动线后仅在本地应季浆果或手工烘焙促销时偶尔购入",
            },
        ],
    }


def build_assets_liabilities() -> dict[str, Any]:
    return {
        "updated_at": "2026-12-31",
        "items": [
            {
                "id": "emergency_hysa_reserve",
                "title": "家庭应急与旅行高息储蓄池（Emergency HYSA Reserve · 独立目标）",
                "name": "High-Yield Savings Reserve (4.25% APY · 6-Month Emergency & Travel Buffer)",
                "owner": "Jordan & Taylor",
                "currency_code": "USD",
                "currency_symbol": "$",
                "include_in_local_cashflow": False,
                "monthly_income_label": "每月自动定额转入",
                "monthly_income": 800,
                "monthly_expense_label": "常态月度支取",
                "monthly_expense": 0,
                "net_monthly_cashflow": 800,
                "loan_mechanism_note": "纯合成演示示例：发薪日自动划转 $800 至高息储蓄池，与日常消费账本物理隔离（include_in_local_cashflow: false），避免将内部储蓄误计为消费。",
                "key_milestone_note": "目标储备 $24,000（约 6 个月家庭基础开销）；10 月优化账单后每月额外多留存 ~$450，预计提前 5 个月达标。",
                "strategy": "应急金达标后将超出部分自动转入低费率宽基指数基金定投，保持资产与日常流水清晰分离。",
            }
        ],
    }


def build_whitelist_prices() -> dict[str, Any]:
    skus = [
        # 肉禽海鲜
        {
            "id": "sockeye_salmon",
            "category": "肉禽海鲜",
            "name_zh": "野生红三文鱼排",
            "name_en": "Wild Pacific Sockeye Salmon Fillet",
            "unit": "$/lb",
            "household_actual": {"store": "Costco (Seattle)", "price": 15.49, "date": "2026-12-19", "note": "夏低($11.99)冬高($15.49)"},
            "market_prices": [
                {"store": "Costco (Seattle)", "price_low": 11.99, "price_high": 15.49, "note": "7–8月盛产期抄底"},
                {"store": "QFC / Kroger", "price_low": 14.99, "price_high": 17.99, "note": "常规鲜切"},
                {"store": "PCC Community Markets", "price_low": 18.99, "price_high": 21.99, "note": "本地野生"},
            ],
            "best_buy_store": "Costco (Seattle)",
            "saving_tip": "太平洋西北 7–8 月捕捞旺季低至 $11.99/lb，冬季涨至 $15.49/lb；旺季可多买分装冷冻。",
        },
        {
            "id": "chicken_thighs",
            "category": "肉禽海鲜",
            "name_zh": "去骨去皮鸡腿肉",
            "name_en": "Boneless Skinless Chicken Thighs",
            "unit": "$/lb",
            "household_actual": {"store": "Costco (Seattle)", "price": 3.39, "date": "2026-12-14", "note": "独立分包极好存"},
            "market_prices": [
                {"store": "Costco (Seattle)", "price_low": 3.29, "price_high": 3.59, "note": "家庭分包"},
                {"store": "Trader Joe's (Ballard)", "price_low": 3.99, "price_high": 4.49, "note": "小盒"},
                {"store": "QFC / Kroger", "price_low": 4.29, "price_high": 5.49, "note": "常规价"},
            ],
            "best_buy_store": "Costco (Seattle)",
            "saving_tip": "比普通超市便宜 25%–35%，自带真空小包按顿解冻不浪费。",
        },
        {
            "id": "pork_belly",
            "category": "肉禽海鲜",
            "name_zh": "带皮五花肉",
            "name_en": "Skin-On Pork Belly",
            "unit": "$/lb",
            "household_actual": {"store": "Uwajimaya (Seattle)", "price": 5.49, "date": "2026-12-21", "note": "分层均匀"},
            "market_prices": [
                {"store": "Uwajimaya (Seattle)", "price_low": 5.19, "price_high": 5.79, "note": "常态带皮"},
                {"store": "Costco (Seattle)", "price_low": 4.49, "price_high": 4.99, "note": "无皮大条"},
            ],
            "best_buy_store": "Uwajimaya (Seattle)",
            "saving_tip": "红烧肉与卤肉需带皮选 Uwajimaya；烤五花肉片可选 Costco 大包装。",
        },
        {
            "id": "ground_beef",
            "category": "肉禽海鲜",
            "name_zh": "草饲瘦牛肉馅 (88/12)",
            "name_en": "Grass-Fed Ground Beef 88/12",
            "unit": "$/lb",
            "household_actual": {"store": "Costco (Seattle)", "price": 6.49, "date": "2026-12-05", "note": "3连包 4lb"},
            "market_prices": [
                {"store": "Costco (Seattle)", "price_low": 6.29, "price_high": 6.69, "note": "有机草饲"},
                {"store": "PCC Community Markets", "price_low": 8.99, "price_high": 9.99, "note": "本地牧场"},
            ],
            "best_buy_store": "Costco (Seattle)",
            "saving_tip": "做肉酱意面和汉堡肉饼主力蛋白，Costco 单价低近 $3/lb。",
        },
        {
            "id": "frozen_shrimp",
            "category": "肉禽海鲜",
            "name_zh": "去壳大虾仁 (2lb)",
            "name_en": "Raw Tail-Off Peeled Shrimp 2lb",
            "unit": "$/袋",
            "household_actual": {"store": "Costco (Seattle)", "price": 15.99, "date": "2026-11-22", "note": "偶有 -$3 立减"},
            "market_prices": [
                {"store": "Costco (Seattle)", "price_low": 14.99, "price_high": 16.99, "note": "2lb大袋"},
                {"store": "Trader Joe's (Ballard)", "price_low": 8.99, "price_high": 9.99, "note": "1lb小袋"},
            ],
            "best_buy_store": "Costco (Seattle)",
            "saving_tip": "折合 ~$8/lb，工作日 15 分钟快手菜必备蛋白。",
        },
        # 蔬菜
        {
            "id": "baby_bok_choy",
            "category": "蔬菜",
            "name_zh": "上海青苗",
            "name_en": "Shanghai Baby Bok Choy",
            "unit": "$/lb",
            "household_actual": {"store": "Uwajimaya (Seattle)", "price": 2.55, "date": "2026-12-21", "note": "冬季小涨至$2.55"},
            "market_prices": [
                {"store": "Uwajimaya (Seattle)", "price_low": 1.69, "price_high": 2.65, "note": "夏低冬高"},
                {"store": "QFC / Kroger", "price_low": 2.79, "price_high": 3.49, "note": "货源较少"},
            ],
            "best_buy_store": "Uwajimaya (Seattle)",
            "saving_tip": "冬季叶菜上涨约 50% 时可搭配西兰花与胡萝卜平衡蔬菜预算。",
        },
        {
            "id": "broccoli_crowns",
            "category": "蔬菜",
            "name_zh": "西兰花皇冠",
            "name_en": "Fresh Broccoli Crowns",
            "unit": "$/lb",
            "household_actual": {"store": "QFC / Kroger", "price": 1.99, "date": "2026-12-10", "note": "全年较稳"},
            "market_prices": [
                {"store": "QFC / Kroger", "price_low": 1.79, "price_high": 2.29, "note": "散装称重"},
                {"store": "PCC Community Markets", "price_low": 2.99, "price_high": 3.49, "note": "有机"},
            ],
            "best_buy_store": "QFC / Kroger",
            "saving_tip": "全年价差温和，清炒或空气炸锅烤西兰花零损耗。",
        },
        {
            "id": "organic_carrots",
            "category": "蔬菜",
            "name_zh": "有机整根胡萝卜 (1lb)",
            "name_en": "Organic Carrots 1lb Bag",
            "unit": "$/袋",
            "household_actual": {"store": "Trader Joe's (Ballard)", "price": 0.99, "date": "2026-12-18", "note": "6个月铁稳$0.99"},
            "market_prices": [
                {"store": "Trader Joe's (Ballard)", "price_low": 0.99, "price_high": 0.99, "note": "性价比天花板"},
                {"store": "PCC Community Markets", "price_low": 1.89, "price_high": 2.29, "note": "1lb"},
            ],
            "best_buy_store": "Trader Joe's (Ballard)",
            "saving_tip": "Ballard TJ's 常年 $0.99 不涨价，炖菜沙拉百搭。",
        },
        {
            "id": "yukon_potatoes",
            "category": "蔬菜",
            "name_zh": "黄金土豆 (10lb)",
            "name_en": "Yukon Gold Potatoes 10lb",
            "unit": "$/袋",
            "household_actual": {"store": "Costco (Seattle)", "price": 6.29, "date": "2026-11-22", "note": "$0.63/lb"},
            "market_prices": [
                {"store": "Costco (Seattle)", "price_low": 5.99, "price_high": 6.49, "note": "10lb大袋"},
                {"store": "QFC / Kroger", "price_low": 1.49, "price_high": 1.79, "note": "散装$/lb"},
            ],
            "best_buy_store": "Costco (Seattle)",
            "saving_tip": "单价不到散装一半，阴凉处存放 2–3 周轻松吃完。",
        },
        {
            "id": "shiitake_mushrooms",
            "category": "蔬菜",
            "name_zh": "鲜香菇",
            "name_en": "Fresh Shiitake Mushrooms",
            "unit": "$/lb",
            "household_actual": {"store": "Uwajimaya (Seattle)", "price": 5.29, "date": "2026-12-21", "note": "伞厚味浓"},
            "market_prices": [
                {"store": "Uwajimaya (Seattle)", "price_low": 4.89, "price_high": 5.49, "note": "散装按需"},
                {"store": "PCC Community Markets", "price_low": 8.99, "price_high": 10.99, "note": "本地有机"},
            ],
            "best_buy_store": "Uwajimaya (Seattle)",
            "saving_tip": "Uwajimaya 散装拿 0.6–0.9 lb 刚好炒两顿，比盒装省 40%。",
        },
        # 水果
        {
            "id": "honeycrisp_apples",
            "category": "水果",
            "name_zh": "华州蜜脆苹果",
            "name_en": "Washington Honeycrisp Apples",
            "unit": "$/lb",
            "household_actual": {"store": "QFC / Kroger", "price": 1.55, "date": "2026-12-10", "note": "10月丰收季跌至$1.49/lb"},
            "market_prices": [
                {"store": "QFC / Kroger", "price_low": 1.39, "price_high": 2.99, "note": "10-11月产季抄底"},
                {"store": "Costco (Seattle)", "price_low": 1.45, "price_high": 2.25, "note": "4lb盒装折合"},
                {"store": "PCC Community Markets", "price_low": 2.49, "price_high": 3.99, "note": "有机产季"},
            ],
            "best_buy_store": "QFC / Kroger",
            "saving_tip": "华盛顿州本地苹果 10 月上市暴跌近 48%（$2.89→$1.49/lb），秋冬最划算水果。",
        },
        {
            "id": "hass_avocados",
            "category": "水果",
            "name_zh": "哈斯牛油果 (4个装)",
            "name_en": "Hass Avocados 4ct Bag",
            "unit": "$/袋",
            "household_actual": {"store": "Trader Joe's (Ballard)", "price": 3.99, "date": "2026-12-18", "note": "均价$1/个"},
            "market_prices": [
                {"store": "Trader Joe's (Ballard)", "price_low": 3.79, "price_high": 4.29, "note": "4个小袋"},
                {"store": "PCC Community Markets", "price_low": 1.99, "price_high": 2.49, "note": "单个有机"},
            ],
            "best_buy_store": "Trader Joe's (Ballard)",
            "saving_tip": "三口之家买 TJ's 4 个装，大人小孩刚好错峰吃完。",
        },
        {
            "id": "organic_bananas",
            "category": "水果",
            "name_zh": "有机香蕉 (按根)",
            "name_en": "Organic Bananas (Each)",
            "unit": "$/根",
            "household_actual": {"store": "Trader Joe's (Ballard)", "price": 0.29, "date": "2026-12-18", "note": "精准买5-7根"},
            "market_prices": [
                {"store": "Trader Joe's (Ballard)", "price_low": 0.25, "price_high": 0.29, "note": "按根卖"},
                {"store": "QFC / Kroger", "price_low": 0.79, "price_high": 0.89, "note": "$/lb整把"},
            ],
            "best_buy_store": "Trader Joe's (Ballard)",
            "saving_tip": "按根精准采购，彻底杜绝放黑浪费。",
        },
        {
            "id": "organic_blueberries",
            "category": "水果",
            "name_zh": "有机蓝莓 (18oz)",
            "name_en": "Organic Blueberries 18oz",
            "unit": "$/盒",
            "household_actual": {"store": "Costco (Seattle)", "price": 5.99, "date": "2026-11-08", "note": "早餐酸奶绝配"},
            "market_prices": [
                {"store": "Costco (Seattle)", "price_low": 4.99, "price_high": 6.49, "note": "18oz大盒"},
                {"store": "PCC Community Markets", "price_low": 4.49, "price_high": 5.49, "note": "6oz小盒"},
            ],
            "best_buy_store": "Costco (Seattle)",
            "saving_tip": "单盎司比精品有机超市便宜近一半。",
        },
        # 蛋奶豆与咖啡
        {
            "id": "organic_eggs_24",
            "category": "蛋奶豆与咖啡",
            "name_zh": "有机散养鸡蛋 (24枚)",
            "name_en": "Kirkland Organic Pasture Eggs 24ct",
            "unit": "$/盒",
            "household_actual": {"store": "Costco (Seattle)", "price": 8.99, "date": "2026-12-19", "note": "6个月0波动铁稳"},
            "market_prices": [
                {"store": "Costco (Seattle)", "price_low": 8.99, "price_high": 8.99, "note": "$4.50/打"},
                {"store": "Trader Joe's (Ballard)", "price_low": 4.99, "price_high": 5.49, "note": "12枚"},
                {"store": "PCC Community Markets", "price_low": 6.99, "price_high": 7.99, "note": "12枚"},
            ],
            "best_buy_store": "Costco (Seattle)",
            "saving_tip": "10 月从 PCC/QFC 切换到 Costco 后，单打鸡蛋直降 $2.50+。",
        },
        {
            "id": "organic_tofu",
            "category": "蛋奶豆与咖啡",
            "name_zh": "超嫩有机豆腐",
            "name_en": "Organic Silken Soft Tofu",
            "unit": "$/盒",
            "household_actual": {"store": "Uwajimaya (Seattle)", "price": 1.69, "date": "2026-12-21", "note": "常年稳在$1.59-$1.79"},
            "market_prices": [
                {"store": "Uwajimaya (Seattle)", "price_low": 1.49, "price_high": 1.79, "note": "极稳低价"},
                {"store": "PCC Community Markets", "price_low": 2.79, "price_high": 3.19, "note": "盒装"},
            ],
            "best_buy_store": "Uwajimaya (Seattle)",
            "saving_tip": "每次去 Uwajimaya 顺手带 2–3 盒，做味噌汤或麻婆豆腐极划算。",
        },
        {
            "id": "greek_yogurt",
            "category": "蛋奶豆与咖啡",
            "name_zh": "希腊高蛋白原味酸奶 (32oz)",
            "name_en": "Organic Plain Greek Yogurt 32oz",
            "unit": "$/桶",
            "household_actual": {"store": "Trader Joe's (Ballard)", "price": 5.49, "date": "2026-12-18", "note": "大桶装高性价比"},
            "market_prices": [
                {"store": "Trader Joe's (Ballard)", "price_low": 5.49, "price_high": 5.79, "note": "32oz"},
                {"store": "QFC / Kroger", "price_low": 5.99, "price_high": 6.99, "note": "32oz"},
            ],
            "best_buy_store": "Trader Joe's (Ballard)",
            "saving_tip": "大桶装配蓝莓和燕麦，比单杯精品酸奶省 50% 以上。",
        },
        {
            "id": "seattle_coffee_beans",
            "category": "蛋奶豆与咖啡",
            "name_zh": "西雅图手冲中烘咖啡豆 (2lb)",
            "name_en": "Pacific NW Medium Roast Whole Beans 2lb",
            "unit": "$/袋",
            "household_actual": {"store": "Costco (Seattle)", "price": 16.99, "date": "2026-12-05", "note": "居家手冲<$0.40/杯"},
            "market_prices": [
                {"store": "Costco (Seattle)", "price_low": 15.99, "price_high": 17.99, "note": "2lb大袋"},
                {"store": "PCC Community Markets", "price_low": 14.99, "price_high": 16.99, "note": "12oz精品豆"},
            ],
            "best_buy_store": "Costco (Seattle)",
            "saving_tip": "工作日居家手冲替代咖啡店拿铁，每月轻松省 $80+。",
        },
        {
            "id": "organic_milk",
            "category": "蛋奶豆与咖啡",
            "name_zh": "有机全脂鲜奶 (半加仑)",
            "name_en": "Organic Whole Milk Half Gallon",
            "unit": "$/盒",
            "household_actual": {"store": "Trader Joe's (Ballard)", "price": 4.29, "date": "2026-12-18", "note": "份量刚好不过期"},
            "market_prices": [
                {"store": "Trader Joe's (Ballard)", "price_low": 4.29, "price_high": 4.49, "note": "半加仑"},
                {"store": "PCC Community Markets", "price_low": 5.49, "price_high": 5.99, "note": "本地牧场"},
            ],
            "best_buy_store": "Trader Joe's (Ballard)",
            "saving_tip": "三口之家买单盒半加仑最新鲜。",
        },
        # 饮品与主食
        {
            "id": "calrose_rice",
            "category": "饮品与主食",
            "name_zh": "优质珍珠米 (15lb)",
            "name_en": "Nishiki / Tamanishiki Rice 15lb",
            "unit": "$/袋",
            "household_actual": {"store": "Uwajimaya (Seattle)", "price": 21.99, "date": "2026-10-18", "note": "约够吃3个月"},
            "market_prices": [
                {"store": "Uwajimaya (Seattle)", "price_low": 20.99, "price_high": 22.99, "note": "15lb"},
                {"store": "QFC / Kroger", "price_low": 11.99, "price_high": 13.49, "note": "5lb小袋"},
            ],
            "best_buy_store": "Uwajimaya (Seattle)",
            "saving_tip": "15lb 装每磅便宜 40%，约每季度补 1 袋。",
        },
        {
            "id": "sparkling_water",
            "category": "饮品与主食",
            "name_zh": "无糖风味气泡水 (24罐)",
            "name_en": "Sparkling Water Variety 24-Pack",
            "unit": "$/箱",
            "household_actual": {"store": "Costco (Seattle)", "price": 10.99, "date": "2026-12-05", "note": "$0.46/罐"},
            "market_prices": [
                {"store": "Costco (Seattle)", "price_low": 9.99, "price_high": 11.49, "note": "24罐"},
                {"store": "Trader Joe's (Ballard)", "price_low": 3.99, "price_high": 4.29, "note": "8罐"},
            ],
            "best_buy_store": "Costco (Seattle)",
            "saving_tip": "居家佐餐饮品平替，单罐不到 5 毛钱。",
        },
        {
            "id": "sourdough_bread",
            "category": "饮品与主食",
            "name_zh": "手工酸种面包",
            "name_en": "Artisan Sourdough Loaf",
            "unit": "$/条",
            "household_actual": {"store": "Trader Joe's (Ballard)", "price": 3.79, "date": "2026-12-18", "note": "早餐主力碳水"},
            "market_prices": [
                {"store": "Trader Joe's (Ballard)", "price_low": 3.49, "price_high": 3.99, "note": "常态低价"},
                {"store": "PCC Community Markets", "price_low": 6.49, "price_high": 7.49, "note": "本地烘焙坊"},
            ],
            "best_buy_store": "Trader Joe's (Ballard)",
            "saving_tip": "切片冷冻随吃随烤，比精品烘焙省一半。",
        },
    ]

    comparisons = [
        {"cat": "肉禽海鲜", "item": "野生红三文鱼", "best": "Costco (Seattle)：$11.99–$15.49/lb", "alt": "PCC：$18.99–$21.99/lb", "note": "Costco 便宜 25%–35%，7–8 月盛产期最低。"},
        {"cat": "肉禽海鲜", "item": "去骨鸡腿肉", "best": "Costco (Seattle)：$3.29–$3.59/lb", "alt": "QFC：$4.49–$5.49/lb", "note": "自带独立小包，按顿取用零浪费。"},
        {"cat": "水果", "item": "华州蜜脆苹果", "best": "QFC / Costco 产季：$1.39–$1.59/lb", "alt": "夏季 / PCC：$2.89–$3.99/lb", "note": "10 月华州丰收季直降近 50%，秋冬水果首选。"},
        {"cat": "蔬菜", "item": "有机胡萝卜", "best": "Trader Joe's (Ballard)：1lb $0.99", "alt": "PCC：1lb $1.99", "note": "TJ's 6 个月铁稳 $0.99，无脑购入。"},
        {"cat": "蛋奶豆制品", "item": "有机散养鸡蛋", "best": "Costco (Seattle)：24 枚 $8.99 ($4.50/打)", "alt": "PCC：12 枚 $7.49", "note": "仅此一项切换到 Costco 每月即可省 ~$12。"},
        {"cat": "蛋奶豆制品", "item": "超嫩有机豆腐", "best": "Uwajimaya：$1.59–$1.79/盒", "alt": "PCC：$2.99/盒", "note": "Uwajimaya 价格常年稳定，顺路必带。"},
        {"cat": "烘焙主食", "item": "酸种吐司面包", "best": "Trader Joe's：$3.79/条", "alt": "PCC 本地烘焙：$6.99/条", "note": "工作日早餐选 TJ's，周末偶尔去 Pike Place 改善口味。"},
    ]

    return {
        "active_month": "2026-12",
        "region": "Seattle / Bellevue, WA (Synthetic Demo)",
        "household_principles": {
            "food_waste_rate": "<5%",
            "chase_weekly_deals": False,
            "buying_strategy": "Proven Whitelist + Reverse Flyer Filtering",
        },
        "cross_store_comparisons": comparisons,
        "snapshots": [{"month": "2026-12", "skus": skus}],
    }


def make_receipt(
    img_id: str,
    date: str,
    time_str: str,
    store_std: str,
    store_name: str,
    city: str,
    scope: str,
    receipt_type: str,
    items: list[dict[str, Any]],
    tax_rate: float = 0.0,
    tax_override: float | None = None,
    tip: float = 0.0,
    status: str = "active",
    payment_method: str | None = None,
    notes: str = "",
) -> dict[str, Any]:
    subtotal = r2(sum(it["line_total"] for it in items))
    if tax_override is not None:
        tax = r2(tax_override)
    else:
        taxable = sum(
            it["line_total"]
            for it in items
            if it["category"] in ("日用家居个护", "餐饮外卖", "加油租车出行", "熟食速食冷冻")
            and it["line_total"] > 0
        )
        tax = r2(taxable * tax_rate)
    tip_val = r2(tip)
    total = r2(subtotal + tax + tip_val)
    total_savings = r2(sum(it.get("discount", 0.0) for it in items))
    return {
        "image_file": img_id,
        "status": status,
        "scope": scope,
        "receipt_type": receipt_type,
        "date": date,
        "time": time_str,
        "store_std": store_std,
        "store_name": store_name,
        "store_address_or_city": city,
        "subtotal": subtotal,
        "tax": tax,
        "tip": tip_val,
        "total": total,
        "total_savings": total_savings,
        "payment_method": payment_method or pick_card(),
        "notes": notes,
        "items": items,
    }


def item(
    cat: str,
    zh: str,
    en: str,
    raw: str,
    qty: float,
    weight_lb: float,
    unit_price: float,
    unit_type: str,
    discount: float = 0.0,
    line_total_override: float | None = None,
) -> dict[str, Any]:
    if line_total_override is not None:
        lt = r2(line_total_override)
    elif weight_lb > 0:
        lt = r2(weight_lb * unit_price - discount)
    else:
        lt = r2(qty * unit_price - discount)
    return {
        "category": cat,
        "product_name_zh": zh,
        "product_name_en": en,
        "raw_name": raw,
        "quantity": qty,
        "weight_lb": r2(weight_lb),
        "unit_price": r2(unit_price),
        "unit_type": unit_type,
        "line_total": lt,
        "discount": r2(discount),
    }


def pick_spaced_days(year: int, month: int, count: int, min_gap: int = 2, avoid: set[int] | None = None) -> list[int]:
    """Sample organic, realistically spaced shopping days in a given month."""
    max_day = calendar.monthrange(year, month)[1]
    blocked = set(avoid or set())
    candidates = [d for d in range(1, max_day + 1) if d not in blocked]
    for _ in range(200):
        chosen = sorted(RNG.sample(candidates, min(count, len(candidates))))
        if all((chosen[i] - chosen[i - 1]) >= min_gap for i in range(1, len(chosen))):
            return chosen
    # Fallback evenly distributed with jitter
    step = max(1, len(candidates) // max(1, count))
    return sorted(candidates[i * step] for i in range(min(count, len(candidates))))


def generate_all_receipts() -> dict[str, list[dict[str, Any]]]:
    months = ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"]

    # Seasonal PNW price curves across 6 months (0=Jul .. 5=Dec)
    salmon_base = [11.99, 12.29, 13.49, 14.29, 14.99, 15.49]     # +29% winter rise
    honeycrisp_base = [2.89, 2.79, 2.19, 1.49, 1.54, 1.59]       # -48% WA Oct harvest drop
    bokchoy_base = [1.69, 1.75, 1.95, 2.19, 2.45, 2.55]          # +51% winter leafy green rise
    broccoli_base = [1.85, 1.89, 1.99, 2.09, 2.19, 2.05]         # mild seasonal wave
    chicken_base = [3.39, 3.35, 3.49, 3.29, 3.39, 3.45]          # steady
    pork_belly_base = [5.29, 5.39, 5.49, 5.55, 5.45, 5.59]       # steady

    by_month: dict[str, list[dict[str, Any]]] = {}

    for m_idx, m in enumerate(months):
        year, mo = int(m[:4]), int(m[5:])
        is_before = m_idx < 3  # Jul-Sep: Before adopting ledger; Oct-Dec: After optimization
        rcps: list[dict[str, Any]] = []
        seq = 1

        def next_id() -> str:
            nonlocal seq
            out = f"SEA_{m.replace('-', '')}_{seq:02d}.jpg"
            seq += 1
            return out

        # Avoid trip dates for local groceries so calendar stays realistic
        trip_days: set[int] = set()
        if m == "2026-08":
            trip_days = {14, 15, 16}  # Olympic National Park Weekend
        elif m == "2026-10":
            trip_days = {9, 10, 11}   # Vancouver, BC 3-Day Trip

        # ------------------------------------------------------------------
        # 1. COSTCO (SEATTLE) — Before: 1 trip/mo | After: 2 trips/mo
        # ------------------------------------------------------------------
        costco_count = 1 if is_before else 2
        costco_days = pick_spaced_days(year, mo, costco_count, min_gap=10, avoid=trip_days)
        for t_i, day in enumerate(costco_days):
            d = f"{m}-{day:02d}"
            its: list[dict[str, Any]] = [
                item("蛋奶豆制品", "有机散养鸡蛋 (24枚)", "Kirkland Organic Pasture Eggs 24ct", "KS ORG EGGS 24CT", 2 if (not is_before and t_i == 0) else 1, 0, 8.99, "盒"),
                item("水果", "华州蜜脆苹果 (4lb)", "WA Honeycrisp Apples 4lb", "WA HONEYCRISP 4LB", 1, 0, r2(honeycrisp_base[m_idx] * 3.85), "盒"),
            ]
            if t_i == 0:
                sal_w = r2(RNG.uniform(2.15, 3.45))
                sal_p = jitter_price(salmon_base[m_idx], 0.15)
                its.append(item("海鲜", "野生红三文鱼排", "Wild Sockeye Salmon Fillet", "WILD SOCKEYE SALMON", 1, sal_w, sal_p, "lb"))
                chk_w = r2(RNG.uniform(3.40, 4.82))
                chk_p = jitter_price(chicken_base[m_idx], 0.08)
                its.append(item("肉禽", "去骨去皮鸡腿肉", "Boneless Skinless Chicken Thighs", "KS CHKN THIGHS", 1, chk_w, chk_p, "lb"))
                its.append(item("蔬菜", "有机嫩菠菜 (1lb)", "Organic Baby Spinach 1lb", "ORG BABY SPINACH", 1, 0, jitter_price(4.49, 0.15), "盒"))
                if RNG.random() < 0.75:
                    disc_bt = 4.00 if m_idx % 2 == 0 else 0.0
                    its.append(item("日用家居个护", "Kirkland 卷纸 (30卷)", "Bath Tissue 30-Roll", "KS BATH TISSUE 30RL", 1, 0, 19.99, "提", discount=disc_bt))
                if m_idx in (0, 2, 4):
                    its.append(item("主食粮油调味", "特级初榨橄榄油 (2L)", "Extra Virgin Olive Oil 2L", "KS EVOO 2L", 1, 0, 19.99, "瓶"))
                if m_idx in (1, 3, 5):
                    its.append(item("零食饮料烘焙", "西雅图手冲中烘咖啡豆 (2lb)", "PNW Medium Roast Coffee 2lb", "PNW ROAST BEANS 2LB", 1, 0, 16.99, "袋", discount=2.50 if m_idx == 5 else 0.0))
                if RNG.random() < 0.65:
                    its.append(item("零食饮料烘焙", "无糖风味气泡水 (24罐)", "Sparkling Water 24-Pack", "SPARKLING WTR 24PK", 1, 0, 10.99, "箱"))
                # Toddler staples at Costco
                its.append(item("日用家居个护", "Kirkland 幼儿拉拉裤/纸尿裤", "Kirkland Signature Diapers / Pull-Ups", "KS DIAPERS PULL-UPS", 1, 0, 44.99, "箱", discount=9.00 if m_idx % 2 == 0 else 0.0))
                its.append(item("零食饮料烘焙", "有机果泥吸吸袋 (24袋装)", "Organic Fruit & Veggie Pouches 24pk", "ORG FRUIT POUCHES 24PK", 1, 0, 14.99, "盒"))
                if m_idx % 2 == 0:
                    its.append(item("日用家居个护", "Kirkland 婴儿无香湿巾 (900片)", "Kirkland Baby Wipes 900ct", "KS BABY WIPES 900CT", 1, 0, 21.99, "箱"))
                if not is_before:
                    its.append(item("肉禽", "精选牛排 / 肋眼切块", "USDA Choice Ribeye / Strip", "CHOICE BEEF STEAK", 1, r2(RNG.uniform(2.30, 3.20)), jitter_price(14.49, 0.45), "lb"))
                    its.append(item("蛋奶豆制品", "有机无糖杏仁奶/豆浆 (6盒)", "Organic Unsweetened Soymilk 6pk", "ORG SOYMILK 6PK", 1, 0, 11.99, "箱"))
                    its.append(item("蛋奶豆制品", "熟成车打奶酪块 (2lb)", "Tillamook Sharp Cheddar 2lb", "TILLAMOOK CHEDDAR 2LB", 1, 0, 10.99, "块"))
                    its.append(item("蔬菜", "带枝串番茄 (4lb)", "Tomatoes on the Vine 4lb", "TOMATOES VINE 4LB", 1, 0, jitter_price(7.99, 0.40), "盒"))
                    its.append(item("主食粮油调味", "有机燕麦片 / 意面家庭装", "Organic Rolled Oats / Pasta Pack", "ORG OATS & PASTA", 1, 0, jitter_price(12.49, 1.20), "组"))
            else:
                beef_w = r2(RNG.uniform(2.80, 4.20))
                its.append(item("肉禽", "草饲瘦牛肉馅 (88/12)", "Grass-Fed Ground Beef", "ORG GROUND BEEF", 1, beef_w, jitter_price(6.49, 0.12), "lb"))
                its.append(item("蔬菜", "黄金土豆 (10lb)", "Yukon Gold Potatoes 10lb", "YUKON GOLD 10LB", 1, 0, jitter_price(6.29, 0.20), "袋"))
                its.append(item("水果", "有机蓝莓 (18oz)", "Organic Blueberries 18oz", "ORG BLUEBERRIES 18OZ", 1, 0, jitter_price(5.99, 0.35), "盒"))
                its.append(item("海鲜", "野生红三文鱼排", "Wild Sockeye Salmon Fillet", "WILD SOCKEYE SALMON", 1, r2(RNG.uniform(2.20, 3.10)), jitter_price(salmon_base[m_idx], 0.15), "lb"))
                its.append(item("肉禽", "去骨去皮鸡腿肉", "Boneless Skinless Chicken Thighs", "KS CHKN THIGHS", 1, r2(RNG.uniform(3.20, 4.50)), jitter_price(chicken_base[m_idx], 0.08), "lb"))
                its.append(item("蔬菜", "有机西兰花小朵 (2lb)", "Organic Broccoli Florets 2lb", "ORG BROCCOLI 2LB", 1, 0, 5.49, "袋"))
                its.append(item("水果", "有机草莓 / 柑橘大盒", "Organic Strawberries / Mandarins", "SEASONAL FRUIT BOX", 1, 0, jitter_price(8.49, 0.90), "盒"))
                if m_idx in (3, 4, 5):
                    its.append(item("海鲜", "去壳大虾仁 (2lb)", "Raw Peeled Shrimp 2lb", "KS RAW SHRIMP 2LB", 1, 0, 15.99, "袋", discount=3.00 if m_idx == 4 else 0.0))
                if RNG.random() < 0.75:
                    its.append(item("零食饮料烘焙", "混合原味坚果 (2.5lb)", "Unsalted Mixed Nuts", "KS MIXED NUTS", 1, 0, 15.99, "罐", discount=2.00 if m_idx == 5 else 0.0))
                if RNG.random() < 0.7:
                    its.append(item("日用家居个护", "厨房纸巾 (12卷)", "Paper Towels 12-Roll", "KS PAPER TOWELS", 1, 0, 18.99, "提"))
                # Durable #3 in Nov: Sony WH-1000XM5 Headphones ($329 after $70 instant savings)
                if m == "2026-11" and t_i == 1:
                    its.append(item("日用家居个护", "Sony WH-1000XM5 降噪耳机 (耐用品大件)", "Sony WH-1000XM5 ANC Headphones", "SONY WH1000XM5 BLK", 1, 0, 399.00, "台", discount=70.00))

            rcps.append(make_receipt(
                next_id(), d, rand_time(weekend=True), "Costco (Seattle)", "COSTCO WHOLESALE #0001", "Seattle, WA",
                "daily_grocery", "grocery", its, tax_rate=WA_SALES_TAX,
                notes=("周末大包装采购 · 含黑五降噪耳机大件" if (m == "2026-11" and t_i == 1) else ("大包装蛋白与刚需补货" if not is_before else "偶尔去 Costco 采买"))
            ))

        # ------------------------------------------------------------------
        # 2. TRADER JOE'S (BALLARD) — Before: 2 trips/mo | After: 3-4 trips/mo
        #    (1 trip intentionally paired on same day as Costco for multi-store route!)
        # ------------------------------------------------------------------
        tj_count = 2 if is_before else RNG.choice([3, 4])
        tj_days = [costco_days[0]] + pick_spaced_days(year, mo, tj_count - 1, min_gap=5, avoid=trip_days | set(costco_days))
        for idx_tj, day in enumerate(sorted(set(tj_days))):
            d = f"{m}-{day:02d}"
            t_str = f"{RNG.randint(15, 17):02d}:{RNG.randint(10, 55):02d}" if day == costco_days[0] else rand_time(evening=True)
            its = [
                item("蔬菜", "有机整根胡萝卜 (1lb)", "Organic Carrots 1lb", "ORG CARROTS 1LB", 1, 0, 0.99, "袋"),
                item("水果", "有机香蕉 (按根)", "Organic Bananas", "ORG BANANAS EA", RNG.randint(5, 7), 0, 0.29, "根"),
                item("蛋奶豆制品", "有机全脂鲜奶 (半加仑)", "Organic Whole Milk Half Gal", "ORG WHOLE MILK HG", 1, 0, 4.29, "盒"),
            ]
            if RNG.random() < 0.85:
                its.append(item("水果", "哈斯牛油果 (4个装)", "Hass Avocados 4ct", "HASS AVOCADOS 4CT", 1, 0, jitter_price(3.99, 0.15), "袋"))
            if RNG.random() < 0.80:
                its.append(item("零食饮料烘焙", "手工酸种面包", "Artisan Sourdough Loaf", "SOURDOUGH BREAD", 1, 0, 3.79, "条"))
            if RNG.random() < 0.70:
                its.append(item("蛋奶豆制品", "希腊高蛋白原味酸奶 (32oz)", "Organic Greek Yogurt 32oz", "ORG GREEK YOGURT", 1, 0, 5.49, "桶"))
            if RNG.random() < 0.60:
                its.append(item("蔬菜", "西葫芦 (1.5lb)", "Zucchini Squash 1.5lb", "ZUCCHINI 1.5LB", 1, 0, 2.49, "袋"))
            if RNG.random() < 0.55:
                its.append(item("熟食速食冷冻", "日式鸡肉煎饺 (冷冻)", "Chicken Gyoza Potstickers", "CHKN GYOZA FROZ", 1, 0, 3.99, "袋"))
            if is_before and RNG.random() < 0.75:
                its.append(item("零食饮料烘焙", "黑巧克力杏仁脆片", "Dark Chocolate Almond Bark", "DK CHOC ALMOND", 1, 0, 4.99, "盒"))
                its.append(item("零食饮料烘焙", "精酿气泡苹果酒 (4罐)", "Craft Hard Cider 4pk", "PNW HARD CIDER", 1, 0, 10.99, "组"))

            rcps.append(make_receipt(
                next_id(), d, t_str, "Trader Joe's (Ballard)", "TRADER JOE'S #130 BALLARD", "Seattle, WA",
                "daily_grocery", "grocery", its, tax_rate=0.0,
                notes=("与 Costco 同日顺路小份补货" if day == costco_days[0] else "Ballard 零浪费小份生鲜补货")
            ))

        # ------------------------------------------------------------------
        # 3. UWAJIMAYA (SEATTLE) — Before: 1-2 trips/mo | After: 2-3 trips/mo
        # ------------------------------------------------------------------
        uwa_count = RNG.choice([1, 2]) if is_before else RNG.choice([2, 3])
        uwa_days = pick_spaced_days(year, mo, uwa_count, min_gap=7, avoid=trip_days | set(costco_days))
        for t_i, day in enumerate(uwa_days):
            d = f"{m}-{day:02d}"
            bc_w = r2(RNG.uniform(1.15, 2.15))
            bc_p = jitter_price(bokchoy_base[m_idx], 0.08)
            sh_w = r2(RNG.uniform(0.65, 1.05))
            its = [
                item("蔬菜", "上海青苗", "Shanghai Baby Bok Choy", "BABY BOK CHOY", 1, bc_w, bc_p, "lb"),
                item("蔬菜", "鲜香菇", "Fresh Shiitake Mushrooms", "FRESH SHIITAKE", 1, sh_w, jitter_price(5.19, 0.20), "lb"),
                item("蛋奶豆制品", "超嫩有机豆腐", "Organic Silken Soft Tofu", "ORG SOFT TOFU", RNG.choice([2, 3]), 0, jitter_price(1.69, 0.10), "盒"),
                item("蔬菜", "嫩姜与青葱", "Fresh Ginger & Green Onion", "GINGER SCALLION", 1, 0, jitter_price(2.39, 0.20), "份"),
            ]
            if RNG.random() < 0.80:
                pb_w = r2(RNG.uniform(1.25, 2.48))
                pb_p = jitter_price(pork_belly_base[m_idx], 0.15)
                its.append(item("肉禽", "带皮五花肉", "Skin-On Pork Belly", "PORK BELLY SKIN ON", 1, pb_w, pb_p, "lb"))
            if RNG.random() < 0.65:
                its.append(item("主食粮油调味", "生抽酱油 / 味噌酱补货", "Japanese Soy Sauce / Miso", "KIKKOMAN / MISO", 1, 0, jitter_price(4.79, 0.40), "瓶"))
            if RNG.random() < 0.55:
                its.append(item("熟食速食冷冻", "日式拉面鲜面条", "Fresh Ramen Noodles 2pk", "SUN NOODLE RAMEN", 1, 0, 5.49, "袋"))
            if m in ("2026-07", "2026-10") and t_i == 0:
                its.append(item("主食粮油调味", "优质珍珠米 (15lb)", "Nishiki Premium Rice 15lb", "NISHIKI RICE 15LB", 1, 0, 21.99, "袋"))
            if RNG.random() < 0.50:
                its.append(item("零食饮料烘焙", "抹茶红豆麻薯/烘焙点心", "Matcha Bakery Treats", "UWAJIMAYA BAKERY", 1, 0, jitter_price(6.99, 0.80), "盒"))

            rcps.append(make_receipt(
                next_id(), d, rand_time(weekend=True), "Uwajimaya (Seattle)", "UWAJIMAYA SEATTLE", "Seattle, WA",
                "daily_grocery", "grocery", its, tax_rate=0.0,
                notes="国际区亚超生鲜叶菜、豆腐与五花肉采购"
            ))

        # ------------------------------------------------------------------
        # 4. QFC / KROGER — Before: 4 trips/mo (heavier baskets) | After: 1-2 trips/mo (light fill-in)
        # ------------------------------------------------------------------
        qfc_count = 4 if is_before else RNG.choice([1, 2])
        # Pair 1 QFC trip on same day as Uwajimaya for multi-store route
        qfc_days = [uwa_days[0]] + pick_spaced_days(year, mo, qfc_count - 1, min_gap=4, avoid=trip_days | set(uwa_days))
        for idx_q, day in enumerate(sorted(set(qfc_days))):
            d = f"{m}-{day:02d}"
            t_str = f"{RNG.randint(17, 19):02d}:{RNG.randint(5, 55):02d}" if day == uwa_days[0] else rand_time(evening=True)
            app_w = r2(RNG.uniform(1.85, 3.65))
            app_p = jitter_price(honeycrisp_base[m_idx], 0.08)
            broc_w = r2(RNG.uniform(0.95, 1.95))
            broc_p = jitter_price(broccoli_base[m_idx], 0.12)
            its = [
                item("水果", "华州蜜脆苹果", "WA Honeycrisp Apples", "WA HONEYCRISP APPL", 1, app_w, app_p, "lb"),
                item("蔬菜", "西兰花皇冠", "Fresh Broccoli Crowns", "BROCCOLI CROWNS", 1, broc_w, broc_p, "lb"),
            ]
            if is_before:
                # Before optimization: buying expensive staples, meat, snacks at QFC
                its.append(item("蛋奶豆制品", "放养鸡蛋 (12枚)", "Pasture Raised Eggs 12ct", "PASTURE EGGS 12CT", 1, 0, jitter_price(6.99, 0.30), "盒"))
                if RNG.random() < 0.70:
                    chk_w = r2(RNG.uniform(1.65, 2.55))
                    its.append(item("肉禽", "去骨鸡胸肉/鸡腿肉", "Fresh Chicken Thighs", "QFC CHKN THIGHS", 1, chk_w, jitter_price(5.29, 0.30), "lb"))
                if RNG.random() < 0.65:
                    sal_w = r2(RNG.uniform(1.10, 1.85))
                    its.append(item("海鲜", "鲜切红三文鱼", "Fresh Sockeye Salmon", "QFC SOCKEYE FILLET", 1, sal_w, jitter_price(salmon_base[m_idx] + 3.20, 0.40), "lb"))
                its.append(item("零食饮料烘焙", "精酿气泡水与薯片零食", "Sparkling Water & Kettle Chips", "SNACKS & BEV", 1, 0, jitter_price(12.49, 2.20), "组", discount=1.50 if RNG.random() < 0.4 else 0.0))
                if RNG.random() < 0.6:
                    its.append(item("熟食速食冷冻", "超市即食烤鸡与沙拉盒", "Deli Rotisserie & Salad", "QFC DELI MEAL", 1, 0, jitter_price(15.99, 1.50), "份"))
            else:
                # After optimization: light targeted fill-in with Advantage coupon
                if RNG.random() < 0.65:
                    its.append(item("蔬菜", "圣女果 / 彩椒补缺", "Cherry Tomatoes / Bell Peppers", "FRESH PRODUCE", 1, 0, jitter_price(3.99, 0.50), "盒", discount=0.50 if RNG.random() < 0.5 else 0.0))
                if RNG.random() < 0.50:
                    its.append(item("蛋奶豆制品", "无糖燕麦奶", "Unsweetened Oat Milk", "OAT MILK 64OZ", 1, 0, 4.49, "盒", discount=0.75 if RNG.random() < 0.4 else 0.0))

            rcps.append(make_receipt(
                next_id(), d, t_str, "QFC / Kroger", "QFC #847 BALLARD/WALLINGFORD", "Seattle, WA",
                "daily_grocery", "grocery", its, tax_rate=WA_SALES_TAX,
                notes=("优化前高频常规采买（单价偏高）" if is_before else "优化后轻补缺（仅买应季苹果/西兰花）")
            ))

        # ------------------------------------------------------------------
        # 5. PCC COMMUNITY MARKETS — Before: 3 trips/mo (pricey organic/deli) | After: 0-1 trip/mo
        # ------------------------------------------------------------------
        pcc_count = 3 if is_before else (1 if m_idx in (3, 5) else 0)
        if pcc_count > 0:
            pcc_days = pick_spaced_days(year, mo, pcc_count, min_gap=6, avoid=trip_days | set(costco_days))
            for day in pcc_days:
                d = f"{m}-{day:02d}"
                its = [
                    item("零食饮料烘焙", "本地烘焙手工酸种面包", "Local Artisan Sourdough", "PCC ARTISAN LOAF", 1, 0, 6.99, "条"),
                    item("水果", "华州本地有机应季浆果/核果", "Local Organic Seasonal Fruit", "PCC ORG FRUIT", 1, r2(RNG.uniform(1.10, 2.20)), jitter_price(4.99, 0.60), "lb"),
                ]
                if is_before:
                    its.append(item("海鲜", "本地野生三文鱼片", "Local Wild Salmon", "PCC WILD SALMON", 1, r2(RNG.uniform(0.95, 1.55)), jitter_price(19.99, 0.90), "lb"))
                    its.append(item("蛋奶豆制品", "本地牧场有机鸡蛋 (12枚)", "Local Pasture Eggs 12ct", "PCC PASTURE EGGS", 1, 0, 7.49, "盒"))
                    its.append(item("熟食速食冷冻", "PCC 熟食热吧与沙拉称重", "PCC Hot Bar & Deli Salad", "PCC DELI BAR", 1, 0, jitter_price(21.50, 3.50), "份"))
                    its.append(item("零食饮料烘焙", "西雅图精品手冲咖啡豆 (12oz)", "Local Roaster Coffee 12oz", "LOCAL COFFEE 12OZ", 1, 0, 15.99, "袋"))
                else:
                    its.append(item("蔬菜", "本地有机羽衣甘蓝/番茄", "Local Organic Produce", "PCC ORG VEG", 1, 0, jitter_price(5.49, 0.80), "份"))

                rcps.append(make_receipt(
                    next_id(), d, rand_time(weekend=True), "PCC Community Markets", "PCC COMMUNITY MARKETS FREMONT", "Seattle, WA",
                    "daily_grocery", "grocery", its, tax_rate=WA_SALES_TAX,
                    notes=("优化前冲动去高端有机超市采购" if is_before else "偶尔顺路买本地应季水果与手工面包")
                ))

        # ------------------------------------------------------------------
        # 5b. BEFORE-PHASE LEAKY / IMPULSE / DUPLICATE PANTRY RUNS (Jul-Sep only!)
        # ------------------------------------------------------------------
        if is_before:
            leak_days = pick_spaced_days(year, mo, 2, min_gap=8, avoid=trip_days | set(costco_days))
            # Leak 1: Late-night convenience / boutique snack run
            rcps.append(make_receipt(
                next_id(), f"{m}-{leak_days[0]:02d}", f"{RNG.randint(20, 22):02d}:{RNG.randint(10, 55):02d}",
                "Ballard Corner Market", "BALLARD CORNER MARKET", "Seattle, WA",
                "daily_grocery", "grocery",
                [
                    item("零食饮料烘焙", "便利店冷萃咖啡 (2瓶)", "Bottled Cold Brew Coffee x2", "COLD BREW 12OZ X2", 2, 0, 5.49, "瓶"),
                    item("零食饮料烘焙", "深夜冲动冰淇淋与薯片", "Pint Ice Cream & Kettle Chips", "ICE CREAM & CHIPS", 1, 0, jitter_price(13.98, 1.50), "组"),
                ],
                tax_rate=WA_SALES_TAX, notes="Before 阶段漏水消费：深夜便利店高价冲动补零食"
            ))
            # Leak 2: Duplicate pantry / impulse small-basket run within same week
            dup_day = min(calendar.monthrange(year, mo)[1], uwa_days[0] + 3)
            if dup_day not in trip_days:
                rcps.append(make_receipt(
                    next_id(), f"{m}-{dup_day:02d}", rand_time(evening=True),
                    "QFC / Kroger", "QFC #847 BALLARD/WALLINGFORD", "Seattle, WA",
                    "daily_grocery", "grocery",
                    [
                        item("主食粮油调味", "生抽酱油 / 橄榄油 (同周买重)", "Soy Sauce / Olive Oil (Duplicate Buy)", "PANTRY DUPLICATE BUY", 1, 0, jitter_price(11.49, 1.80), "瓶"),
                        item("熟食速食冷冻", "下班懒人即食意面盒", "Prepared Microwave Entree x2", "DELI HEAT & EAT X2", 2, 0, 8.99, "盒"),
                    ],
                    tax_rate=WA_SALES_TAX, notes="Before 阶段漏水消费：忘记家里已有库存导致同周买重 + 临时即食餐"
                ))

        # ------------------------------------------------------------------
        # 6. DAILY DINING — Before: 6 trips/mo | After: 2-3 trips/mo
        # ------------------------------------------------------------------
        dining_pool = [
            ("Din Tai Fung (Bellevue)", "DIN TAI FUNG BELLEVUE", "Bellevue, WA", "小笼包与双人晚餐", 86.0, 108.0, 0.18),
            ("Ballard Ramen", "BALLARD RAMEN HOUSE", "Seattle, WA", "豚骨拉面与煎饺双人餐", 42.0, 56.0, 0.18),
            ("Fremont Pho", "FREMONT PHO & BANH MI", "Seattle, WA", "越南牛肉粉与春卷", 34.0, 44.0, 0.15),
            ("Pike Place Bakery", "PIKE PLACE ARTISAN BAKERY", "Seattle, WA", "周末早午餐与手冲咖啡", 26.0, 38.0, 0.15),
            ("Capitol Hill Tacos", "CAPITOL HILL TACOS & BAR", "Seattle, WA", "墨西哥卷饼与饮品", 38.0, 54.0, 0.18),
            ("Dick's Drive-In", "DICK'S DRIVE-IN WALLINGFORD", "Seattle, WA", "西雅图经典汉堡薯条夜宵", 16.5, 22.5, 0.0),
        ]
        din_count = 6 if is_before else 3
        din_days = pick_spaced_days(year, mo, din_count, min_gap=3, avoid=trip_days)
        chosen_spots = RNG.sample(dining_pool, k=din_count)
        for day, (st_std, st_raw, city, dish, p_lo, p_hi, tip_r) in zip(din_days, chosen_spots):
            d = f"{m}-{day:02d}"
            base_p = r2(RNG.uniform(p_lo, p_hi))
            tip_v = r2(base_p * tip_r) if tip_r > 0 else 0.0
            rcps.append(make_receipt(
                next_id(), d, rand_time(evening=(tip_r > 0)), st_std, st_raw, city,
                "daily_dining", "dining",
                [item("餐饮外卖", dish, f"Meal at {st_std}", "FOOD & BEVERAGE", 1, 0, base_p, "餐")],
                tax_rate=WA_SALES_TAX, tip=tip_v,
                notes=("优化前高频外食与咖啡" if is_before else "精简后的高幸福感周末聚餐")
            ))

        # ------------------------------------------------------------------
        # 7. REGULAR HOUSEHOLD & TODDLER (Target), PET SUPPLIES (Mud Bay) & PHARMACY FSA/HSA (CVS)
        # ------------------------------------------------------------------
        tgt_day = pick_spaced_days(year, mo, 1, avoid=trip_days | {22})[0]
        rcps.append(make_receipt(
            next_id(), f"{m}-{tgt_day:02d}", rand_time(weekend=True), "Target", "TARGET SEATTLE NORTHGATE", "Seattle, WA",
            "daily_household", "household",
            [
                item("日用家居个护", "洗衣液与洗碗机凝珠", "Laundry Detergent & Dish Pods", "TIDE / CASCADE PODS", 1, 0, jitter_price(24.99, 2.50), "组", discount=3.00 if m_idx % 2 == 1 else 0.0),
                item("日用家居个护", "洗护沐浴与个人护理补货", "Personal Care & Toiletries", "PERSONAL CARE", 1, 0, jitter_price(21.49, 4.00), "组"),
                item("日用家居个护", "3岁幼儿换季童装与绘本", "Toddler Seasonal Clothes & Picture Books", "CAT & JACK / BOOKS", 1, 0, jitter_price(28.99, 4.50), "组"),
                *(
                    [item("日用家居个护", "家居清洁喷雾与垃圾袋", "Cleaning Spray & Trash Bags", "HOME ESSENTIALS", 1, 0, jitter_price(15.49, 2.00), "组")]
                    if RNG.random() < 0.7 else []
                ),
            ],
            tax_rate=WA_SALES_TAX, notes="日常家居清洁、个护与3岁幼儿换季衣物绘本"
        ))

        if m_idx in (0, 2, 4):
            pet_day = pick_spaced_days(year, mo, 1, avoid=trip_days)[0]
            rcps.append(make_receipt(
                next_id(), f"{m}-{pet_day:02d}", rand_time(weekend=True), "Mud Bay (Pet)", "MUD BAY BALLARD", "Seattle, WA",
                "daily_household", "pet",
                [
                    item("日用家居个护", "无谷天然宠物主粮 (12lb)", "Natural Grain-Free Pet Food 12lb", "PET FOOD 12LB-PET", 1, 0, jitter_price(38.99, 1.50), "袋"),
                    item("日用家居个护", "冻干零食与清洁湿巾", "Freeze-Dried Treats & Wipes", "PET TREATS-PET", 1, 0, jitter_price(16.49, 1.20), "组"),
                ],
                tax_rate=WA_SALES_TAX, notes="Mud Bay 宠物常规主粮与零食补货"
            ))

        if m_idx in (0, 2, 4):
            ph_day = pick_spaced_days(year, mo, 1, avoid=trip_days)[0]
            otc_p = 13.49
            rcps.append(make_receipt(
                next_id(), f"{m}-{ph_day:02d}", rand_time(), "CVS Pharmacy", "CVS PHARMACY #03914 SEATTLE", "Seattle, WA",
                "daily_household", "pharmacy",
                [
                    item("日用家居个护", "儿童退烧止痛糖浆 (FSA/HSA Eligible)", "Children's Ibuprofen Fever Relief (FSA/HSA)", "CHILD FEVER MED FSA/HSA", 1, 0, otc_p, "盒"),
                    item("日用家居个护", "儿科门诊自付挂号费 (FSA/HSA Eligible)", "Pediatric Clinic Copay (FSA/HSA)", "PEDIATRIC COPAY FSA/HSA", 1, 0, 30.00, "次"),
                ],
                tax_override=r2(otc_p * WA_SALES_TAX), notes="CVS 儿科常用药与门诊自付（合规 FSA/HSA 报销凭证）"
            ))

        # ------------------------------------------------------------------
        # 8. ONE-OFF DURABLES (Jul: REI Tent $279; Aug: Standing Desk $189; Nov: Sony XM5 in Costco)
        # ------------------------------------------------------------------
        if m == "2026-07":
            rcps.append(make_receipt(
                next_id(), "2026-07-18", "13:42", "REI (Seattle Flagship)", "REI SEATTLE FLAGSHIP #11", "Seattle, WA",
                "daily_household", "household",
                [
                    item("日用家居个护", "REI 2人露营帐篷 (耐用品大件)", "REI Half Dome 2-Person Tent", "REI HALF DOME 2P TENT", 1, 0, 279.00, "顶"),
                    item("日用家居个护", "户外炉头气罐", "IsoPro Camp Fuel Canister", "CAMP FUEL 8OZ", 1, 0, 6.95, "罐"),
                ],
                tax_rate=WA_SALES_TAX, notes="夏季 PNW 露营耐用品大件 · 保留作 REI 质保凭证"
            ))

        if m == "2026-08":
            rcps.append(make_receipt(
                next_id(), "2026-08-22", "15:18", "Target", "TARGET SEATTLE NORTHGATE", "Seattle, WA",
                "daily_household", "household",
                [
                    item("日用家居个护", "桌面升降办公架 (耐用品大件)", "Standing Desk Converter", "STANDING DESK CONV", 1, 0, 189.00, "台"),
                    item("日用家居个护", "桌面理线收纳盒", "Cable Organizer Tray", "CABLE ORGANIZER", 1, 0, 14.50, "个"),
                ],
                tax_rate=WA_SALES_TAX, notes="居家办公人体工学升级大件"
            ))

        # ------------------------------------------------------------------
        # 9. GROUNDED FAMILY TRIPS (Aug: Olympic NP; Oct: Vancouver BC; Dec: PHX Flight+Hotel)
        # ------------------------------------------------------------------
        if m == "2026-08":
            rt_entries = [
                ("2026-08-15", "08:40", "WA State Ferries", "WSDOT BAINBRIDGE FERRY", "Seattle, WA", "travel_rental",
                 [item("加油租车出行", "西雅图-班布里奇岛家庭渡轮往返", "Bainbridge Island Family Vehicle Ferry", "WSF VEHICLE FERRY", 1, 0, 34.00, "次")], 0.0, None, 0.0, "奥林匹克半岛 2 日亲子游渡轮"),
                ("2026-08-15", "11:25", "Olympic National Park", "NPS OLYMPIC NATL PARK", "Port Angeles, WA", "entertainment",
                 [item("玩乐票务", "奥林匹克国家公园门票 (7日)", "Olympic National Park 7-Day Pass", "NPS OLYMPIC PASS", 1, 0, 30.00, "张")], 0.0, None, 0.0, "国家公园 7 日家庭通行证"),
                ("2026-08-15", "15:50", "Port Angeles Lodge", "PORT ANGELES FAMILY LODGE", "Port Angeles, WA", "travel_rental",
                 [item("加油租车出行", "天使港家庭旅馆住宿 (1晚)", "Port Angeles Lodge 1 Night", "LODGE STAY 1 NIGHT", 1, 0, 159.64, "night")], 0.115, 18.36, 0.0, "奥林匹克半岛住宿 1 晚（含税 $178.00）"),
                ("2026-08-15", "18:30", "Port Angeles Family Diner", "PORT ANGELES DINER", "Port Angeles, WA", "dining",
                 [item("餐饮外卖", "海鲜浓汤与儿童意面家庭晚餐", "Family Dinner (Chowder & Kids Pasta)", "FAMILY DINNER", 1, 0, 46.00, "餐")], 0.089, 4.09, 7.91, "首晚三口之家晚餐 ($58.00)"),
                ("2026-08-16", "12:15", "Hurricane Ridge Cafe", "HURRICANE RIDGE LODGE CAFE", "Port Angeles, WA", "dining",
                 [item("餐饮外卖", "次日山顶简餐热巧与三明治", "Day 2 Family Lunch & Cocoa", "FAMILY TRAIL LUNCH", 1, 0, 42.50, "餐")], 0.089, 3.78, 6.72, "次日亲子午餐 ($53.00)"),
                ("2026-08-16", "15:10", "Peninsula Fuel", "SHELL PORT TOWNSEND", "Port Townsend, WA", "gas",
                 [item("加油租车出行", "返程沿途加油 (8.75 gal)", "Return Trip Unleaded Fuel", "UNLEADED REG 87 GAS", 8.75, 0, 4.80, "gal")], 0.0, 0.0, 0.0, "半岛自驾返程加油 ($42.00)"),
            ]
            for dt, tm, st, raw_st, city, rtype, its, tr, tov, tp, nt in rt_entries:
                rcps.append(make_receipt(next_id(), dt, tm, st, raw_st, city, "road_trip", rtype, its, tax_rate=tr, tax_override=tov, tip=tp, notes=nt))

        if m == "2026-10":
            rt_entries = [
                ("2026-10-09", "09:20", "Bellingham Fuel Stop", "CHEVRON BELLINGHAM I5", "Bellingham, WA", "gas",
                 [item("加油租车出行", "北上温哥华加满油箱 (11.88 gal)", "I-5 Northbound Fuel", "UNLEADED REG 87 GAS", 11.88, 0, 4.04, "gal")], 0.0, 0.0, 0.0, "跨国自驾加油 ($48.00)"),
                ("2026-10-09", "15:45", "Burnaby Family Hotel", "BURNABY SUITES HOTEL YVR", "Burnaby, BC", "travel_rental",
                 [item("加油租车出行", "本拿比亲子套房酒店 (2晚)", "Burnaby Hotel 2 Nights (USD)", "HOTEL 2 NIGHTS USD", 2, 0, 141.96, "night")], 0.12, 34.08, 0.0, "温哥华 3 日游本拿比酒店 2 晚（USD 含税 $318.00）"),
                ("2026-10-09", "18:40", "Burnaby Ramen & Izakaya", "BURNABY RAMEN HOUSE", "Burnaby, BC", "dining",
                 [item("餐饮外卖", "首晚拉面与儿童乌冬家庭餐", "Day 1 Family Ramen Dinner", "FAMILY DINNER", 1, 0, 56.00, "餐")], 0.05, 2.80, 9.20, "温哥华首晚家庭晚餐 ($68.00)"),
                ("2026-10-10", "10:30", "Vancouver Aquarium", "VANCOUVER AQUARIUM", "Vancouver, BC", "entertainment",
                 [
                     item("玩乐票务", "温哥华水族馆成人票 x2 (USD)", "Vancouver Aquarium Adult Tickets x2", "AQUARIUM ADULT X2", 2, 0, 28.50, "张"),
                     item("玩乐票务", "温哥华水族馆3岁儿童票 (USD)", "Vancouver Aquarium Toddler Ticket", "AQUARIUM CHILD", 1, 0, 18.00, "张"),
                 ], 0.0, 0.0, 0.0, "温哥华水族馆三口之家门票 ($75.00)"),
                ("2026-10-10", "13:20", "Richmond Dim Sum", "RICHMOND DIM SUM HOUSE", "Richmond, BC", "dining",
                 [item("餐饮外卖", "列治文粤式早茶家庭午餐", "Day 2 Richmond Dim Sum Lunch", "DIM SUM FAMILY LUNCH", 1, 0, 48.00, "餐")], 0.05, 2.40, 7.60, "列治文家庭早茶 ($58.00)"),
                ("2026-10-11", "11:30", "Granville Island Market", "GRANVILLE ISLAND PUBLIC MKT", "Vancouver, BC", "dining",
                 [item("餐饮外卖", "格兰维尔岛亲子午餐与烘焙", "Day 3 Market Family Brunch", "MARKET FAMILY BRUNCH", 1, 0, 50.00, "餐")], 0.05, 2.50, 5.50, "返程前市场家庭午餐 ($58.00)"),
            ]
            for dt, tm, st, raw_st, city, rtype, its, tr, tov, tp, nt in rt_entries:
                rcps.append(make_receipt(next_id(), dt, tm, st, raw_st, city, "road_trip", rtype, its, tax_rate=tr, tax_override=tov, tip=tp, notes=nt))

        if m == "2026-12":
            rt_entries = [
                ("2026-12-24", "07:50", "Alaska Airlines", "ALASKA AIRLINES SEA-PHX", "Seattle, WA", "travel_rental",
                 [item("加油租车出行", "阿拉斯加航空往返机票 SEA–PHX (3人)", "Alaska Airlines Round-Trip SEA-PHX x3", "ALASKA AIR SEA-PHX X3", 3, 0, 180.00, "张")], 0.0, 0.0, 0.0, "圣诞探亲往返机票 SEA–PHX（2大1小含税费 $540.00）", "Jordan · Visa ****3184"),
                ("2026-12-24", "14:30", "Scottsdale Family Inn", "SCOTTSDALE FAMILY INN PHX", "Scottsdale, AZ", "travel_rental",
                 [item("加油租车出行", "凤凰城探亲酒店住宿 (3晚)", "Scottsdale Family Inn 3 Nights", "HOTEL STAY 3 NIGHTS", 3, 0, 128.00, "night")], 0.12, 46.08, 0.0, "圣诞假期凤凰城酒店 3 晚（含税 $430.08）", "Taylor · Mastercard ****7749"),
                ("2026-12-25", "10:15", "Phoenix Zoo & Botanical", "DESERT BOTANICAL & ZOO PHX", "Phoenix, AZ", "entertainment",
                 [
                     item("玩乐票务", "沙漠植物园成人票 x2", "Desert Botanical Adult Tickets x2", "BOTANICAL ADULT X2", 2, 0, 29.95, "张"),
                     item("玩乐票务", "沙漠植物园幼儿票 (3岁)", "Desert Botanical Toddler Ticket", "BOTANICAL CHILD", 1, 0, 12.10, "张"),
                 ], 0.0, 0.0, 0.0, "圣诞凤凰城亲子植物园门票 ($72.00)", "Jordan · Visa ****3184"),
            ]
            for dt, tm, st, raw_st, city, rtype, its, tr, tov, tp, nt, pm in rt_entries:
                rcps.append(make_receipt(next_id(), dt, tm, st, raw_st, city, "road_trip", rtype, its, tax_rate=tr, tax_override=tov, tip=tp, payment_method=pm, notes=nt))

        # ------------------------------------------------------------------
        # 10. DATA HYGIENE SHOWCASE IN DEC (cancelled_pair + special_excluded + duplicate_merged)
        # ------------------------------------------------------------------
        if m == "2026-12":
            rcps.append(make_receipt(
                next_id(), "2026-12-06", "14:12", "REI (Seattle Flagship)", "REI SEATTLE FLAGSHIP #11", "Seattle, WA",
                "daily_household", "household",
                [item("日用家居个护", "尺码偏小冲锋衣 (买退抵消)", "Rain Shell Jacket (Bought & Returned)", "RAIN SHELL M", 1, 0, 88.00, "件")],
                tax_rate=WA_SALES_TAX, status="cancelled_pair", notes="同日买后 35 分钟退货（与下笔抵消）"
            ))
            rcps.append(make_receipt(
                next_id(), "2026-12-06", "14:48", "REI (Seattle Flagship)", "REI SEATTLE FLAGSHIP #11", "Seattle, WA",
                "daily_household", "household",
                [item("日用家居个护", "尺码偏小冲锋衣退货", "Rain Shell Jacket Return", "RETURN RAIN SHELL", 1, 0, -88.00, "件", line_total_override=-88.00)],
                tax_override=-9.02, status="cancelled_pair", notes="同日退货抵消，净影响 $0.00"
            ))
            rcps.append(make_receipt(
                next_id(), "2026-12-13", "11:05", "Target", "TARGET E-COMM REFUND", "Seattle, WA",
                "special_refund_or_zero", "household",
                [item("日用家居个护", "网购退货退款凭证 (合成示例)", "Online Order Refund Demo", "TARGET ECOMM REFUND", 1, 0, -119.99, "件", line_total_override=-119.99)],
                tax_override=-12.30, status="special_excluded", notes="独立网购退货退款凭证，已从日常均价中隔离"
            ))
            rcps.append(make_receipt(
                next_id(), "2026-12-12", "19:34", "Ballard Ramen", "BALLARD RAMEN CARD SLIP", "Seattle, WA",
                "duplicate", "dining",
                [], tax_override=0.0, tip=0.0, status="duplicate_merged", notes="刷卡签购联，小费已合并入明细联并自动去重"
            ))

        # ------------------------------------------------------------------
        # 11. EVERYDAY 2-CAR GAS FILL-UPS (daily_household, receipt_type="gas")
        #     Dedicated deterministic PRNG stream keeps existing grocery/dining receipts unchanged.
        #     Before (Jul-Sep): 4 fill-ups/mo at Shell (Ballard) & Chevron (Fremont) @ $4.69-$4.99/gal (~$210-$250/mo)
        #     After  (Oct-Dec): 4 fill-ups/mo at Costco Gas (Seattle) @ $3.89-$4.19/gal (~$165-$195/mo)
        # ------------------------------------------------------------------
        gas_rng = random.Random(SEED + 200 + m_idx)
        max_day = calendar.monthrange(year, mo)[1]
        if is_before:
            gas_count = 4
            gas_candidates = [d for d in range(2, max_day) if d not in trip_days]
            gas_days = sorted(gas_rng.sample(gas_candidates, gas_count))
            for _ in range(150):
                cand_days = sorted(gas_rng.sample(gas_candidates, gas_count))
                if all((cand_days[i] - cand_days[i - 1]) >= 5 for i in range(1, len(cand_days))):
                    gas_days = cand_days
                    break
            before_stations = [
                ("Shell (Ballard)", "SHELL SERVICE STATION BALLARD"),
                ("Chevron (Fremont)", "CHEVRON FREMONT #0412"),
            ]
            for g_i, day in enumerate(gas_days):
                st_std, st_raw = before_stations[(m_idx + g_i) % len(before_stations)]
                gal = r2(gas_rng.uniform(11.10, 12.60))
                ppg = r2(gas_rng.uniform(4.71, 4.98))
                tm = f"{gas_rng.randint(17, 20):02d}:{gas_rng.randint(5, 55):02d}"
                pm = "Jordan · Visa ****3184" if g_i % 2 == 0 else "Taylor · Mastercard ****7749"
                car_tag = "Car 1 SUV" if g_i % 2 == 0 else "Car 2 Commuter"
                rcps.append(make_receipt(
                    next_id(), f"{m}-{day:02d}", tm,
                    st_std, st_raw, "Seattle, WA",
                    "daily_household", "gas",
                    [item("加油租车出行", "常规无铅汽油 (87#)", "Regular Unleaded Gasoline (87)", "UNLEADED REG 87 GAS", gal, 0, ppg, "gal")],
                    tax_rate=0.0, tip=0.0, payment_method=pm,
                    notes=f"优化前双车日常加油 ({car_tag} · Shell/Chevron 单价偏高)"
                ))
        else:
            extra_candidates = [
                d for d in range(2, max_day)
                if d not in trip_days and all(abs(d - cd) >= 4 for cd in costco_days)
            ]
            extra_days = sorted(gas_rng.sample(extra_candidates, 2))
            for _ in range(100):
                cand_ex = sorted(gas_rng.sample(extra_candidates, 2))
                if (cand_ex[1] - cand_ex[0]) >= 7:
                    extra_days = cand_ex
                    break
            after_gas_days = sorted(list(costco_days) + extra_days)
            for g_i, day in enumerate(after_gas_days):
                gal = r2(gas_rng.uniform(10.80, 12.10))
                ppg = r2(gas_rng.uniform(3.91, 4.18))
                tm = f"{gas_rng.randint(10, 14):02d}:{gas_rng.randint(5, 55):02d}"
                pm = "Jordan · Visa ****3184" if g_i % 2 == 0 else "Taylor · Mastercard ****7749"
                car_tag = "Car 1 SUV (采购顺路)" if day in costco_days else "Car 2 Commuter"
                rcps.append(make_receipt(
                    next_id(), f"{m}-{day:02d}", tm,
                    "Costco Gas (Seattle)", "COSTCO GAS #0001 SEATTLE", "Seattle, WA",
                    "daily_household", "gas",
                    [item("加油租车出行", "Costco 会员常规汽油 (87#)", "Costco Regular Unleaded Gasoline (87)", "COSTCO UNLEADED 87", gal, 0, ppg, "gal")],
                    tax_rate=0.0, tip=0.0, payment_method=pm,
                    notes=f"优化后双车统一切至 Costco Gas ({car_tag} · 省 ~$0.75/gal)"
                ))

        # ------------------------------------------------------------------
        # 12. SEATTLE FAMILY ENTERTAINMENT / ACTIVITY TICKETS (daily_household, receipt_type="entertainment")
        # ------------------------------------------------------------------
        if m == "2026-07":
            rcps.append(make_receipt(
                next_id(), "2026-07-11", "10:15",
                "Woodland Park Zoo", "WOODLAND PARK ZOO SEATTLE", "Seattle, WA",
                "daily_household", "entertainment",
                [
                    item("玩乐票务", "林地公园动物园成人票 x2", "Woodland Park Zoo Adult Admission x2", "ZOO ADULT ADMISSION X2", 2, 0, 26.00, "张"),
                    item("玩乐票务", "林地公园动物园幼儿票 (3岁)", "Woodland Park Zoo Child Admission", "ZOO CHILD ADMISSION", 1, 0, 16.00, "张"),
                ],
                tax_override=0.0, tip=0.0, payment_method="Jordan · Visa ****3184",
                notes="周末西雅图林地公园动物园三口之家门票 ($68.00)"
            ))

        if m == "2026-09":
            rcps.append(make_receipt(
                next_id(), "2026-09-19", "13:20",
                "Museum of Flight", "THE MUSEUM OF FLIGHT SEATTLE", "Seattle, WA",
                "daily_household", "entertainment",
                [
                    item("玩乐票务", "西雅图飞行博物馆成人票 x2 (3岁幼儿免票)", "Museum of Flight Adult Admission x2", "MOF ADULT TICKET X2", 2, 0, 28.00, "张"),
                ],
                tax_override=0.0, tip=0.0, payment_method="Taylor · Mastercard ****7749",
                notes="周末西雅图飞行博物馆亲子门票 ($56.00)"
            ))

        # ------------------------------------------------------------------
        # 13. FULL 10-PILLAR LIFE SERVICES & VERBAL/CHAT ENTRIES (paper + VERBAL_ENTRY)
        # ------------------------------------------------------------------
        if m == "2026-08":
            rcps.append(make_receipt(
                next_id(), "2026-08-08", "14:20",
                "Ballard Barber & Salon", "BALLARD BARBER & SALON", "Seattle, WA",
                "daily_household", "service",
                [
                    item("理发美容", "成人精剪洗吹服务", "Adult Haircut & Wash", "HAIRCUT & WASH", 1, 0, 40.00, "次"),
                ],
                tax_override=0.0, tip=8.00, payment_method="Jordan · Visa ****3184",
                notes="个人护理与理发小票（含 $8.00 小费，合计 $48.00）"
            ))
            rcps.append(make_receipt(
                next_id(), "2026-08-27", "11:10",
                "Ballard Vet Clinic", "BALLARD ANIMAL HOSPITAL", "Seattle, WA",
                "daily_household", "service",
                [
                    item("宠物用品医疗", "宠物年度体检与常规疫苗", "Pet Annual Wellness Exam & Vaccines", "ANNUAL EXAM + VAX", 1, 0, 135.00, "次"),
                ],
                tax_override=0.0, tip=0.0, payment_method="Taylor · Mastercard ****7749",
                notes="宠物医院年度体检与疫苗凭证 ($135.00)"
            ))

        if m == "2026-09":
            rcps.append(make_receipt(
                "VERBAL_ENTRY_2026_09", "2026-09-26", "12:00",
                "Verbal Entry - Gift", "FRIEND WEDDING / BIRTHDAY GIFT (VERBAL)", "Seattle, WA",
                "daily_household", "gift",
                [
                    item("人情送礼", "好友婚礼/生日祝贺礼金 (口头记账)", "Friend Wedding / Birthday Gift (Verbal Entry)", "VERBAL GIFT ENTRY", 1, 0, 120.00, "笔"),
                ],
                tax_override=0.0, tip=0.0, payment_method="Jordan · Visa ****3184",
                notes="口头记一笔（无纸质小票）：好友婚礼/生日礼金 $120.00"
            ))

        if m == "2026-10":
            rcps.append(make_receipt(
                "VERBAL_ENTRY_2026_10", "2026-10-05", "16:30",
                "Bellevue Swim School", "BELLEVUE SWIM SCHOOL (VERBAL ENTRY)", "Bellevue, WA",
                "daily_household", "verbal_note",
                [
                    item("育儿与教育", "3岁幼儿亲子游泳月课 (4节 · 口头记账)", "Toddler Swim Class 4-Session Pack (Verbal)", "VERBAL SWIM CLASS", 1, 0, 125.00, "期"),
                ],
                tax_override=0.0, tip=0.0, payment_method="Taylor · Mastercard ****7749",
                notes="口头记一笔（无纸质小票）：孩子 10 月亲子游泳月课 $125.00"
            ))

        if m == "2026-11":
            rcps.append(make_receipt(
                next_id(), "2026-11-14", "09:45",
                "Seattle Auto Care", "SEATTLE AUTO CARE BALLARD", "Seattle, WA",
                "daily_household", "service",
                [
                    item("车辆保养停车", "全合成机油更换与四轮换位", "Full Synthetic Oil Change & Tire Rotation", "SYN OIL CHG + TIRE ROT", 1, 0, 83.90, "次"),
                ],
                tax_override=8.60, tip=0.0, payment_method="Jordan · Visa ****3184",
                notes="家用车辆常规换机油与轮胎换位保养 ($92.50)"
            ))
            rcps.append(make_receipt(
                next_id(), "2026-11-21", "15:05",
                "Nordstrom Rack", "NORDSTROM RACK DOWNTOWN SEA", "Seattle, WA",
                "daily_household", "household_retail",
                [
                    item("服饰鞋包", "冬季防泼水跑鞋与儿童保暖袜", "Water-Resistant Running Shoes & Toddler Socks", "RUNNING SHOES + SOCKS", 1, 0, 71.11, "组"),
                ],
                tax_override=7.29, tip=0.0, payment_method="Taylor · Mastercard ****7749",
                notes="换季服饰鞋包补货（含税 $78.40）"
            ))

        rcps.sort(key=lambda r: (r["date"], r["time"], r["image_file"]))
        by_month[m] = rcps

    return by_month


def build_base_costs(all_receipts: list[dict[str, Any]]) -> dict[str, Any]:
    # Compute regular variable living monthly average from the After-optimization phase (Oct-Dec)
    # so the 3-Step Cost Ladder reflects Jordan & Taylor's current optimized run-rate!
    after_months = {"2026-10", "2026-11", "2026-12"}
    active_daily_all = [r for r in all_receipts if r["status"] in ("active", "cancelled_pair") and r["scope"] != "road_trip"]
    active_daily_after = [r for r in active_daily_all if r["date"][:7] in after_months]
    n_after = max(1, len(after_months))

    def durable_amt(r: dict[str, Any]) -> float:
        if r["status"] != "active":
            return 0.0
        durs = [it for it in r["items"] if it["line_total"] >= 95 and it["category"] == "日用家居个护"]
        if not durs:
            return 0.0
        if len(r["items"]) == 1:
            return r["total"]
        taxable = sum(it["line_total"] for it in r["items"] if it["category"] == "日用家居个护" and it["line_total"] > 0)
        base = taxable if (r["tax"] > 0 and taxable > 0 and r["tax"] / taxable <= 0.15) else r["subtotal"]
        return r2(sum(it["line_total"] + (r["tax"] * it["line_total"] / base if base > 0 else 0.0) for it in durs))

    g_reg = sum(r["total"] - durable_amt(r) for r in active_daily_after if r["scope"] == "daily_grocery") / n_after
    h_reg = sum(r["total"] - durable_amt(r) for r in active_daily_after if r["scope"] == "daily_household") / n_after
    d_reg = sum(r["total"] - durable_amt(r) for r in active_daily_after if r["scope"] == "daily_dining") / n_after
    tot_var = r2(round(g_reg) + round(h_reg) + round(d_reg))

    durables_sum = r2(sum(durable_amt(r) for r in active_daily_all))
    rt_sum = r2(sum(r["total"] for r in all_receipts if r["status"] == "active" and r["scope"] == "road_trip"))

    items = [
        {
            "id": "rent_2b2b",
            "name": "2B2B Family Apartment Rent",
            "name_zh": "2B2B 家庭公寓月租",
            "name_en": "2B2B Seattle / Eastside Family Rent",
            "category": "housing",
            "category_zh": "住房租金",
            "vendor": "Eastside / Ballard Family Commons",
            "monthly_amount": 2850.0,
            "billing_cadence": "monthly",
            "horizon": "monthly",
            "billed_amount": 2850.0,
            "payer": "Jordan",
            "effective_from": "2026-07",
            "effective_to": None,
            "renewal_or_review_date": "monthly",
            "removable_for_whatif": False,
            "notes": "三口之家 + 宠物友好 2B2B 公寓整租（含车位与宠物管理费）",
        },
        {
            "id": "preschool_daycare",
            "name": "3-Year-Old Preschool / Daycare",
            "name_zh": "3岁幼儿托幼 / 学前班学费",
            "name_en": "3-Year-Old Preschool & Daycare",
            "category": "childcare",
            "category_zh": "托幼早教",
            "vendor": "Bright Horizons / Local Montessori",
            "monthly_amount": 1550.0,
            "billing_cadence": "monthly",
            "horizon": "monthly",
            "billed_amount": 1550.0,
            "payer": "Taylor",
            "effective_from": "2026-07",
            "effective_to": None,
            "renewal_or_review_date": "2027-08-31",
            "removable_for_whatif": False,
            "notes": "西雅图/东区全日制 3 岁幼儿托幼月费（家庭最大刚性教育支出）",
        },
        {
            "id": "family_health_insurance",
            "name": "Family Health / Dental / Vision Insurance",
            "name_zh": "全家医疗 / 牙科 / 眼科保险",
            "name_en": "Family Health, Dental & Vision (2 Adults + 1 Kid)",
            "category": "insurance",
            "category_zh": "家庭医疗保险",
            "vendor": "Premera Blue Cross / Delta Dental",
            "monthly_amount": 340.0,
            "billing_cadence": "monthly",
            "horizon": "monthly",
            "billed_amount": 340.0,
            "payer": "Taylor",
            "effective_from": "2026-07",
            "effective_to": None,
            "renewal_or_review_date": "annual",
            "removable_for_whatif": False,
            "notes": "三大一小家庭团体医保雇主补贴后个人自付部分（含牙科眼科）",
        },
        {
            "id": "car1_suv_loan",
            "name": "Car 1 Loan (Family Hybrid SUV)",
            "name_zh": "主力家用混动 SUV 车贷",
            "name_en": "Car 1 Family Hybrid SUV Loan",
            "category": "auto",
            "category_zh": "车辆出行",
            "vendor": "BECU Auto Finance",
            "monthly_amount": 460.0,
            "billing_cadence": "monthly",
            "horizon": "monthly",
            "billed_amount": 460.0,
            "payer": "Jordan",
            "effective_from": "2026-07",
            "effective_to": None,
            "renewal_or_review_date": "monthly",
            "removable_for_whatif": False,
            "notes": "主车家用混动 SUV（接送娃、Costco 采买与周末近郊出游主力）",
        },
        {
            "id": "car2_commuter_loan",
            "name": "Car 2 Loan (Compact Commuter)",
            "name_zh": "通勤紧凑轿车车贷",
            "name_en": "Car 2 Compact Commuter Loan",
            "category": "auto",
            "category_zh": "车辆出行",
            "vendor": "WSECU Auto Loan",
            "monthly_amount": 265.0,
            "billing_cadence": "monthly",
            "horizon": "monthly",
            "billed_amount": 265.0,
            "payer": "Taylor",
            "effective_from": "2026-07",
            "effective_to": None,
            "renewal_or_review_date": "monthly",
            "removable_for_whatif": False,
            "notes": "副车高燃效通勤代步车，错峰接送托幼与上下班",
        },
        {
            "id": "utilities_scl",
            "name": "Utilities (Seattle City Light / Water / Trash)",
            "name_zh": "水电能源与垃圾处理",
            "name_en": "Seattle City Light, Water & Trash",
            "category": "utilities",
            "category_zh": "水电能源",
            "vendor": "Seattle City Light / SPU",
            "monthly_amount": 145.0,
            "billing_cadence": "monthly",
            "horizon": "monthly",
            "billed_amount": 145.0,
            "payer": "Taylor",
            "effective_from": "2026-07",
            "effective_to": None,
            "monthly_actuals_override": {
                "2026-07": 124.0,
                "2026-08": 129.0,
                "2026-09": 136.0,
                "2026-10": 144.0,
                "2026-11": 156.0,
                "2026-12": 145.0,
            },
            "renewal_or_review_date": "monthly",
            "removable_for_whatif": False,
            "is_estimate": True,
            "notes": "夏季偏低 ($124–$129)，秋冬供暖与烘干机使用增加 ($144–$156)，月均 ~$145",
        },
        {
            "id": "fiber_internet",
            "name": "Fiber Internet 1Gbps",
            "name_zh": "千兆光纤宽带",
            "name_en": "1Gbps Fiber Internet",
            "category": "telecom",
            "category_zh": "宽带通讯",
            "vendor": "Ziply / CenturyLink Fiber",
            "monthly_amount": 75.0,
            "billing_cadence": "monthly",
            "horizon": "monthly",
            "billed_amount": 75.0,
            "payer": "Jordan",
            "effective_from": "2026-07",
            "effective_to": None,
            "renewal_or_review_date": "monthly",
            "removable_for_whatif": False,
            "notes": "对称千兆光纤，无流量上限，双人混合办公刚需",
        },
        {
            "id": "gym_streaming_bundle",
            "name": "Gym & Family Streaming",
            "name_zh": "家庭健身房与流媒体",
            "name_en": "Gym Membership & Family Streaming",
            "category": "fitness",
            "category_zh": "健身运动",
            "vendor": "Seattle Bouldering / Disney+ / Netflix",
            "monthly_amount": 98.0,
            "billing_cadence": "monthly",
            "horizon": "monthly",
            "billed_amount": 98.0,
            "payer": "Taylor",
            "effective_from": "2026-07",
            "effective_to": None,
            "renewal_or_review_date": "2027-02-01",
            "removable_for_whatif": True,
            "notes": "室内健身会籍 + 保留核心家庭/儿童动画流媒体；可勾选 What-If 模拟",
        },
        {
            "id": "cloud_music_dev",
            "name": "Cloud, Music & Dev Subscriptions",
            "name_zh": "云存储 / 家庭音乐 / 开发工具包",
            "name_en": "iCloud+ 2TB / Spotify Family / Dev Tools",
            "category": "subscription",
            "category_zh": "数字与内容订阅",
            "vendor": "Apple / Spotify / GitHub",
            "monthly_amount": 48.0,
            "billing_cadence": "monthly",
            "horizon": "monthly",
            "billed_amount": 48.0,
            "payer": "Jordan",
            "effective_from": "2026-07",
            "effective_to": None,
            "renewal_or_review_date": "2027-01-20",
            "removable_for_whatif": True,
            "notes": "宝宝照片视频 2TB 云备份 + 家庭音乐 + 开发工具包，可勾选 What-If 模拟",
        },
        # --- 2 Forgotten/Overlapping Subscriptions Canceled after Sep 2026 Review (Before vs After!) ---
        {
            "id": "forgotten_boutique_app",
            "name": "Forgotten Boutique Fitness App (Canceled)",
            "name_zh": "被遗忘的精品健身 App（9月底已退订）",
            "name_en": "Forgotten Boutique Fitness App (Canceled)",
            "category": "subscription",
            "category_zh": "数字与内容订阅",
            "vendor": "ZenFlow Studio App",
            "monthly_amount": 49.0,
            "billing_cadence": "monthly",
            "horizon": "monthly",
            "billed_amount": 49.0,
            "payer": "Jordan",
            "effective_from": "2026-07",
            "effective_to": "2026-09",
            "renewal_or_review_date": "2026-09-30",
            "removable_for_whatif": True,
            "notes": "Before 阶段隐形漏水：年初试用忘取消连续自动扣款，9 月首次对账发现后立刻退订（年省 $588）",
        },
        {
            "id": "overlapping_cloud_stream",
            "name": "Overlapping Cloud & Streaming Bundle (Canceled)",
            "name_zh": "重复云盘与冷门流媒体包（9月底已退订）",
            "name_en": "Overlapping Cloud & Streaming Bundle (Canceled)",
            "category": "subscription",
            "category_zh": "数字与内容订阅",
            "vendor": "CloudVault / StreamExtra",
            "monthly_amount": 36.0,
            "billing_cadence": "monthly",
            "horizon": "monthly",
            "billed_amount": 36.0,
            "payer": "Taylor",
            "effective_from": "2026-07",
            "effective_to": "2026-09",
            "renewal_or_review_date": "2026-09-30",
            "removable_for_whatif": True,
            "notes": "Before 阶段隐形漏水：与现有云盘及家庭主账号重复扣费，9 月账单体检后取消（年省 $432）",
        },
        # --- Mid/Long-Term Prepaid ---
        {
            "id": "auto_insurance_2car",
            "name": "2-Car Multi-Vehicle Auto Insurance (6-Month Prepaid)",
            "name_zh": "双车汽车全险（半年付摊销）",
            "name_en": "2-Car Multi-Vehicle Insurance 6-Month Prepaid",
            "category": "auto",
            "category_zh": "车辆出行",
            "vendor": "PEMCO / Progressive Multi-Car",
            "monthly_amount": 210.0,
            "billing_cadence": "semi_annual",
            "horizon": "mid_long_term",
            "billed_amount": 1260.0,
            "payer": "Taylor",
            "effective_from": "2026-07",
            "effective_to": None,
            "renewal_or_review_date": "semi_annual",
            "removable_for_whatif": False,
            "notes": "双车合并投保每 6 个月一次预付 $1,260（折合 $210/月），归入第 2 阶梯中长期摊销",
        },
        {
            "id": "wa_car_tabs",
            "name": "WA 2-Car Annual Tabs / Registration",
            "name_zh": "华州双车年审牌照费（年付摊销）",
            "name_en": "WA 2-Car Annual Tabs & Registration",
            "category": "auto",
            "category_zh": "车辆出行",
            "vendor": "WA Dept. of Licensing (RTA)",
            "monthly_amount": 35.0,
            "billing_cadence": "annual",
            "horizon": "mid_long_term",
            "billed_amount": 420.0,
            "payer": "Jordan",
            "effective_from": "2026-07",
            "effective_to": None,
            "renewal_or_review_date": "annual",
            "removable_for_whatif": False,
            "notes": "西雅图 RTA 含混动附加费双车合计 $420/年（折合 $35/月），避免续牌月现金流突刺",
        },
        {
            "id": "annual_mobile",
            "name": "2-Line Annual Mobile Plan",
            "name_zh": "双线年付手机套餐（摊销）",
            "name_en": "Annual Prepaid Mobile 2 Lines",
            "category": "telecom",
            "category_zh": "宽带通讯",
            "vendor": "US Mobile Annual",
            "monthly_amount": 35.0,
            "billing_cadence": "annual",
            "horizon": "mid_long_term",
            "billed_amount": 420.0,
            "payer": "Taylor",
            "effective_from": "2026-07",
            "effective_to": None,
            "renewal_or_review_date": "annual",
            "removable_for_whatif": False,
            "notes": "双线合计 $420/年（$17.50/线/月），极致通讯性价比",
        },
        {
            "id": "pet_supplies_tbd",
            "name": "Pet Supplies Recurring (TBD)",
            "name_zh": "宠物月度耗材（待稳定定额）",
            "name_en": "Monthly Pet Supplies (TBD)",
            "category": "pet",
            "category_zh": "宠物耗材",
            "vendor": "Mud Bay",
            "monthly_amount": None,
            "billing_cadence": "variable_tbd",
            "horizon": "variable_tbd",
            "billed_amount": None,
            "payer": "Taylor",
            "effective_from": "2026-07",
            "effective_to": None,
            "renewal_or_review_date": "TBD",
            "removable_for_whatif": False,
            "notes": "当前已通过 Mud Bay 日常家居小票实录（约 $30–$55/月），暂不重复计入固定底盘。",
        },
    ]

    # As of 2026-12 (after canceling $49 + $36 = $85/mo overlapping subscriptions):
    # Monthly cash outflow:
    #   Jordan = 2850 + 460 + 75 + 48 = 3433.00
    #   Taylor = 1550 + 340 + 265 + 145 + 98 = 2398.00
    #   Total Monthly Outflow = 5831.00 ($69,972/yr)
    # Mid/long-term amortized:
    #   Jordan = 35.00 (WA 2-Car Tabs $420/yr)
    #   Taylor = 210.00 + 35.00 = 245.00 (2-Car Insurance $1,260/6mo + Mobile $420/yr)
    #   Total Mid/Long-Term = 280.00 ($3,360/yr)
    # True Amortized Base Total = 6111.00 ($73,332/yr) -> Jordan 56.8% / Taylor 43.2%
    return {
        "updated_at": "2026-12-31",
        "currency": "USD",
        "items": items,
        "variable_living_monthly_estimate": {
            "grocery_monthly_usd": round(g_reg),
            "household_pet_monthly_usd": round(h_reg),
            "dining_monthly_usd": round(d_reg),
            "total_variable_regular_monthly_usd": tot_var,
            "excluded_one_off_durables_usd": durables_sum,
            "excluded_road_trip_usd": rt_sum,
        },
        "treat_fund": {
            "title": "西雅图手冲咖啡与周末亲子烘焙基金 · Guilt-Free Treat Fund ✨",
            "weekly_usd": 18.00,
            "monthly_usd": 78.00,
            "annual_usd": 936.00,
            "receipt_sample_note": "基于 10–12 月优化后小票实测：Costco 手冲豆 + 宝宝果泥/周末烘焙 + 气泡水，周均约 $18",
            "consensus_note": "保留每周 ~$18 的高幸福感亲子风味探索基金（占家庭年预算 <1.2%），把省钱精力集中在退订冗余订阅、超市选店与 Costco 加油大杠杆上。",
        },
        "summary": {
            "as_of_month": "2026-12",
            "monthly_cash_outflow": {"monthly_usd": 5831.0, "annual_usd": 69972.0},
            "total_base_amortized": {"monthly_usd": 6111.0, "annual_usd": 73332.0},
        },
    }


def main() -> None:
    DEMO_DIR.mkdir(parents=True, exist_ok=True)
    RECEIPTS_DIR.mkdir(parents=True, exist_ok=True)

    for p in RECEIPTS_DIR.glob("*.json"):
        p.unlink()

    receipts_by_month = generate_all_receipts()
    all_receipts: list[dict[str, Any]] = []
    for m, rows in sorted(receipts_by_month.items()):
        write_json(RECEIPTS_DIR / f"{m}.json", {"month": m, "receipts": rows})
        all_receipts.extend(rows)

    write_json(DEMO_DIR / "household_config.json", build_household_config())
    write_json(DEMO_DIR / "assets_liabilities.json", build_assets_liabilities())
    write_json(DEMO_DIR / "whitelist_prices.json", build_whitelist_prices())
    write_json(DEMO_DIR / "base_costs.json", build_base_costs(all_receipts))

    item_count = sum(len(r["items"]) for r in all_receipts)
    print(f"Generated 6-month Seattle synthetic demo dataset (Seed {SEED}) in {DEMO_DIR}:")
    print(f"  Months     : {len(receipts_by_month)} ({min(receipts_by_month)} to {max(receipts_by_month)})")
    print(f"  Receipts   : {len(all_receipts)}")
    print(f"  Line Items : {item_count}")


if __name__ == "__main__":
    main()
