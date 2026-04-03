// ─── PVI AM Fund Accounting Module — Mock Data ────────────────────────────────

export type NAVStatus = 'DRAFT' | 'CONFIRMED' | 'PUBLISHED';
export type ReconcileStatus = 'MATCHED' | 'UNMATCHED' | 'PARTIAL';
export type FeeType = 'MANAGEMENT' | 'PERFORMANCE' | 'CUSTODY' | 'AUDIT' | 'SUPERVISION';

export interface NAVRecord {
  id: string;
  fundId: string;
  valDate: string;
  navTotal: number;
  navPerUnit: number;
  aum: number;
  totalUnits: number;
  previousNAV: number;
  changeAmt: number;
  changePct: number;
  status: NAVStatus;
  confirmedAt: string | null;
  confirmedBy: string | null;
  publishedAt: string | null;
  breakdown: NAVBreakdown;
}

export interface NAVBreakdown {
  bondsMV: number;
  cctgMV: number;
  stocksMV: number;
  cashAndEquiv: number;
  accruedIncome: number;
  accruedExpenses: number;
  payables: number;
  receivables: number;
}

export interface BankReconRow {
  id: string;
  fundId: string;
  bankRef: string | null;
  bankDate: string | null;
  bankDescription: string | null;
  bankAmount: number;
  systemRef: string | null;
  systemDate: string | null;
  systemDescription: string | null;
  systemAmount: number | null;
  status: ReconcileStatus;
  difference: number;
}

export interface FeeRecord {
  id: string;
  fundId: string;
  feeType: FeeType;
  period: string;
  aum: number;
  rate: number;
  amount: number;
  accruedAmount: number;
  status: 'ACCRUED' | 'INVOICED' | 'PAID';
  dueDate: string;
  paidDate: string | null;
  counterparty: string;
}

// ── NAV Mock Records ───────────────────────────────────────────────────────────
export const MOCK_NAV_RECORDS: NAVRecord[] = Array.from({ length: 15 }, (_, i) => {
  const d = new Date(2026, 0, 2 + i * 2);
  const navBase = 1_362_450_000_000 + i * 2_500_000_000;
  const prevNav = navBase - 2_500_000_000;
  const changeAmt = navBase - prevNav;
  return {
    id: `nav-${String(i + 1).padStart(3, '0')}`,
    fundId: 'PIF',
    valDate: d.toISOString().slice(0, 10),
    navTotal: navBase,
    navPerUnit: +(navBase / 1_324_500).toFixed(0),
    aum: navBase,
    totalUnits: 1_324_500,
    previousNAV: prevNav,
    changeAmt,
    changePct: +(changeAmt / prevNav * 100).toFixed(3),
    status: i < 12 ? 'PUBLISHED' : i < 14 ? 'CONFIRMED' : 'DRAFT',
    confirmedAt: i < 14 ? d.toISOString() : null,
    confirmedBy: i < 14 ? 'Kế toán viên' : null,
    publishedAt: i < 12 ? d.toISOString() : null,
    breakdown: {
      bondsMV: navBase * 0.52, cctgMV: navBase * 0.28, stocksMV: navBase * 0.15,
      cashAndEquiv: navBase * 0.03, accruedIncome: navBase * 0.008,
      accruedExpenses: -navBase * 0.003, payables: -navBase * 0.002, receivables: navBase * 0.004,
    },
  };
});

// ── Bank Reconciliation Mock ───────────────────────────────────────────────────
export const MOCK_BANK_RECON: BankReconRow[] = [
  { id: 'recon-001', fundId: 'PIF', bankRef: 'VCB-20260402-001', bankDate: '2026-04-02', bankDescription: 'Thu lãi TP VCB.BOND.2027', bankAmount: 950_000_000, systemRef: 'SYS-INT-001', systemDate: '2026-04-02', systemDescription: 'Thu lãi coupon VCB.BOND.2027', systemAmount: 950_000_000, status: 'MATCHED', difference: 0 },
  { id: 'recon-002', fundId: 'PIF', bankRef: 'VCB-20260402-002', bankDate: '2026-04-02', bankDescription: 'Thanh toán phí quản lý Q1/2026', bankAmount: -820_547_945, systemRef: 'SYS-FEE-001', systemDate: '2026-04-02', systemDescription: 'Phí quản lý Q1/2026', systemAmount: -820_547_945, status: 'MATCHED', difference: 0 },
  { id: 'recon-003', fundId: 'PIF', bankRef: 'VCB-20260402-003', bankDate: '2026-04-02', bankDescription: 'BIDV CCTG đáo hạn + lãi', bankAmount: 125_164_931_507, systemRef: null, systemDate: null, systemDescription: null, systemAmount: null, status: 'UNMATCHED', difference: 125_164_931_507 },
  { id: 'recon-004', fundId: 'PIF', bankRef: null, bankDate: '2026-04-01', bankDescription: null, bankAmount: 0, systemRef: 'SYS-DIV-001', systemDate: '2026-04-01', systemDescription: 'Cổ tức VIC Q4/2025', systemAmount: 2_800_000_000, status: 'UNMATCHED', difference: -2_800_000_000 },
  { id: 'recon-005', fundId: 'PIF', bankRef: 'VCB-20260401-001', bankDate: '2026-04-01', bankDescription: 'Mua TP VCB.BOND.2028 giao dịch 20260331', bankAmount: -50_750_000_000, systemRef: 'SYS-BOND-001', systemDate: '2026-03-31', systemDescription: 'Thanh toán mua TP VCB.BOND.2028', systemAmount: -50_725_000_000, status: 'PARTIAL', difference: -25_000_000 },
  { id: 'recon-006', fundId: 'PIF', bankRef: 'VCB-20260401-002', bankDate: '2026-04-01', bankDescription: 'Thu lãi CCTG VTB tháng 3', bankAmount: 724_657_534, systemRef: 'SYS-CCTG-003', systemDate: '2026-04-01', systemDescription: 'Lãi CCTG VietinBank tháng 3', systemAmount: 724_657_534, status: 'MATCHED', difference: 0 },
];

// ── Fee Mock Records ───────────────────────────────────────────────────────────
const FEE_COUNTERPARTIES: Record<FeeType, string> = {
  MANAGEMENT: 'PVI Asset Management',
  PERFORMANCE: 'PVI Asset Management',
  CUSTODY: 'Vietcombank Custody',
  AUDIT: 'KPMG Vietnam',
  SUPERVISION: 'SSC / Ủy ban CK',
};

const FEE_LABELS: Record<FeeType, string> = {
  MANAGEMENT: 'Phí quản lý', PERFORMANCE: 'Phí thực hiện', CUSTODY: 'Phí lưu ký',
  AUDIT: 'Phí kiểm toán', SUPERVISION: 'Phí giám sát',
};

export const MOCK_FEE_RECORDS: FeeRecord[] = (['PIF', 'POF', 'GTF', 'BAF'] as const).flatMap(fundId => ([
  { id: `fee-${fundId}-mgmt-q1`, fundId, feeType: 'MANAGEMENT' as FeeType, period: 'Q1/2026', aum: 1_350_000_000_000, rate: 0.00243, amount: 3_282_191_780, accruedAmount: 3_282_191_780, status: 'PAID' as const, dueDate: '2026-04-15', paidDate: '2026-04-02', counterparty: FEE_COUNTERPARTIES.MANAGEMENT },
  { id: `fee-${fundId}-custody-q1`, fundId, feeType: 'CUSTODY' as FeeType, period: 'Q1/2026', aum: 1_350_000_000_000, rate: 0.00041, amount: 553_561_644, accruedAmount: 553_561_644, status: 'INVOICED' as const, dueDate: '2026-04-20', paidDate: null, counterparty: FEE_COUNTERPARTIES.CUSTODY },
  { id: `fee-${fundId}-audit-2025`, fundId, feeType: 'AUDIT' as FeeType, period: 'FY2025', aum: 1_300_000_000_000, rate: 0, amount: 450_000_000, accruedAmount: 450_000_000, status: 'ACCRUED' as const, dueDate: '2026-06-30', paidDate: null, counterparty: FEE_COUNTERPARTIES.AUDIT },
]));

export { FEE_LABELS };

// ── Valuation Mark-to-Market ───────────────────────────────────────────────────
export const MTM_STEPS = [
  { title: 'Thu thập giá TT', description: 'Lấy giá từ HoSE, HNX, feed TP' },
  { title: 'Áp giá vào danh mục', description: 'Tính GTTT từng tài sản' },
  { title: 'Tính lãi dự thu', description: 'Coupon + lãi CCTG theo ngày thực tế' },
  { title: 'Chạy quy tắc định giá', description: 'Override theo TCVN nếu cần' },
  { title: 'Xác nhận kết quả', description: 'Kế toán xem xét và ký duyệt' },
];
