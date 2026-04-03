import type { Shareholder, ShareholderImportRecord } from '../../../types/shareholder';

// ─── Fund NAV per unit (used to compute navValue) ────────────────────────────
export const FUND_NAV_PER_UNIT: Record<string, number> = {
  PIF: 12_450,   // 12,450 VNĐ/CCQ
  POF: 15_820,   // 15,820 VNĐ/CCQ
};

export const FUND_TOTAL_UNITS: Record<string, number> = {
  PIF: 109_598_792,
  POF: 132_681_000,
};

// ─── Individual shareholders ──────────────────────────────────────────────────
const INDIVIDUAL_NAMES = [
  'Nguyễn Văn An', 'Trần Thị Bình', 'Lê Hoàng Cường', 'Phạm Thị Dung',
  'Hoàng Văn Em', 'Vũ Thị Phương', 'Đặng Minh Quân', 'Bùi Thị Hoa',
  'Đỗ Văn Hùng',  'Ngô Thị Lan', 'Dương Văn Long', 'Lý Thị Mai',
  'Tạ Quốc Nam',  'Phan Thị Oanh', 'Trịnh Văn Phúc', 'Hồ Thị Quỳnh',
  'Lưu Văn Sơn',  'Mai Thị Tâm',  'Chu Văn Việt',   'Đinh Thị Xuân',
  'Cao Văn Yên',  'Lã Thị Ánh',   'Kiều Văn Bảo',   'Lâm Thị Chi',
  'Nghiêm Văn Đức', 'Từ Thị Giang', 'Khuất Văn Hiếu', 'Nhữ Thị Hương',
  'Quách Văn Khoa', 'Siêu Thị Linh',
];

const ORGANIZATION_NAMES = [
  'Công ty TNHH Đầu tư Thịnh Vượng',
  'Tổng Công ty Bảo hiểm PVI',
  'Ngân hàng TMCP Quốc Dân (NCB)',
  'Công ty CP Tập đoàn T&T',
  'Quỹ Hưu trí Bổ sung PVI',
  'Công ty CP Chứng khoán Bản Việt (VCSC)',
  'Tổng Công ty CP Xuất Nhập Khẩu và XD Việt Nam',
  'Công ty TNHH MTV Quản lý Quỹ VinCapital',
  'Ngân hàng TMCP Sài Gòn (SCB)',
  'Công ty CP Đầu tư Phát triển Sunrise',
];

function pad2(n: number) { return n.toString().padStart(2, '0'); }
function rndBetween(min: number, max: number) { return Math.floor(Math.random() * (max - min + 1)) + min; }
// Deterministic "random" from seed index
function pseudoRnd(seed: number, min: number, max: number) {
  const s = ((seed * 1664525 + 1013904223) & 0xffffffff) >>> 0;
  return min + (s % (max - min + 1));
}

function genCCCD(idx: number): string {
  const prefixes = ['001','034','036','048','058','068','074','079','086','092'];
  return `${prefixes[idx % prefixes.length]}${(idx * 7 + 100_000_000).toString().padStart(9,'0')}`;
}
function genMST(idx: number): string {
  return `01${(idx * 13 + 10_000_000).toString().padStart(8,'0')}`;
}

const PROVINCES = [
  'Hà Nội', 'TP Hồ Chí Minh', 'Đà Nẵng', 'Hải Phòng', 'Cần Thơ',
  'Bình Dương', 'Đồng Nai', 'Khánh Hoà', 'Nghệ An', 'Thanh Hoá',
];

const STREETS = [
  '12 Lê Lợi', '45 Nguyễn Huệ', '99 Trần Phú', '7 Đinh Tiên Hoàng',
  '33 Bà Triệu', '120 Hai Bà Trưng', '68 Lý Thường Kiệt', '5 Phan Đình Phùng',
];

// ─── Build shareholders for a given import month ─────────────────────────────
function buildShareholders(
  fundId: string,
  month: string,
  count: number,
  seed: number = 0,
): Shareholder[] {
  const totalUnits = FUND_TOTAL_UNITS[fundId];
  const navPerUnit = FUND_NAV_PER_UNIT[fundId];

  // Generate unit distribution (large holders first)
  const rawUnits: number[] = [];
  // Top 3 orgs get 10-18% each
  for (let i = 0; i < 3; i++) rawUnits.push(pseudoRnd(seed + i, 10, 18));
  // Next 7 orgs: 2-7% each
  for (let i = 0; i < 7; i++) rawUnits.push(pseudoRnd(seed + i + 3, 2, 7));
  // Individuals: remaining split
  const usedPct = rawUnits.reduce((a, b) => a + b, 0);
  const remPct = 100 - usedPct;
  const indCount = count - 10;
  for (let i = 0; i < indCount; i++) {
    // weighted distribution — some bigger, most small
    const w = i < 5 ? pseudoRnd(seed + i + 100, 1, 4) : pseudoRnd(seed + i + 200, 0, 2);
    rawUnits.push(w);
  }
  const totalPct = rawUnits.reduce((a, b) => a + b, 0);

  const [yy, mm] = month.split('-').map(Number);

  return Array.from({ length: count }, (_, i) => {
    const isOrg = i < ORGANIZATION_NAMES.length;
    const name = isOrg ? ORGANIZATION_NAMES[i % ORGANIZATION_NAMES.length] : INDIVIDUAL_NAMES[(i - ORGANIZATION_NAMES.length) % INDIVIDUAL_NAMES.length];
    const ownershipPercent = +(rawUnits[i] / totalPct * 100).toFixed(4);
    const units = Math.round(totalUnits * ownershipPercent / 100);
    const subYear = pseudoRnd(seed + i + 300, 2020, 2024);
    const subMonth = pseudoRnd(seed + i + 400, 1, 12);
    const subDay = pseudoRnd(seed + i + 500, 1, 28);

    // Some get partial/redeemed
    const statusRoll = pseudoRnd(seed + i + 600, 1, 20);
    const status: Shareholder['status'] = i < 10 ? 'ACTIVE' : statusRoll <= 1 ? 'REDEEMED' : statusRoll <= 3 ? 'PARTIAL_REDEEM' : 'ACTIVE';

    return {
      id: `${fundId}-${month}-SH${(i + 1).toString().padStart(4, '0')}`,
      fundId,
      importMonth: month,
      shareholderId: `${fundId}-${(seed + i + 1000).toString().padStart(6, '0')}`,
      shareholderName: name,
      shareholderType: isOrg ? 'ORGANIZATION' : 'INDIVIDUAL',
      idNumber: isOrg ? genMST(i) : genCCCD(i),
      address: `${STREETS[i % STREETS.length]}, ${PROVINCES[i % PROVINCES.length]}`,
      unitsHeld: status === 'REDEEMED' ? 0 : units,
      ownershipPercent: status === 'REDEEMED' ? 0 : ownershipPercent,
      navValue: status === 'REDEEMED' ? 0 : units * navPerUnit,
      subscriptionDate: `${subYear}-${pad2(subMonth)}-${pad2(subDay)}`,
      status,
    };
  });
}

// ─── Generate 12 months of data ──────────────────────────────────────────────
function genMonths(from: string, count: number): string[] {
  const [y, m] = from.split('-').map(Number);
  const months: string[] = [];
  for (let i = 0; i < count; i++) {
    const d = new Date(y, m - 1 + i, 1);
    months.push(`${d.getFullYear()}-${pad2(d.getMonth() + 1)}`);
  }
  return months;
}

const MONTHS_12 = genMonths('2025-03', 12); // 2025-03 .. 2026-02
const LATEST_MONTH = '2026-02';
const CURRENT_MONTH = '2026-03'; // not imported yet (triggers reminder)

// Build mock shareholders: PIF 38 holders, POF 45 holders
export const MOCK_SHAREHOLDERS_PIF: Shareholder[] = buildShareholders('PIF', LATEST_MONTH, 38, 1);
export const MOCK_SHAREHOLDERS_POF: Shareholder[] = buildShareholders('POF', LATEST_MONTH, 45, 7);

// Previous month for comparison
export const MOCK_SHAREHOLDERS_PIF_PREV: Shareholder[] = buildShareholders('PIF', '2026-01', 35, 1);
export const MOCK_SHAREHOLDERS_POF_PREV: Shareholder[] = buildShareholders('POF', '2026-01', 43, 7);

export const MOCK_SHAREHOLDERS_BY_FUND: Record<string, Shareholder[]> = {
  PIF: MOCK_SHAREHOLDERS_PIF,
  POF: MOCK_SHAREHOLDERS_POF,
};

export const MOCK_SHAREHOLDERS_PREV_BY_FUND: Record<string, Shareholder[]> = {
  PIF: MOCK_SHAREHOLDERS_PIF_PREV,
  POF: MOCK_SHAREHOLDERS_POF_PREV,
};

// ─── Monthly trend data (12 months) ──────────────────────────────────────────
export const MONTHLY_TREND: Record<string, Array<{
  month: string; total: number; newIn: number; redeemed: number;
  top3Pct: number; top5Pct: number; top10Pct: number;
}>> = {
  PIF: MONTHS_12.map((m, i) => ({
    month: m,
    total: 30 + i + pseudoRnd(i + 10, 0, 3),
    newIn: pseudoRnd(i + 20, 1, 5),
    redeemed: pseudoRnd(i + 30, 0, 2),
    top3Pct: 42 - i * 0.3 + pseudoRnd(i + 40, 0, 2),
    top5Pct: 55 - i * 0.2 + pseudoRnd(i + 50, 0, 2),
    top10Pct: 70 - i * 0.2 + pseudoRnd(i + 60, 0, 2),
  })),
  POF: MONTHS_12.map((m, i) => ({
    month: m,
    total: 38 + i + pseudoRnd(i + 11, 0, 4),
    newIn: pseudoRnd(i + 21, 1, 6),
    redeemed: pseudoRnd(i + 31, 0, 2),
    top3Pct: 39 - i * 0.25 + pseudoRnd(i + 41, 0, 2),
    top5Pct: 52 - i * 0.2  + pseudoRnd(i + 51, 0, 2),
    top10Pct: 68 - i * 0.15 + pseudoRnd(i + 61, 0, 2),
  })),
};

// ─── Size distribution buckets ────────────────────────────────────────────────
export function buildSizeBuckets(shareholders: Shareholder[]) {
  const buckets = [
    { label: '<100 triệu',     min: 0,              max: 100_000_000,     count: 0 },
    { label: '100–500 triệu',  min: 100_000_000,    max: 500_000_000,     count: 0 },
    { label: '500tr–1 tỷ',     min: 500_000_000,    max: 1_000_000_000,   count: 0 },
    { label: '1–5 tỷ',         min: 1_000_000_000,  max: 5_000_000_000,   count: 0 },
    { label: '>5 tỷ',          min: 5_000_000_000,  max: Infinity,        count: 0 },
  ];
  shareholders.filter(s => s.status !== 'REDEEMED').forEach(s => {
    const b = buckets.find(b => s.navValue >= b.min && s.navValue < b.max);
    if (b) b.count++;
  });
  return buckets;
}

// ─── Import records ───────────────────────────────────────────────────────────
export const MOCK_IMPORT_RECORDS: ShareholderImportRecord[] = [
  {
    id: 'IMP-2026-02-PIF',
    fundId: 'PIF', importMonth: '2026-02',
    importedAt: '2026-02-04T09:30:00',
    importedBy: 'Nguyễn Thị Hà',
    totalShareholders: 38, totalUnits: FUND_TOTAL_UNITS.PIF,
    totalNAV: FUND_TOTAL_UNITS.PIF * FUND_NAV_PER_UNIT.PIF,
    status: 'CONFIRMED', errors: [],
  },
  {
    id: 'IMP-2026-02-POF',
    fundId: 'POF', importMonth: '2026-02',
    importedAt: '2026-02-04T10:15:00',
    importedBy: 'Nguyễn Thị Hà',
    totalShareholders: 45, totalUnits: FUND_TOTAL_UNITS.POF,
    totalNAV: FUND_TOTAL_UNITS.POF * FUND_NAV_PER_UNIT.POF,
    status: 'CONFIRMED', errors: [],
  },
  {
    id: 'IMP-2026-01-PIF',
    fundId: 'PIF', importMonth: '2026-01',
    importedAt: '2026-01-05T08:45:00',
    importedBy: 'Trần Văn Bình',
    totalShareholders: 35, totalUnits: FUND_TOTAL_UNITS.PIF,
    totalNAV: FUND_TOTAL_UNITS.PIF * FUND_NAV_PER_UNIT.PIF * 0.998,
    status: 'CONFIRMED', errors: [],
  },
];

// ─── Simulated Excel parse result ────────────────────────────────────────────
export const MOCK_EXCEL_PREVIEW = Array.from({ length: 10 }, (_, i) => ({
  'Mã CĐ': `PIF-${(i + 1000).toString().padStart(6, '0')}`,
  'Tên cổ đông': i < ORGANIZATION_NAMES.length ? ORGANIZATION_NAMES[i] : INDIVIDUAL_NAMES[i],
  'Loại': i < ORGANIZATION_NAMES.length ? 'Tổ chức' : 'Cá nhân',
  'CCCD/MST': i < ORGANIZATION_NAMES.length ? genMST(i) : genCCCD(i),
  'Địa chỉ': `${STREETS[i % STREETS.length]}, ${PROVINCES[i % PROVINCES.length]}`,
  'Số CCQ': (pseudoRnd(i + 1, 500_000, 15_000_000)).toLocaleString('vi-VN'),
  'Ngày đăng ký': `${pseudoRnd(i + 60, 1, 28)}/0${pseudoRnd(i, 1, 9)}/202${pseudoRnd(i, 0, 4)}`,
}));

export const MOCK_IMPORT_ERRORS = [
  { row: 47, field: 'Mã CĐ', message: 'Mã cổ đông trùng lặp với dòng 12', severity: 'ERROR' as const },
  { row: 89, field: 'Địa chỉ', message: 'Thiếu địa chỉ', severity: 'WARNING' as const },
  { row: 112, field: 'Địa chỉ', message: 'Thiếu địa chỉ', severity: 'WARNING' as const },
  { row: 201, field: 'Địa chỉ', message: 'Địa chỉ không đầy đủ (thiếu tỉnh/thành)', severity: 'WARNING' as const },
];

// ─── Shareholder monthly history (for detail drawer) ─────────────────────────
export function buildMonthlyHistory(sh: Shareholder) {
  return MONTHS_12.slice(-8).map((m, i) => {
    const base = sh.unitsHeld;
    const delta = pseudoRnd(i * 7 + sh.shareholderId.charCodeAt(4), -50_000, 80_000);
    const units = Math.max(0, base + delta * (8 - i) * 0.1);
    return { month: m, units: Math.round(units) };
  });
}

export function buildTxHistory(sh: Shareholder) {
  return [
    { date: '2025-08-15', type: 'Mua', units: 500_000,   navPerUnit: 11_800, value: 5_900_000_000 },
    { date: '2025-11-03', type: 'Mua', units: 300_000,   navPerUnit: 12_100, value: 3_630_000_000 },
    { date: '2026-01-20', type: 'Bán', units: -100_000,  navPerUnit: 12_350, value: -1_235_000_000 },
    { date: '2026-02-10', type: 'Cổ tức', units: 0,      navPerUnit: 12_450, value: 180_000_000 },
  ].filter(() => sh.status !== 'REDEEMED' || true);
}

export const CURRENT_MONTH_STR = CURRENT_MONTH;
export const LATEST_MONTH_STR  = LATEST_MONTH;
