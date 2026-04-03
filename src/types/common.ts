// ─── Pagination & API wrappers ────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}

// ─── Audit ────────────────────────────────────────────────────────────────────

export interface AuditableEntity {
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
}

// ─── Enums ────────────────────────────────────────────────────────────────────

export type ApprovalStatus =
  | 'DRAFT'
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'TRANSFERRED';

/** Quỹ nội bộ (PIF/POF) | Ủy thác đầu tư | Quỹ mở */
export type FundType =
  | 'INTERNAL'
  | 'DELEGATED'
  | 'OPEN_ENDED';

/** Trái phiếu | CCTG | Cổ phiếu */
export type AssetClass =
  | 'BOND'
  | 'CCTG'
  | 'STOCK';

export type Currency = 'VND' | 'USD';
