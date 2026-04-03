// ─── PVI AM Portfolio Module — Mock Data ──────────────────────────────────────

export type PlanStatus = 'DRAFT' | 'PENDING_IC' | 'PENDING_GSTT' | 'APPROVED' | 'REJECTED' | 'TRANSFERRED';
export type AssetClassKey = 'BOND' | 'CCTG' | 'STOCK';
export type TxType = 'BUY' | 'SELL' | 'REPO_BUY' | 'REPO_SELL' | 'BUYBACK';
export type BravoSyncStatus = 'PENDING' | 'SYNCED' | 'FAILED';

export interface MockBond {
  code: string;
  issuer: string;
  faceValue: number;
  couponRate: number;
  couponFreq: 'QUARTERLY' | 'SEMI_ANNUAL' | 'ANNUAL';
  issueDate: string;
  maturityDate: string;
  bondType: 'LISTED' | 'OTC';
  currentPrice: number;
  accruedInterest: number;
  duration: number;
  convexity: number;
  quantity: number;
  costPrice: number;
  marketValue: number;
  unrealizedPnl: number;
  weight: number;
  daysToMaturity: number;
}

export interface MockCCTG {
  code: string;
  bankName: string;
  faceValue: number;
  rate: number;
  depositDate: string;
  maturityDate: string;
  term: string;
  accruedInterest: number;
  currentValue: number;
  daysToMaturity: number;
  weight: number;
}

export interface MockStock {
  ticker: string;
  company: string;
  exchange: 'HOSE' | 'HNX' | 'UPCOM';
  sector: string;
  quantity: number;
  costPrice: number;
  currentPrice: number;
  marketValue: number;
  unrealizedPnl: number;
  weight: number;
  beta: number;
}

export interface MockInvestmentPlan {
  id: string;
  code: string;
  fundId: string;
  fundName: string;
  assetClass: AssetClassKey;
  assetCode: string;
  assetName: string;
  txType: TxType;
  quantity: number;
  proposedPrice: number;
  totalValue: number;
  rationale: string;
  status: PlanStatus;
  compliancePassed: boolean | null;
  complianceBlockCount: number;
  complianceWarnCount: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  approvalHistory: MockApprovalStep[];
  attachments: MockAttachment[];
}

export interface MockApprovalStep {
  stepOrder: number;
  role: string;
  approverName: string;
  action: 'PENDING' | 'APPROVE' | 'REJECT' | 'REQUEST_REVISION';
  comment: string;
  timestamp: string;
}

export interface MockAttachment {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  uploadedAt: string;
  uploadedBy: string;
}

export interface MockBondTransaction {
  id: string;
  code: string;
  bondCode: string;
  txType: TxType;
  quantity: number;
  price: number;
  totalValue: number;
  tradeDate: string;
  counterparty: string;
  bravoStatus: BravoSyncStatus;
  bravoRef: string | null;
  status: 'CONFIRMED' | 'EXECUTED' | 'SETTLED' | 'CANCELLED';
  fundId: string;
}

// ── Mock Bonds ────────────────────────────────────────────────────────────────
export const MOCK_BONDS: MockBond[] = [
  {
    code: 'VCB.BOND.2027', issuer: 'Vietcombank', faceValue: 100_000, couponRate: 9.5, couponFreq: 'SEMI_ANNUAL',
    issueDate: '2024-06-15', maturityDate: '2027-06-15', bondType: 'LISTED', currentPrice: 101_250,
    accruedInterest: 1_893, duration: 2.48, convexity: 7.2, quantity: 2_000, costPrice: 100_500,
    marketValue: 202_500_000, unrealizedPnl: 1_500_000, weight: 14.8, daysToMaturity: 440,
  },
  {
    code: 'BIDV.BOND.2028', issuer: 'BIDV', faceValue: 100_000, couponRate: 10.2, couponFreq: 'QUARTERLY',
    issueDate: '2023-03-20', maturityDate: '2028-03-20', bondType: 'OTC', currentPrice: 102_100,
    accruedInterest: 2_125, duration: 3.12, convexity: 11.4, quantity: 1_500, costPrice: 99_800,
    marketValue: 153_150_000, unrealizedPnl: 3_450_000, weight: 11.2, daysToMaturity: 718,
  },
  {
    code: 'CTG.BOND.2026', issuer: 'VietinBank', faceValue: 100_000, couponRate: 9.8, couponFreq: 'SEMI_ANNUAL',
    issueDate: '2023-09-01', maturityDate: '2026-09-01', bondType: 'LISTED', currentPrice: 100_450,
    accruedInterest: 1_632, duration: 0.42, convexity: 0.9, quantity: 1_750, costPrice: 100_200,
    marketValue: 175_787_500, unrealizedPnl: 437_500, weight: 12.9, daysToMaturity: 152,
  },
  {
    code: 'TCB.BOND.2028', issuer: 'Techcombank', faceValue: 100_000, couponRate: 11.0, couponFreq: 'QUARTERLY',
    issueDate: '2024-01-10', maturityDate: '2028-01-10', bondType: 'OTC', currentPrice: 103_200,
    accruedInterest: 2_750, duration: 3.67, convexity: 14.8, quantity: 1_200, costPrice: 101_000,
    marketValue: 123_840_000, unrealizedPnl: 2_640_000, weight: 9.1, daysToMaturity: 648,
  },
  {
    code: 'MBB.BOND.2027', issuer: 'MB Bank', faceValue: 100_000, couponRate: 10.5, couponFreq: 'SEMI_ANNUAL',
    issueDate: '2024-04-05', maturityDate: '2027-04-05', bondType: 'OTC', currentPrice: 101_800,
    accruedInterest: 2_187, duration: 1.98, convexity: 5.1, quantity: 1_000, costPrice: 100_000,
    marketValue: 101_800_000, unrealizedPnl: 1_800_000, weight: 7.5, daysToMaturity: 368,
  },
  {
    code: 'VPB.BOND.2026', issuer: 'VPBank', faceValue: 100_000, couponRate: 11.5, couponFreq: 'QUARTERLY',
    issueDate: '2023-11-20', maturityDate: '2026-11-20', bondType: 'OTC', currentPrice: 99_500,
    accruedInterest: 1_916, duration: 0.64, convexity: 1.4, quantity: 800, costPrice: 100_500,
    marketValue: 79_600_000, unrealizedPnl: -800_000, weight: 5.8, daysToMaturity: 232,
  },
  {
    code: 'NVL.BOND.2027', issuer: 'NovaLand', faceValue: 100_000, couponRate: 12.0, couponFreq: 'ANNUAL',
    issueDate: '2022-08-15', maturityDate: '2027-08-15', bondType: 'OTC', currentPrice: 94_000,
    accruedInterest: 3_287, duration: 2.14, convexity: 5.9, quantity: 600, costPrice: 98_000,
    marketValue: 56_400_000, unrealizedPnl: -2_400_000, weight: 4.1, daysToMaturity: 500,
  },
  {
    code: 'ACB.BOND.2027', issuer: 'ACB', faceValue: 100_000, couponRate: 9.2, couponFreq: 'SEMI_ANNUAL',
    issueDate: '2024-07-01', maturityDate: '2027-07-01', bondType: 'LISTED', currentPrice: 100_820,
    accruedInterest: 1_534, duration: 2.22, convexity: 6.4, quantity: 900, costPrice: 100_100,
    marketValue: 90_738_000, unrealizedPnl: 648_000, weight: 6.6, daysToMaturity: 456,
  },
];

// ── Mock CCTG ─────────────────────────────────────────────────────────────────
export const MOCK_CCTG_LIST: MockCCTG[] = [
  { code: 'VTB-CCTG-001', bankName: 'Vietinbank', faceValue: 150_000_000_000, rate: 5.8, depositDate: '2025-10-01', maturityDate: '2026-04-01', term: '6 tháng', accruedInterest: 4_347_945_205, currentValue: 154_347_945_205, daysToMaturity: 0, weight: 31.2 },
  { code: 'BIDV-CCTG-001', bankName: 'BIDV', faceValue: 120_000_000_000, rate: 5.7, depositDate: '2025-07-01', maturityDate: '2026-07-01', term: '12 tháng', accruedInterest: 5_164_931_507, currentValue: 125_164_931_507, daysToMaturity: 90, weight: 25.3 },
  { code: 'VCB-CCTG-001', bankName: 'Vietcombank', faceValue: 100_000_000_000, rate: 5.6, depositDate: '2025-10-15', maturityDate: '2026-10-15', term: '12 tháng', accruedInterest: 2_606_575_342, currentValue: 102_606_575_342, daysToMaturity: 196, weight: 20.7 },
  { code: 'MBB-CCTG-001', bankName: 'MB Bank', faceValue: 70_000_000_000, rate: 6.1, depositDate: '2026-01-15', maturityDate: '2026-07-15', term: '6 tháng', accruedInterest: 949_726_027, currentValue: 70_949_726_027, daysToMaturity: 104, weight: 14.3 },
  { code: 'VPB-CCTG-001', bankName: 'VPBank', faceValue: 50_000_000_000, rate: 6.4, depositDate: '2026-02-01', maturityDate: '2026-08-01', term: '6 tháng', accruedInterest: 421_917_808, currentValue: 50_421_917_808, daysToMaturity: 121, weight: 10.2 },
];

// ── Mock Stocks ───────────────────────────────────────────────────────────────
export const MOCK_STOCKS: MockStock[] = [
  { ticker: 'VIC', company: 'Vingroup', exchange: 'HOSE', sector: 'Bất động sản', quantity: 2_000_000, costPrice: 60_000, currentPrice: 64_100, marketValue: 128_200_000_000, unrealizedPnl: 8_200_000_000, weight: 34.1, beta: 1.24 },
  { ticker: 'VHM', company: 'Vinhomes', exchange: 'HOSE', sector: 'Bất động sản', quantity: 1_500_000, costPrice: 62_000, currentPrice: 65_500, marketValue: 98_250_000_000, unrealizedPnl: 5_250_000_000, weight: 26.1, beta: 1.18 },
  { ticker: 'TCB', company: 'Techcombank', exchange: 'HOSE', sector: 'Tài chính', quantity: 2_500_000, costPrice: 32_000, currentPrice: 34_800, marketValue: 87_000_000_000, unrealizedPnl: 7_000_000_000, weight: 23.1, beta: 1.35 },
  { ticker: 'MBB', company: 'MB Bank', exchange: 'HOSE', sector: 'Tài chính', quantity: 3_000_000, costPrice: 23_000, currentPrice: 25_100, marketValue: 75_300_000_000, unrealizedPnl: 6_300_000_000, weight: 20.0, beta: 1.28 },
  { ticker: 'VCB', company: 'Vietcombank', exchange: 'HOSE', sector: 'Tài chính', quantity: 800_000, costPrice: 80_000, currentPrice: 85_200, marketValue: 68_160_000_000, unrealizedPnl: 4_160_000_000, weight: 18.1, beta: 0.92 },
];

// ── Mock Investment Plans ─────────────────────────────────────────────────────
export const MOCK_INVESTMENT_PLANS: MockInvestmentPlan[] = [
  {
    id: 'plan-001', code: 'PIF-PLAN-2026-001', fundId: 'PIF', fundName: 'Quỹ Đầu Tư PVI (PIF)',
    assetClass: 'BOND', assetCode: 'VCB.BOND.2028', assetName: 'Trái phiếu Vietcombank 2028',
    txType: 'BUY', quantity: 500, proposedPrice: 101_500, totalValue: 50_750_000_000,
    rationale: 'Tái đầu tư từ CCTG đáo hạn. Lãi suất hấp dẫn kỳ hạn 2 năm.',
    status: 'APPROVED', compliancePassed: true, complianceBlockCount: 0, complianceWarnCount: 1,
    createdBy: 'Nguyễn Văn PM', createdAt: '2026-03-28T09:00:00', updatedAt: '2026-03-30T14:30:00',
    attachments: [
      { id: 'att-001', fileName: 'PhuongAn_VCB2028.pdf', fileType: 'application/pdf', fileSize: 524288, uploadedAt: '2026-03-28T09:15:00', uploadedBy: 'Nguyễn Văn PM' },
      { id: 'att-002', fileName: 'BaoGia_VCB.xlsx', fileType: 'application/vnd.ms-excel', fileSize: 102400, uploadedAt: '2026-03-28T09:20:00', uploadedBy: 'Nguyễn Văn PM' },
    ],
    approvalHistory: [
      { stepOrder: 1, role: 'Portfolio Manager', approverName: 'Nguyễn Văn PM', action: 'APPROVE', comment: 'Đề nghị phê duyệt đầu tư theo kế hoạch tái đầu tư Q2/2026', timestamp: '2026-03-28T09:00:00' },
      { stepOrder: 2, role: 'Investment Committee', approverName: 'Trần Thị IC', action: 'APPROVE', comment: 'Đồng ý. Lãi suất hợp lý, phù hợp khẩu vị rủi ro quỹ.', timestamp: '2026-03-29T11:00:00' },
      { stepOrder: 3, role: 'Giám sát tuân thủ', approverName: 'Lê Văn GSTT', action: 'APPROVE', comment: 'Kiểm tra tuân thủ đã pass. Cảnh báo tập trung VCB ở mức 22% (hạn mức 25%).', timestamp: '2026-03-30T14:30:00' },
    ],
  },
  {
    id: 'plan-002', code: 'PIF-PLAN-2026-002', fundId: 'PIF', fundName: 'Quỹ Đầu Tư PVI (PIF)',
    assetClass: 'CCTG', assetCode: 'BIDV-CCTG-NEW', assetName: 'CCTG BIDV 12 tháng',
    txType: 'BUY', quantity: 1, proposedPrice: 200_000_000_000, totalValue: 200_000_000_000,
    rationale: 'Gửi tiền mặt nhàn rỗi sau khi thu hồi CCTG VCB.',
    status: 'PENDING_IC', compliancePassed: null, complianceBlockCount: 0, complianceWarnCount: 0,
    createdBy: 'Nguyễn Văn PM', createdAt: '2026-04-01T10:00:00', updatedAt: '2026-04-01T10:00:00',
    attachments: [],
    approvalHistory: [
      { stepOrder: 1, role: 'Portfolio Manager', approverName: 'Nguyễn Văn PM', action: 'APPROVE', comment: 'Gửi CCTG BIDV 12T lãi suất 5.7%/năm', timestamp: '2026-04-01T10:00:00' },
      { stepOrder: 2, role: 'Investment Committee', approverName: 'Trần Thị IC', action: 'PENDING', comment: '', timestamp: '' },
    ],
  },
  {
    id: 'plan-003', code: 'POF-PLAN-2026-001', fundId: 'POF', fundName: 'Quỹ Cơ Hội PVI (POF)',
    assetClass: 'STOCK', assetCode: 'VIC', assetName: 'Cổ phiếu Vingroup',
    txType: 'BUY', quantity: 500_000, proposedPrice: 64_500, totalValue: 32_250_000_000,
    rationale: 'Mua thêm VIC khi giá điều chỉnh về vùng hỗ trợ. Tăng tỷ trọng bất động sản.',
    status: 'DRAFT', compliancePassed: null, complianceBlockCount: 0, complianceWarnCount: 0,
    createdBy: 'Phạm Văn PM2', createdAt: '2026-04-02T08:30:00', updatedAt: '2026-04-02T08:30:00',
    attachments: [],
    approvalHistory: [],
  },
  {
    id: 'plan-004', code: 'GTF-PLAN-2026-001', fundId: 'GTF', fundName: 'Ủy Thác Tăng Trưởng (GTF)',
    assetClass: 'BOND', assetCode: 'NVL.BOND.2027', assetName: 'Trái phiếu NovaLand 2027',
    txType: 'SELL', quantity: 300, proposedPrice: 93_500, totalValue: 28_050_000_000,
    rationale: 'Cắt lỗ trái phiếu BĐS theo khuyến nghị GSTT. Tập trung vào TP ngân hàng.',
    status: 'REJECTED', compliancePassed: false, complianceBlockCount: 1, complianceWarnCount: 0,
    createdBy: 'Nguyễn Văn PM', createdAt: '2026-03-25T14:00:00', updatedAt: '2026-03-26T10:00:00',
    attachments: [],
    approvalHistory: [
      { stepOrder: 1, role: 'Portfolio Manager', approverName: 'Nguyễn Văn PM', action: 'APPROVE', comment: 'Đề nghị bán NVL theo kế hoạch tái cơ cấu', timestamp: '2026-03-25T14:00:00' },
      { stepOrder: 2, role: 'Investment Committee', approverName: 'Trần Thị IC', action: 'REJECT', comment: 'Chưa có phê duyệt cấp trên về tái cơ cấu BĐS. Tạm dừng.', timestamp: '2026-03-26T10:00:00' },
    ],
  },
  {
    id: 'plan-005', code: 'PIF-PLAN-2026-003', fundId: 'PIF', fundName: 'Quỹ Đầu Tư PVI (PIF)',
    assetClass: 'BOND', assetCode: 'CTG.BOND.2026', assetName: 'Trái phiếu VietinBank 2026',
    txType: 'BUYBACK', quantity: 1000, proposedPrice: 100_300, totalValue: 100_300_000_000,
    rationale: 'Mua lại TP đáo hạn sắp tới. Nhận vốn gốc + lãi cuối kỳ.',
    status: 'TRANSFERRED', compliancePassed: true, complianceBlockCount: 0, complianceWarnCount: 0,
    createdBy: 'Nguyễn Văn PM', createdAt: '2026-03-15T09:00:00', updatedAt: '2026-03-20T16:00:00',
    attachments: [{ id: 'att-003', fileName: 'ConfirmBuyback_CTG.pdf', fileType: 'application/pdf', fileSize: 204800, uploadedAt: '2026-03-15T09:30:00', uploadedBy: 'Nguyễn Văn PM' }],
    approvalHistory: [
      { stepOrder: 1, role: 'Portfolio Manager', approverName: 'Nguyễn Văn PM', action: 'APPROVE', comment: 'Buyback CTG.BOND.2026 toàn bộ lô', timestamp: '2026-03-15T09:00:00' },
      { stepOrder: 2, role: 'Investment Committee', approverName: 'Trần Thị IC', action: 'APPROVE', comment: 'Đồng ý', timestamp: '2026-03-17T10:00:00' },
      { stepOrder: 3, role: 'Giám sát tuân thủ', approverName: 'Lê Văn GSTT', action: 'APPROVE', comment: 'Tuân thủ đầy đủ', timestamp: '2026-03-20T16:00:00' },
    ],
  },
  {
    id: 'plan-006', code: 'BAF-PLAN-2026-001', fundId: 'BAF', fundName: 'Quỹ Cân Bằng (BAF)',
    assetClass: 'STOCK', assetCode: 'MBB', assetName: 'Cổ phiếu MB Bank',
    txType: 'SELL', quantity: 1_000_000, proposedPrice: 25_300, totalValue: 25_300_000_000,
    rationale: 'Chốt lãi MBB sau khi tăng 28% so với giá mua. Cân bằng lại danh mục.',
    status: 'PENDING_GSTT', compliancePassed: true, complianceBlockCount: 0, complianceWarnCount: 2,
    createdBy: 'Phạm Văn PM2', createdAt: '2026-04-01T15:00:00', updatedAt: '2026-04-02T09:00:00',
    attachments: [{ id: 'att-004', fileName: 'PhuongAnBanMBB.pdf', fileType: 'application/pdf', fileSize: 307200, uploadedAt: '2026-04-01T15:30:00', uploadedBy: 'Phạm Văn PM2' }],
    approvalHistory: [
      { stepOrder: 1, role: 'Portfolio Manager', approverName: 'Phạm Văn PM2', action: 'APPROVE', comment: 'Chốt lãi MBB theo kế hoạch', timestamp: '2026-04-01T15:00:00' },
      { stepOrder: 2, role: 'Investment Committee', approverName: 'Trần Thị IC', action: 'APPROVE', comment: 'Đồng ý chốt lãi', timestamp: '2026-04-02T09:00:00' },
      { stepOrder: 3, role: 'Giám sát tuân thủ', approverName: 'Lê Văn GSTT', action: 'PENDING', comment: '', timestamp: '' },
    ],
  },
];

// ── Mock Bond Transactions ─────────────────────────────────────────────────────
export const MOCK_BOND_TRANSACTIONS: MockBondTransaction[] = [
  { id: 'tx-001', code: 'PIF-TX-2026-001', bondCode: 'VCB.BOND.2027', txType: 'BUY', quantity: 2000, price: 100_500, totalValue: 201_000_000_000, tradeDate: '2024-06-20', counterparty: 'Vietcombank Securities', bravoStatus: 'SYNCED', bravoRef: 'BRV-240620-001', status: 'SETTLED', fundId: 'PIF' },
  { id: 'tx-002', code: 'PIF-TX-2026-002', bondCode: 'BIDV.BOND.2028', txType: 'BUY', quantity: 1500, price: 99_800, totalValue: 149_700_000_000, tradeDate: '2023-03-25', counterparty: 'BIDV Securities', bravoStatus: 'SYNCED', bravoRef: 'BRV-230325-001', status: 'SETTLED', fundId: 'PIF' },
  { id: 'tx-003', code: 'PIF-TX-2026-003', bondCode: 'CTG.BOND.2026', txType: 'REPO_BUY', quantity: 500, price: 100_200, totalValue: 50_100_000_000, tradeDate: '2026-02-01', counterparty: 'VietinBank Securities', bravoStatus: 'SYNCED', bravoRef: 'BRV-260201-001', status: 'EXECUTED', fundId: 'PIF' },
  { id: 'tx-004', code: 'POF-TX-2026-001', bondCode: 'MBB.BOND.2027', txType: 'BUY', quantity: 1000, price: 100_000, totalValue: 100_000_000_000, tradeDate: '2024-04-10', counterparty: 'MBSecurities', bravoStatus: 'FAILED', bravoRef: null, status: 'CONFIRMED', fundId: 'POF' },
  { id: 'tx-005', code: 'GTF-TX-2026-001', bondCode: 'NVL.BOND.2027', txType: 'SELL', quantity: 200, price: 94_500, totalValue: 18_900_000_000, tradeDate: '2026-03-15', counterparty: 'SSI', bravoStatus: 'PENDING', bravoRef: null, status: 'CONFIRMED', fundId: 'GTF' },
  { id: 'tx-006', code: 'PIF-TX-2026-004', bondCode: 'ACB.BOND.2027', txType: 'BUY', quantity: 900, price: 100_100, totalValue: 90_090_000_000, tradeDate: '2024-07-05', counterparty: 'ACB Securities', bravoStatus: 'SYNCED', bravoRef: 'BRV-240705-001', status: 'SETTLED', fundId: 'PIF' },
];

// ── Compliance check mock results ─────────────────────────────────────────────
export const MOCK_COMPLIANCE_CHECK_RESULTS = [
  { ruleCode: 'TT98-49', ruleName: 'Kiểm soát 49% nhóm tài sản a,b', group: 'TT98/136', currentValue: 45.2, limitValue: 49.0, result: 'PASS' as const },
  { ruleCode: 'TT98-10', ruleName: 'Kiểm soát 10% chứng khoán lưu hành', group: 'TT98/136', currentValue: 8.5, limitValue: 10.0, result: 'WARN' as const },
  { ruleCode: 'TT98-20', ruleName: 'Kiểm soát 20% NAV tổ chức phát hành', group: 'TT98/136', currentValue: 22.1, limitValue: 20.0, result: 'BLOCK' as const },
  { ruleCode: 'TT98-51', ruleName: 'Kiểm soát tài sản riêng lẻ (10% tài sản)', group: 'TT98/136', currentValue: 9.2, limitValue: 10.0, result: 'WARN' as const },
  { ruleCode: 'INTERNAL-BOND', ruleName: 'Tỷ lệ trái phiếu tối đa (70%)', group: 'Nội bộ', currentValue: 65.4, limitValue: 70.0, result: 'PASS' as const },
  { ruleCode: 'INTERNAL-SPREAD', ruleName: 'Phân tán tối thiểu 6 tổ chức', group: 'Nội bộ', currentValue: 8, limitValue: 6, result: 'PASS' as const },
];

// ── Market price history for modal ───────────────────────────────────────────
export const MOCK_PRICE_HISTORY: Record<string, { date: string; price: number }[]> = {
  'VCB.BOND.2027': Array.from({ length: 30 }, (_, i) => ({
    date: `${2 + i}/3`,
    price: 101_000 + Math.round((Math.random() - 0.4) * 500),
  })),
};

// ── Asset options for plan form ───────────────────────────────────────────────
export const ASSET_OPTIONS: Record<AssetClassKey, { code: string; name: string; currentPrice: number }[]> = {
  BOND: [
    { code: 'VCB.BOND.2028', name: 'Trái phiếu Vietcombank 2028', currentPrice: 101_500 },
    { code: 'BIDV.BOND.2029', name: 'Trái phiếu BIDV 2029', currentPrice: 102_300 },
    { code: 'CTG.BOND.2027', name: 'Trái phiếu VietinBank 2027', currentPrice: 100_900 },
    { code: 'MBB.BOND.2028', name: 'Trái phiếu MB Bank 2028', currentPrice: 101_200 },
  ],
  CCTG: [
    { code: 'BIDV-CCTG-6T', name: 'CCTG BIDV 6 tháng (5.5%/năm)', currentPrice: 100_000 },
    { code: 'VCB-CCTG-12T', name: 'CCTG Vietcombank 12 tháng (5.6%/năm)', currentPrice: 100_000 },
    { code: 'VTB-CCTG-12T', name: 'CCTG Vietinbank 12 tháng (5.8%/năm)', currentPrice: 100_000 },
    { code: 'MBB-CCTG-6T', name: 'CCTG MB Bank 6 tháng (6.1%/năm)', currentPrice: 100_000 },
  ],
  STOCK: [
    { code: 'VIC', name: 'Vingroup (VIC)', currentPrice: 64_100 },
    { code: 'VHM', name: 'Vinhomes (VHM)', currentPrice: 65_500 },
    { code: 'TCB', name: 'Techcombank (TCB)', currentPrice: 34_800 },
    { code: 'MBB', name: 'MB Bank (MBB)', currentPrice: 25_100 },
    { code: 'VCB', name: 'Vietcombank (VCB)', currentPrice: 85_200 },
  ],
};
