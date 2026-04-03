import type { AuditableEntity, AssetClass } from './common';

// ─── Order — Lệnh giao dịch ───────────────────────────────────────────────────

export type OrderType = 'BUY' | 'SELL' | 'REPO';

export type OrderStatus =
  | 'DRAFT'
  | 'CONFIRMED'
  | 'EXECUTED'
  | 'SETTLED'
  | 'CANCELLED';

export type BravoSyncStatus = 'PENDING' | 'SYNCED' | 'FAILED';

export interface Order extends AuditableEntity {
  id: string;
  /** Mã lệnh giao dịch */
  orderCode: string;
  /** Liên kết với Đề xuất đầu tư */
  investmentPlanId: string;
  fundId: string;
  assetClass: AssetClass;
  /** Mã tài sản: mã trái phiếu / mã CCTG / ticker */
  assetCode: string;
  orderType: OrderType;
  quantity: number;
  /** Giá khớp / giá thực hiện (VND) */
  price: number;
  /** Tổng giá trị lệnh = quantity × price (VND) */
  totalValue: number;
  /** Đối tác giao dịch (tên ngân hàng / công ty chứng khoán) */
  counterparty: string;
  /** Ngày thanh toán (T+2 / T+3, ISO date string) */
  settlementDate: string;
  /** Trạng thái đồng bộ sang hệ thống BRAVO kế toán */
  bravoSyncStatus: BravoSyncStatus;
  status: OrderStatus;
}
