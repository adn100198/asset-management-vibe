// ─── Risk Metrics — Chỉ số rủi ro danh mục ───────────────────────────────────

export interface RiskMetrics {
  fundId: string;
  calculationDate: string;
  /** Value at Risk 95% (VND hoặc %) */
  var95: number;
  /** Value at Risk 99% (VND hoặc %) */
  var99: number;
  /** Tracking Error so với benchmark (%) */
  trackingError: number;
  /** Tỷ số Sharpe */
  sharpeRatio: number;
  /** Hệ số thanh khoản danh mục (%) */
  liquidityRatio: number;
  /** Rủi ro tập trung: tỷ trọng tài sản/tổ chức phát hành lớn nhất (%) */
  concentrationRisk: number;
}

// ─── Compliance Rule — Quy tắc tuân thủ ──────────────────────────────────────

/** TT98: Thông tư 98/2020 | TT136: Thông tư 136/2023 | INTERNAL: nội bộ PVI AM | GHRR: Quy định quỹ mở */
export type ComplianceRuleCategory =
  | 'TT98'
  | 'TT136'
  | 'INTERNAL'
  | 'GHRR';

export type LimitType =
  | 'MAX_PERCENT'
  | 'MIN_PERCENT'
  | 'MAX_VALUE';

export interface ComplianceRule {
  ruleCode: string;
  ruleName: string;
  category: ComplianceRuleCategory;
  limitType: LimitType;
  /** Ngưỡng giới hạn (% hoặc VND tuyệt đối) */
  limitValue: number;
  /** Phạm vi tài sản áp dụng: assetClass | fundType | ticker | '*' */
  assetScope: string;
  description: string;
  isActive: boolean;
}

// ─── Compliance Alert — Cảnh báo vi phạm ──────────────────────────────────────

export type AlertSeverity = 'BLOCK' | 'WARNING' | 'INFO';
export type AlertStatus   = 'ACTIVE' | 'ACKNOWLEDGED' | 'RESOLVED';

export interface ComplianceAlert {
  id: string;
  ruleCode: string;
  fundId: string;
  severity: AlertSeverity;
  /** Giá trị hiện tại của chỉ tiêu bị vi phạm */
  currentValue: number;
  /** Giá trị giới hạn theo quy tắc */
  limitValue: number;
  triggeredAt: string;
  status: AlertStatus;
}
