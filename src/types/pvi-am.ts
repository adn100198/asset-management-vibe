// ─── PVI AM — Central type barrel ────────────────────────────────────────────
// Import PVI AM types via: import { Fund, Order, NAVCalculation, ... } from '@/types/pvi-am'
// The legacy Alpha Asset Portal types remain in ./index.ts for backward compatibility.

export type {
  // Primitives & shared
  PaginatedResponse,
  ApiResponse,
  AuditableEntity,
  ApprovalStatus,
  FundType,
  AssetClass,
  Currency,
} from './common';

export type {
  // Portfolio & holdings
  FundStatus,
  Fund,
  CouponFrequency,
  BondMarket,
  Bond,
  BondHolding,
  DepositType,
  CCTG,
  Exchange,
  Stock,
} from './portfolio';

export type {
  // Investment plan & approval workflow
  ViolationSeverity,
  ProposedAction,
  ApprovalAction,
  InvestmentPlan,
  ApprovalStep,
  ComplianceViolation,
  ComplianceCheckResult,
  Attachment,
} from './investment-plan';

export type {
  // Orders & BRAVO integration
  OrderType,
  OrderStatus,
  BravoSyncStatus,
  Order,
} from './order';

export type {
  // Risk & compliance monitoring
  RiskMetrics,
  LimitType,
  ComplianceRuleCategory,
  ComplianceRule,
  AlertSeverity,
  AlertStatus,
  ComplianceAlert,
} from './risk';

export type {
  // NAV calculation
  NAVMethod,
  NAVStatus,
  NAVCalculation,
} from './nav';

export type {
  // Reports
  InventoryReport,
  PLByAssetClass,
  PLReport,
  PerformanceAttribution,
  PerformanceReport,
} from './reports';
