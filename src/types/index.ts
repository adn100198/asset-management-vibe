// ─── Asset & Position ────────────────────────────────────────────────────────

export type AssetClass =
  | 'equity'
  | 'fixed_income'
  | 'alternative'
  | 'cash'
  | 'derivative';

export interface Position {
  id: string;
  symbol: string;
  name: string;
  assetClass: AssetClass;
  quantity: number;
  avgCost: number;
  currentPrice: number;
  marketValue: number;
  unrealizedPnL: number;
  unrealizedPnLPct: number;
  weight: number;
  currency: string;
  sector: string;
  dayChange: number;
  dayChangePct: number;
  lastUpdated: string;
}

// ─── Portfolio ────────────────────────────────────────────────────────────────

export type PortfolioStatus = 'active' | 'inactive' | 'liquidating';

export interface Portfolio {
  id: string;
  code: string;
  name: string;
  manager: string;
  strategy: string;
  currency: string;
  inceptionDate: string;
  aum: number;
  nav: number;
  navPerShare: number;
  benchmark: string;
  returnYTD: number;
  return1Y: number;
  return3Y: number;
  returnInception: number;
  sharpeRatio: number;
  volatility: number;
  maxDrawdown: number;
  beta: number;
  status: PortfolioStatus;
  positions: Position[];
}

// ─── Orders ──────────────────────────────────────────────────────────────────

export type OrderSide   = 'buy' | 'sell';
export type OrderType   = 'market' | 'limit' | 'stop' | 'stop_limit';
export type OrderStatus = 'pending' | 'open' | 'partial' | 'filled' | 'cancelled' | 'rejected';

export interface Order {
  id: string;
  portfolioId: string;
  portfolioName: string;
  symbol: string;
  side: OrderSide;
  type: OrderType;
  quantity: number;
  filledQuantity: number;
  limitPrice?: number;
  stopPrice?: number;
  avgFillPrice?: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  trader: string;
  broker: string;
  commission?: number;
}

// ─── Risk & Compliance ───────────────────────────────────────────────────────

export type ComplianceStatus = 'pass' | 'warn' | 'fail';
export type ViolationSeverity = 'low' | 'medium' | 'high';

export interface ComplianceViolation {
  id: string;
  rule: string;
  severity: ViolationSeverity;
  description: string;
  portfolioId: string;
  portfolioName: string;
  detectedAt: string;
  resolvedAt?: string;
}

export interface RiskMetric {
  id: string;
  portfolioId: string;
  portfolioName: string;
  var95: number;
  var99: number;
  expectedShortfall: number;
  beta: number;
  alpha: number;
  sharpeRatio: number;
  sortinoRatio: number;
  infoRatio: number;
  maxDrawdown: number;
  concentration: number;
  liquidityScore: number;
  complianceStatus: ComplianceStatus;
  violations: ComplianceViolation[];
  asOf: string;
}

// ─── Fund Accounting ─────────────────────────────────────────────────────────

export interface NavRecord {
  id: string;
  portfolioId: string;
  portfolioName: string;
  date: string;
  nav: number;
  navPerShare: number;
  sharesOutstanding: number;
  aum: number;
  dailyReturn: number;
  mtdReturn: number;
  ytdReturn: number;
  totalExpenseRatio: number;
  managementFee: number;
  performanceFee: number;
}

// ─── Investors ───────────────────────────────────────────────────────────────

export type InvestorType = 'individual' | 'institutional' | 'fund_of_funds';
export type KycStatus    = 'approved' | 'pending' | 'expired';
export type InvestorTier = 'retail' | 'professional' | 'eligible_counterparty';

export interface Investor {
  id: string;
  name: string;
  type: InvestorType;
  country: string;
  totalAum: number;
  allocation: Record<string, number>;
  onboardedAt: string;
  status: 'active' | 'pending' | 'suspended';
  kyc: KycStatus;
  tier: InvestorTier;
  relationship: string;
  lastActivity: string;
}

// ─── Dashboard ───────────────────────────────────────────────────────────────

export interface DashboardStats {
  totalAum: number;
  aumChange1d: number;
  aumChangePct1d: number;
  todaysPnL: number;
  todaysPnLPct: number;
  ytdReturn: number;
  benchmarkYtd: number;
  activePortfolios: number;
  totalInvestors: number;
  pendingOrders: number;
  totalPositions: number;
  complianceAlerts: number;
}

export interface ChartDataPoint {
  date: string;
  value: number;
  benchmark?: number;
}

export interface AllocationSlice {
  name: string;
  value: number;
  amount: number;
}

// ─── Shared ───────────────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiError {
  message: string;
  code: string;
  statusCode: number;
  details?: Record<string, unknown>;
}
