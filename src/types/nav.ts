// ─── NAV Calculation — Tính NAV quỹ ──────────────────────────────────────────

/**
 * NAV1: Giá trị tài sản ròng theo giá thị trường (mark-to-market)
 * NAV2: Giá trị tài sản ròng theo giá gốc / amortised cost
 */
export type NAVMethod = 'NAV1' | 'NAV2';

export type NAVStatus = 'DRAFT' | 'CONFIRMED';

export interface NAVCalculation {
  id: string;
  fundId: string;
  /** Ngày định giá (ISO date string, e.g. "2026-04-02") */
  calcDate: string;
  method: NAVMethod;
  /** Tổng tài sản (VND) */
  totalAssets: number;
  /** Tổng nợ phải trả (VND) */
  totalLiabilities: number;
  /** Giá trị tài sản ròng = totalAssets − totalLiabilities (VND) */
  nav: number;
  /** Số chứng chỉ quỹ đang lưu hành */
  unitsOutstanding: number;
  /** NAV trên mỗi chứng chỉ quỹ (VND) */
  navPerUnit: number;
  status: NAVStatus;
  /** Id của người xác nhận NAV chính thức */
  confirmedBy: string;
}
