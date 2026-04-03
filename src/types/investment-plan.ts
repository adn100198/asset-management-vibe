import type { AuditableEntity, AssetClass, ApprovalStatus } from './common';

// ─── Compliance check ─────────────────────────────────────────────────────────

export type ViolationSeverity = 'BLOCK' | 'WARNING';

export interface ComplianceViolation {
  ruleCode: string;
  ruleName: string;
  /** Giá trị hiện tại của chỉ tiêu vi phạm */
  currentValue: number;
  /** Ngưỡng giới hạn quy định */
  limitValue: number;
  severity: ViolationSeverity;
  description: string;
}

export interface ComplianceCheckResult {
  passed: boolean;
  checkedAt: string;
  violations: ComplianceViolation[];
}

// ─── Approval workflow ────────────────────────────────────────────────────────

export type ApprovalAction = 'APPROVE' | 'REJECT' | 'REQUEST_REVISION';

export interface ApprovalStep {
  stepOrder: number;
  /** Vai trò phê duyệt: PM | RISK_OFFICER | DIRECTOR | COMPLIANCE */
  approverRole: string;
  approverId: string;
  approverName: string;
  action: ApprovalAction;
  comment: string;
  timestamp: string;
}

// ─── Attachment ───────────────────────────────────────────────────────────────

export interface Attachment {
  id: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  uploadedAt: string;
  uploadedBy: string;
}

// ─── Investment Plan — Đề xuất đầu tư ────────────────────────────────────────

export type ProposedAction =
  | 'BUY'
  | 'SELL'
  | 'REPO_BUY'
  | 'REPO_SELL'
  | 'BUYBACK';

export interface InvestmentPlan extends AuditableEntity {
  id: string;
  planCode: string;
  fundId: string;
  assetClass: AssetClass;
  proposedAction: ProposedAction;
  /** Mã tài sản: mã trái phiếu / mã CCTG / ticker */
  assetCode: string;
  quantity: number;
  /** Giá đề xuất (VND) */
  proposedPrice: number;
  /** Tổng giá trị giao dịch (VND) */
  totalValue: number;
  /** Cơ sở / luận điểm đầu tư */
  rationale: string;
  status: ApprovalStatus;
  approvalHistory: ApprovalStep[];
  attachments: Attachment[];
  complianceResult: ComplianceCheckResult;
}
