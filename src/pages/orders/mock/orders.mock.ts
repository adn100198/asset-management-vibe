// ─── PVI AM Order Management Module — Mock Data ───────────────────────────────

export type OrderStatus = 'DRAFT' | 'CONFIRMED' | 'SENT_OMS' | 'EXECUTED' | 'PARTIALLY_EXECUTED' | 'SETTLED' | 'CANCELLED';
export type OrderAssetClass = 'BOND' | 'CCTG' | 'STOCK';
export type OrderTxType = 'BUY' | 'SELL' | 'REPO_BUY' | 'REPO_SELL' | 'BUYBACK';
export type BravoSyncStatus = 'PENDING' | 'SYNCED' | 'FAILED' | 'NOT_REQUIRED';

export interface MockOrder {
  id: string;
  orderNo: string;
  planCode: string;
  fundId: string;
  fundName: string;
  assetClass: OrderAssetClass;
  assetCode: string;
  assetName: string;
  txType: OrderTxType;
  // Ordered
  orderedQty: number;
  proposedPrice: number;
  proposedValue: number;
  // Executed
  executedQty: number;
  executedPrice: number | null;
  executedValue: number;
  executedAt: string | null;
  executedBy: string | null;
  confirmNo: string | null;
  counterparty: string;
  settlementDate: string | null;
  status: OrderStatus;
  bravoStatus: BravoSyncStatus;
  bravoRef: string | null;
  createdAt: string;
  checklist: OrderChecklist;
  notes: string;
}

export interface OrderChecklist {
  priceVerified: boolean;
  counterpartyApproved: boolean;
  settlementDateSet: boolean;
  complianceCleared: boolean;
  sentToCounterparty: boolean;
}

export const MOCK_ORDERS: MockOrder[] = [
  {
    id: 'ord-001', orderNo: 'PIF-ORD-2026-001', planCode: 'PIF-PLAN-2026-001',
    fundId: 'PIF', fundName: 'Quỹ Đầu Tư PVI (PIF)',
    assetClass: 'BOND', assetCode: 'VCB.BOND.2028', assetName: 'Trái phiếu Vietcombank 2028',
    txType: 'BUY', orderedQty: 500, proposedPrice: 101_500, proposedValue: 50_750_000_000,
    executedQty: 500, executedPrice: 101_450, executedValue: 50_725_000_000,
    executedAt: '2026-03-31T10:30:00', executedBy: 'Bộ phận Giao dịch',
    confirmNo: 'VCB-CONF-20260331-001', counterparty: 'Vietcombank Securities',
    settlementDate: '2026-04-02', status: 'SETTLED',
    bravoStatus: 'SYNCED', bravoRef: 'BRV-260331-001',
    createdAt: '2026-03-30T16:00:00',
    checklist: { priceVerified: true, counterpartyApproved: true, settlementDateSet: true, complianceCleared: true, sentToCounterparty: true },
    notes: 'Thực hiện mua TP VCB theo kế hoạch tái đầu tư Q2/2026. Giá thực hiện tốt hơn đề xuất 50 điểm.',
  },
  {
    id: 'ord-002', orderNo: 'PIF-ORD-2026-002', planCode: 'PIF-PLAN-2026-002',
    fundId: 'PIF', fundName: 'Quỹ Đầu Tư PVI (PIF)',
    assetClass: 'CCTG', assetCode: 'BIDV-CCTG-12T', assetName: 'CCTG BIDV 12 tháng 5.7%',
    txType: 'BUY', orderedQty: 1, proposedPrice: 200_000_000_000, proposedValue: 200_000_000_000,
    executedQty: 0, executedPrice: null, executedValue: 0,
    executedAt: null, executedBy: null,
    confirmNo: null, counterparty: 'BIDV',
    settlementDate: null, status: 'SENT_OMS',
    bravoStatus: 'PENDING', bravoRef: null,
    createdAt: '2026-04-01T14:00:00',
    checklist: { priceVerified: true, counterpartyApproved: true, settlementDateSet: false, complianceCleared: true, sentToCounterparty: false },
    notes: 'Đang chờ xác nhận ngày ký hợp đồng với BIDV.',
  },
  {
    id: 'ord-003', orderNo: 'BAF-ORD-2026-001', planCode: 'BAF-PLAN-2026-001',
    fundId: 'BAF', fundName: 'Quỹ Cân Bằng (BAF)',
    assetClass: 'STOCK', assetCode: 'MBB', assetName: 'Cổ phiếu MB Bank',
    txType: 'SELL', orderedQty: 1_000_000, proposedPrice: 25_300, proposedValue: 25_300_000_000,
    executedQty: 650_000, executedPrice: 25_280, executedValue: 16_432_000_000,
    executedAt: '2026-04-02T14:15:00', executedBy: 'Bộ phận Giao dịch',
    confirmNo: null, counterparty: 'HoSE - ATC session',
    settlementDate: '2026-04-04', status: 'PARTIALLY_EXECUTED',
    bravoStatus: 'PENDING', bravoRef: null,
    createdAt: '2026-04-02T09:00:00',
    checklist: { priceVerified: true, counterpartyApproved: false, settlementDateSet: true, complianceCleared: true, sentToCounterparty: true },
    notes: 'Lệnh bán chỉ khớp 65% do thanh khoản thấp. Dự kiến tiếp tục bán ngày sau.',
  },
  {
    id: 'ord-004', orderNo: 'PIF-ORD-2026-003', planCode: 'PIF-PLAN-2026-003',
    fundId: 'PIF', fundName: 'Quỹ Đầu Tư PVI (PIF)',
    assetClass: 'BOND', assetCode: 'CTG.BOND.2026', assetName: 'Trái phiếu VietinBank 2026',
    txType: 'BUYBACK', orderedQty: 1000, proposedPrice: 100_300, proposedValue: 100_300_000_000,
    executedQty: 1000, executedPrice: 100_300, executedValue: 100_300_000_000,
    executedAt: '2026-03-20T15:00:00', executedBy: 'Bộ phận Giao dịch',
    confirmNo: 'CTG-BUYBACK-20260320', counterparty: 'VietinBank Securities',
    settlementDate: '2026-03-20', status: 'SETTLED',
    bravoStatus: 'SYNCED', bravoRef: 'BRV-260320-001',
    createdAt: '2026-03-18T10:00:00',
    checklist: { priceVerified: true, counterpartyApproved: true, settlementDateSet: true, complianceCleared: true, sentToCounterparty: true },
    notes: 'Nhận lại gốc và lãi cuối kỳ đúng hạn.',
  },
  {
    id: 'ord-005', orderNo: 'POF-ORD-2026-001', planCode: 'POF-PLAN-2026-001',
    fundId: 'POF', fundName: 'Quỹ Cơ Hội PVI (POF)',
    assetClass: 'STOCK', assetCode: 'VIC', assetName: 'Cổ phiếu Vingroup',
    txType: 'BUY', orderedQty: 500_000, proposedPrice: 64_500, proposedValue: 32_250_000_000,
    executedQty: 0, executedPrice: null, executedValue: 0,
    executedAt: null, executedBy: null,
    confirmNo: null, counterparty: 'HoSE ATC',
    settlementDate: null, status: 'CONFIRMED',
    bravoStatus: 'NOT_REQUIRED', bravoRef: null,
    createdAt: '2026-04-02T08:30:00',
    checklist: { priceVerified: false, counterpartyApproved: false, settlementDateSet: false, complianceCleared: true, sentToCounterparty: false },
    notes: 'Lệnh chờ xác nhận giá và đặt lệnh HoSE.',
  },
  {
    id: 'ord-006', orderNo: 'GTF-ORD-2026-001', planCode: 'GTF-PLAN-2026-001',
    fundId: 'GTF', fundName: 'Ủy Thác Tăng Trưởng (GTF)',
    assetClass: 'BOND', assetCode: 'NVL.BOND.2027', assetName: 'Trái phiếu NovaLand 2027',
    txType: 'SELL', orderedQty: 300, proposedPrice: 93_500, proposedValue: 28_050_000_000,
    executedQty: 0, executedPrice: null, executedValue: 0,
    executedAt: null, executedBy: null,
    confirmNo: null, counterparty: 'SSI Securities',
    settlementDate: null, status: 'DRAFT',
    bravoStatus: 'NOT_REQUIRED', bravoRef: null,
    createdAt: '2026-04-02T11:00:00',
    checklist: { priceVerified: false, counterpartyApproved: false, settlementDateSet: false, complianceCleared: false, sentToCounterparty: false },
    notes: 'Kế hoạch bị từ chối. Lệnh không được thực hiện.',
  },
];

export const ORDER_STATUS_CONFIG: Record<OrderStatus, { color: string; label: string }> = {
  DRAFT: { color: 'default', label: 'Nháp' },
  CONFIRMED: { color: 'processing', label: 'Đã xác nhận' },
  SENT_OMS: { color: 'blue', label: 'Đã gửi OMS' },
  EXECUTED: { color: 'success', label: 'Đã thực hiện' },
  PARTIALLY_EXECUTED: { color: 'warning', label: 'Khớp một phần' },
  SETTLED: { color: 'green', label: 'Đã thanh toán' },
  CANCELLED: { color: 'error', label: 'Đã hủy' },
};

export const TX_LABEL: Record<OrderTxType, string> = {
  BUY: 'Mua', SELL: 'Bán', REPO_BUY: 'Repo Mua', REPO_SELL: 'Repo Bán', BUYBACK: 'Buyback',
};
