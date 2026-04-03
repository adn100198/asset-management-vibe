import type { AuditableEntity, FundType } from './common';

// ─── Fund ─────────────────────────────────────────────────────────────────────

export type FundStatus = 'ACTIVE' | 'CLOSED' | 'SUSPENDED';

export interface Fund extends AuditableEntity {
  id: string;
  code: string;
  name: string;
  fundType: FundType;
  /** Tổng giá trị tài sản ròng (VND) */
  nav: number;
  /** Tổng tài sản quản lý (VND) */
  aum: number;
  /** NAV trên mỗi chứng chỉ quỹ (VND) */
  navPerUnit: number;
  /** Vốn điều lệ (VND) */
  charter_capital: number;
  status: FundStatus;
}

// ─── Bond — Trái phiếu ────────────────────────────────────────────────────────

export type CouponFrequency =
  | 'MONTHLY'
  | 'QUARTERLY'
  | 'SEMI_ANNUAL'
  | 'ANNUAL';

export type BondMarket = 'LISTED' | 'OTC';

export interface Bond extends AuditableEntity {
  id: string;
  bondCode: string;
  issuerName: string;
  /** Mệnh giá (VND) */
  faceValue: number;
  /** Lãi suất coupon (%) */
  couponRate: number;
  couponFrequency: CouponFrequency;
  issueDate: string;
  maturityDate: string;
  bondType: BondMarket;
  /** Giá thị trường hiện tại */
  currentPrice: number;
  /** Lãi tích lũy (accrued interest) */
  accrued_interest: number;
  /** Thời lượng Macaulay / Modified (năm) */
  duration: number;
  convexity: number;
}

// ─── Bond Holding — Lô trái phiếu đang nắm giữ ───────────────────────────────

export interface BondHolding {
  id: string;
  fundId: string;
  bondCode: string;
  /** Mã lô giao dịch */
  lotId: string;
  quantity: number;
  /** Giá vốn (VND) */
  costPrice: number;
  /** Giá thị trường hiện tại (VND) */
  marketPrice: number;
  /** Giá trị sổ sách = quantity × costPrice */
  bookValue: number;
  /** Giá trị thị trường = quantity × marketPrice */
  marketValue: number;
  /** Lãi/lỗ chưa thực hiện */
  unrealizedPnl: number;
  /** Tỷ trọng trong danh mục (%) */
  weight: number;
  purchaseDate: string;
}

// ─── CCTG — Chứng chỉ tiền gửi ───────────────────────────────────────────────

export type DepositType = 'TERM' | 'DEMAND';

export interface CCTG extends AuditableEntity {
  id: string;
  cctgCode: string;
  bankName: string;
  /** Mệnh giá (VND) */
  faceValue: number;
  /** Lãi suất (%/năm) */
  interestRate: number;
  depositDate: string;
  maturityDate: string;
  depositType: DepositType;
  /** Lãi tích lũy chưa nhận */
  accruedInterest: number;
  /** Giá trị hiện tại (gốc + lãi) */
  currentValue: number;
  fundId: string;
}

// ─── Stock — Cổ phiếu ────────────────────────────────────────────────────────

export type Exchange = 'HOSE' | 'HNX' | 'UPCOM';

export interface Stock extends AuditableEntity {
  id: string;
  ticker: string;
  companyName: string;
  exchange: Exchange;
  sector: string;
  /** Giá thị trường hiện tại (VND) */
  currentPrice: number;
  quantity: number;
  /** Giá vốn bình quân (VND) */
  costPrice: number;
  /** Giá trị thị trường = quantity × currentPrice */
  marketValue: number;
  /** Lãi/lỗ chưa thực hiện */
  unrealizedPnl: number;
  fundId: string;
}
