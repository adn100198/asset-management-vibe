import type { AssetClass } from './common';

// ─── Inventory Report — Báo cáo tồn kho theo lô ─────────────────────────────

export interface InventoryReport {
  /** Mã lô giao dịch */
  lotId: string;
  /** Mã tài sản: bondCode / cctgCode / ticker */
  assetCode: string;
  assetClass: AssetClass;
  quantity: number;
  /** Giá vốn (VND) */
  costPrice: number;
  /** Giá thị trường / định giá hiện tại (VND) */
  marketPrice: number;
  /** Giá trị sổ sách = quantity × costPrice (VND) */
  bookValue: number;
  /** Giá trị thị trường = quantity × marketPrice (VND) */
  marketValue: number;
  /** Lãi/lỗ chưa thực hiện = marketValue − bookValue (VND) */
  unrealizedPnl: number;
  /** Tỷ trọng trong danh mục (%) */
  weight: number;
  purchaseDate: string;
  /** Ngày đáo hạn (Bond / CCTG); undefined với Stock */
  maturityDate?: string;
}

// ─── P&L Report — Báo cáo lợi nhuận ─────────────────────────────────────────

export interface PLByAssetClass {
  assetClass: AssetClass;
  /** Lãi/lỗ đã thực hiện trong kỳ (VND) */
  pnl: number;
  /** Tỷ trọng đóng góp vào tổng PnL (%) */
  weight: number;
}

export interface PLReport {
  fundId: string;
  /** Kỳ báo cáo, e.g. "2026-Q1" hoặc "2026-03" (YYYY-MM) */
  period: string;
  /** Lãi/lỗ đã thực hiện trong kỳ (VND) */
  realizedPnl: number;
  /** Lãi/lỗ chưa thực hiện cuối kỳ (VND) */
  unrealizedPnl: number;
  /** Tổng lợi nhuận = realizedPnl + unrealizedPnl (VND) */
  totalPnl: number;
  byAssetClass: PLByAssetClass[];
}

// ─── Performance Report — Báo cáo hiệu suất ──────────────────────────────────

export interface PerformanceAttribution {
  assetCode: string;
  /** Đóng góp vào tổng lợi nhuận danh mục (%) */
  contribution: number;
}

export interface PerformanceReport {
  fundId: string;
  /** Kỳ báo cáo */
  period: string;
  /** Time-Weighted Return (%) */
  twr: number;
  /** Money-Weighted Return / IRR (%) */
  mwr: number;
  /** Lợi nhuận benchmark trong cùng kỳ (%) */
  benchmarkReturn: number;
  /** Alpha = twr − benchmarkReturn (%) */
  alpha: number;
  attribution: PerformanceAttribution[];
}
