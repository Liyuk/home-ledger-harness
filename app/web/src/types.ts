// Domain types matching schemas/*.schema.json & shared UI interfaces

type ReceiptStatus =
  | 'active'
  | 'cancelled_pair'
  | 'duplicate_merged'
  | 'special_excluded';

type ReceiptScope =
  | 'daily_grocery'
  | 'daily_household'
  | 'daily_dining'
  | 'road_trip'
  | 'special_refund_or_zero'
  | 'duplicate';

type ReceiptType =
  | 'grocery'
  | 'household'
  | 'household_retail'
  | 'dining'
  | 'pet'
  | 'pharmacy'
  | 'travel_rental'
  | 'gas'
  | 'entertainment'
  | 'service'
  | 'gift'
  | 'verbal_note'
  | 'other';

type ItemCategory =
  | '肉禽'
  | '海鲜'
  | '蔬菜'
  | '水果'
  | '蛋奶豆制品'
  | '主食粮油调味'
  | '熟食速食冷冻'
  | '零食饮料烘焙'
  | '日用家居个护'
  | '服饰鞋包'
  | '理发美容'
  | '餐饮外卖'
  | '加油租车出行'
  | '车辆保养停车'
  | '育儿与教育'
  | '医疗与药房'
  | '玩乐票务'
  | '宠物用品医疗'
  | '人情送礼'
  | '税费押金袋子'
  | '其他';

interface ReceiptItem {
  category: ItemCategory;
  product_name_zh: string;
  product_name_en: string;
  raw_name: string;
  quantity: number;
  weight_lb: number;
  unit_price: number;
  unit_type: string;
  line_total: number;
  discount: number;
}

interface Receipt {
  image_file: string;
  status: ReceiptStatus;
  scope: ReceiptScope;
  receipt_type: ReceiptType;
  date: string;
  time: string;
  store_std: string;
  store_name: string;
  store_address_or_city: string;
  subtotal: number;
  tax: number;
  tip: number;
  total: number;
  total_savings: number;
  payment_method: string;
  notes: string;
  items: ReceiptItem[];
}

type BillingCadence = 'monthly' | 'semi_annual' | 'annual' | 'variable_tbd';
type BaseCostHorizon = 'monthly' | 'mid_long_term' | 'variable_tbd';

interface BaseCostItem {
  id: string;
  name: string;
  name_zh?: string;
  name_en?: string;
  category: string;
  category_zh?: string;
  vendor?: string;
  monthly_amount: number | null;
  billing_cadence: BillingCadence;
  horizon: BaseCostHorizon | 'mid_term' | 'long_term';
  billed_amount: number | null;
  payer: string;
  effective_from: string;
  effective_to: string | null;
  monthly_actuals_override?: Record<string, number>;
  renewal_or_review_date: string;
  removable_for_whatif: boolean;
  is_estimate?: boolean;
  notes: string;
}

interface VariableLivingEstimate {
  grocery_monthly_usd: number;
  household_pet_monthly_usd: number;
  dining_monthly_usd?: number;
  total_variable_regular_monthly_usd: number;
  excluded_one_off_durables_usd?: number;
  excluded_road_trip_usd?: number;
}

interface TreatFund {
  title?: string;
  weekly_usd?: number;
  monthly_usd?: number;
  annual_usd?: number;
  receipt_sample_note?: string;
  consensus_note?: string;
}

interface BaseCostSummaryBlock {
  as_of_month: string;
  monthly_cash_outflow: {
    monthly_usd: number;
    annual_usd?: number;
  };
  total_base_amortized: {
    monthly_usd: number;
    annual_usd?: number;
  };
}

interface BaseCostsData {
  updated_at: string;
  currency: string;
  items: BaseCostItem[];
  variable_living_monthly_estimate: VariableLivingEstimate;
  treat_fund?: TreatFund;
  drink_fund?: TreatFund;
  summary: BaseCostSummaryBlock;
}

interface BaseCostSummary {
  coreMonthly: number;
  coreAnnual: number;
  aiMonthly: number;
  aiAnnual: number;
  monthlyCashOutflow: number;
  monthlyCashOutflowAnnual: number;
  monthlyCashOutflowByPayer: Record<string, number>;
  midLongTermAmortized: number;
  midLongTermAnnual: number;
  midLongTermByPayer: Record<string, number>;
  totalBaseAmortized: number;
  totalBaseAmortizedAnnual: number;
  totalMonthly: number;
  totalAnnual: number;
  byPayer: Record<string, number>;
  byPayerAnnual: Record<string, number>;
}

interface HouseholdPrinciples {
  food_waste_rate?: string;
  chase_weekly_deals?: boolean;
  buying_strategy?: string;
}

interface CrossStoreComparison {
  cat: string;
  item: string;
  best: string;
  alt: string;
  note: string;
}

interface HouseholdActualPrice {
  store?: string;
  price?: number | null;
  date?: string;
  note?: string;
}

interface MarketPrice {
  store: string;
  price_low: number;
  price_high: number;
  note?: string;
}

interface WhitelistSku {
  id: string;
  category: string;
  name_zh: string;
  name_en: string;
  unit: string;
  household_actual?: HouseholdActualPrice | null;
  market_prices: MarketPrice[];
  best_buy_store: string;
  saving_tip: string;
}

interface WhitelistSnapshot {
  month: string;
  skus: WhitelistSku[];
}

interface WhitelistPricesData {
  active_month: string;
  active_snapshot_month?: string | null;
  region?: string;
  household_principles: HouseholdPrinciples;
  cross_store_comparisons?: CrossStoreComparison[];
  snapshots: WhitelistSnapshot[];
  skus: WhitelistSku[];
}

interface PayerConfig {
  id: string;
  label: string;
  icon?: string;
  badge_class?: string;
  role_note?: string;
}

interface StoreNormalizationAlias {
  canonical: string;
  match?: string;
  all_tokens?: string[];
  any_tokens?: string[];
}

interface StoreMembership {
  store: string;
  status: string;
  fee_badge: string;
  fee_badge_cls: string;
  tip: string;
}

interface HouseholdConfig {
  household_name?: string;
  site_title?: string;
  region?: string;
  household_location?: string;
  currency: string;
  is_demo?: boolean;
  durable_big_item_threshold_usd: number;
  payers: Array<PayerConfig | string>;
  data_sources: {
    import_credit_card_statements: false;
    primary_inputs?: string[];
  };
  household_principles?: HouseholdPrinciples;
  category_taxonomy: {
    base_cost_categories: Record<string, string>;
  };
  store_normalization_aliases: StoreNormalizationAlias[];
  store_memberships?: StoreMembership[];
  evening_clearance_store_keyword?: string;
}

interface AssetLiabilityItem {
  id: string;
  title?: string;
  name: string;
  owner?: string;
  currency_code?: string;
  currency?: string;
  currency_symbol?: string;
  include_in_local_cashflow?: boolean;
  include_in_usd_cashflow?: boolean;
  monthly_income_label?: string;
  monthly_income?: number;
  monthly_rent_income?: number;
  monthly_expense_label?: string;
  monthly_expense?: number;
  monthly_interest_expense?: number;
  monthly_principal_payment?: number;
  net_monthly_cashflow: number;
  loan_mechanism_note?: string;
  loan_renewal_cycle_years?: number;
  key_milestone_note?: string;
  key_milestone_year?: number;
  strategy?: string;
}

interface AssetsLiabilitiesData {
  updated_at: string | null;
  items: AssetLiabilityItem[];
}

interface ScopeLabel {
  text: string;
  cls: string;
}

interface KpiCardSpec {
  accent?: string;
  label: string;
  valueHtml: string;
  subHtml: string;
}

interface MonthOption {
  value: string;
  label: string;
}

interface DurableItemEntry {
  item: ReceiptItem;
  amount: number;
}

interface DurableBreakdownItem {
  name: string;
  amount: number;
  date: string;
  store: string;
}

interface MonthReconciliationRow {
  month: string;
  regGrocery: number;
  regHouse: number;
  regDining: number;
  regDaily: number;
  durables: number;
  roadTrip: number;
  rawRoadTrip: number;
  hiddenRoadTrip: number;
  receiptTotal: number;
  fixedMonthly: number;
  cashflowTotal: number;
  midLongAmortized: number;
  fullTotal: number;
  receiptCount: number;
}

type NumericReconciliationKey = Exclude<keyof MonthReconciliationRow, 'month'>;

type ThemeLayoutMode = 'classic' | 'bento' | 'editorial';

interface ThemeChartColors {
  primary: string;
  secondary: string;
  positive: string;
  warning: string;
  danger: string;
  purple: string;
  palette: string[];
  text: string;
  mutedText: string;
  grid: string;
  border: string;
}

interface ThemeDefinition {
  id: string;
  label: string;
  group: string;
  isDark: boolean;
  defaultLayout: ThemeLayoutMode;
  chartColors: ThemeChartColors;
}

type ShareCardType = 'overview' | 'grocery' | 'trip' | 'fixed' | 'dining';
type ShareAspectRatio = '3:4' | '16:9';

interface ShareCenterState {
  cardType: ShareCardType;
  month: string;
  ratio: ShareAspectRatio;
  skinId: string;
  maskPrivacy: boolean;
  percentOnly: boolean;
}

// Globals injected by app/scripts/build_site.py & Chart.js CDN
declare const RAW_RECEIPTS: Receipt[];
declare const PRICE_DB: WhitelistPricesData;
declare const BASE_COSTS: BaseCostsData;
declare const HOUSEHOLD_CONFIG: HouseholdConfig;
declare const ASSETS_LIABILITIES: AssetsLiabilitiesData;
declare const IS_DEMO_MODE: boolean;
declare const Chart: any;
