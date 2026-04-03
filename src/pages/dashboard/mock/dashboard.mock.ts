// ─── PVI AM Dashboard — Mock Data ─────────────────────────────────────────────

// ── Funds ─────────────────────────────────────────────────────────────────────
export const MOCK_FUNDS = [
  { id: 'PIF', name: 'Quỹ Đầu Tư PVI (PIF)', type: 'INTERNAL' },
  { id: 'POF', name: 'Quỹ Cơ Hội PVI (POF)', type: 'INTERNAL' },
  { id: 'GTF', name: 'Ủy Thác Tăng Trưởng (GTF)', type: 'DELEGATED' },
  { id: 'BAF', name: 'Quỹ Cân Bằng (BAF)', type: 'OPEN_ENDED' },
];

// ── KPIs ──────────────────────────────────────────────────────────────────────
export const MOCK_KPI: Record<string, {
  totalAUM: number; aumChangePct: number;
  navToday: number; navPerUnit: number; navChangePct: number;
  ytdReturn: number; complianceAlerts: number;
}> = {
  PIF: { totalAUM: 2_450_000_000_000, aumChangePct: 1.23, navToday: 2_448_650_000_000, navPerUnit: 12_450, navChangePct: 0.08, ytdReturn: 7.84, complianceAlerts: 2 },
  POF: { totalAUM: 1_320_000_000_000, aumChangePct: -0.41, navToday: 1_319_200_000_000, navPerUnit: 10_890, navChangePct: -0.06, ytdReturn: 4.12, complianceAlerts: 0 },
  GTF: { totalAUM: 850_000_000_000, aumChangePct: 0.87, navToday: 849_500_000_000, navPerUnit: 11_200, navChangePct: 0.05, ytdReturn: 6.31, complianceAlerts: 1 },
  BAF: { totalAUM: 540_000_000_000, aumChangePct: 2.11, navToday: 540_200_000_000, navPerUnit: 13_680, navChangePct: 0.15, ytdReturn: 9.47, complianceAlerts: 3 },
};

// ── Asset Allocation ──────────────────────────────────────────────────────────
export const MOCK_ALLOCATION: Record<string, { name: string; value: number; color: string }[]> = {
  PIF: [
    { name: 'Trái phiếu', value: 65, color: '#193665' },
    { name: 'CCTG', value: 20, color: '#52c41a' },
    { name: 'Cổ phiếu', value: 15, color: '#fa8c16' },
  ],
  POF: [
    { name: 'Trái phiếu', value: 50, color: '#193665' },
    { name: 'CCTG', value: 25, color: '#52c41a' },
    { name: 'Cổ phiếu', value: 25, color: '#fa8c16' },
  ],
  GTF: [
    { name: 'Trái phiếu', value: 75, color: '#193665' },
    { name: 'CCTG', value: 20, color: '#52c41a' },
    { name: 'Cổ phiếu', value: 5, color: '#fa8c16' },
  ],
  BAF: [
    { name: 'Trái phiếu', value: 45, color: '#193665' },
    { name: 'CCTG', value: 15, color: '#52c41a' },
    { name: 'Cổ phiếu', value: 40, color: '#fa8c16' },
  ],
};

// ── NAV History (12 months) ───────────────────────────────────────────────────
const navBase: Record<string, number> = { PIF: 11_520, POF: 10_512, GTF: 10_690, BAF: 12_620 };
const ytdBasis: Record<string, number> = { PIF: 11_520, POF: 10_512, GTF: 10_690, BAF: 12_620 };
const months = ['T4/25', 'T5/25', 'T6/25', 'T7/25', 'T8/25', 'T9/25', 'T10/25', 'T11/25', 'T12/25', 'T1/26', 'T2/26', 'T3/26'];
const growthSeeds: Record<string, number[]> = {
  PIF: [0.6, 0.4, 0.7, 0.5, 0.3, 0.8, 0.6, 0.5, 0.4, 0.7, 0.9, 0.8],
  POF: [0.3, -0.2, 0.4, 0.2, 0.5, 0.3, -0.1, 0.4, 0.3, 0.2, 0.5, 0.4],
  GTF: [0.4, 0.5, 0.3, 0.6, 0.4, 0.5, 0.3, 0.4, 0.5, 0.6, 0.4, 0.5],
  BAF: [0.7, 0.5, 0.9, 0.6, 0.4, 1.1, 0.8, 0.6, 0.5, 0.9, 1.2, 1.0],
};

export const MOCK_NAV_HISTORY: Record<string, { month: string; nav: number; navPerUnit: number }[]> = {};
for (const [fundId, base] of Object.entries(navBase)) {
  let nav = base;
  MOCK_NAV_HISTORY[fundId] = months.map((month, i) => {
    nav = nav * (1 + growthSeeds[fundId][i] / 100);
    return {
      month,
      nav: Math.round((nav / ytdBasis[fundId]) * 2_450_000_000_000 / 100) * 100,
      navPerUnit: Math.round(nav),
    };
  });
}

// ── Top 10 Holdings ───────────────────────────────────────────────────────────
export const MOCK_TOP_HOLDINGS: Record<string, { name: string; type: string; value: number }[]> = {
  PIF: [
    { name: 'VCB.BOND.2026', type: 'Trái phiếu', value: 245_000_000_000 },
    { name: 'BIDV.BOND.2027', type: 'Trái phiếu', value: 198_000_000_000 },
    { name: 'CTG.BOND.2026', type: 'Trái phiếu', value: 175_000_000_000 },
    { name: 'Vietinbank CCTG', type: 'CCTG', value: 150_000_000_000 },
    { name: 'TCB.BOND.2028', type: 'Trái phiếu', value: 142_000_000_000 },
    { name: 'VIC', type: 'Cổ phiếu', value: 128_000_000_000 },
    { name: 'BIDV CCTG 6T', type: 'CCTG', value: 120_000_000_000 },
    { name: 'MBB.BOND.2027', type: 'Trái phiếu', value: 115_000_000_000 },
    { name: 'VHM', type: 'Cổ phiếu', value: 98_000_000_000 },
    { name: 'VPB.BOND.2026', type: 'Trái phiếu', value: 87_000_000_000 },
  ],
  POF: [
    { name: 'MBB.BOND.2027', type: 'Trái phiếu', value: 135_000_000_000 },
    { name: 'BIDV CCTG 12T', type: 'CCTG', value: 120_000_000_000 },
    { name: 'VPB.BOND.2026', type: 'Trái phiếu', value: 98_000_000_000 },
    { name: 'TCB', type: 'Cổ phiếu', value: 92_000_000_000 },
    { name: 'ACB CCTG 9T', type: 'CCTG', value: 85_000_000_000 },
    { name: 'NVL.BOND.2027', type: 'Trái phiếu', value: 78_000_000_000 },
    { name: 'MBB', type: 'Cổ phiếu', value: 72_000_000_000 },
    { name: 'MSN.BOND.2026', type: 'Trái phiếu', value: 65_000_000_000 },
    { name: 'VCB', type: 'Cổ phiếu', value: 58_000_000_000 },
    { name: 'LPB CCTG 6T', type: 'CCTG', value: 52_000_000_000 },
  ],
  GTF: [
    { name: 'VCB.BOND.2028', type: 'Trái phiếu', value: 165_000_000_000 },
    { name: 'CTG.BOND.2027', type: 'Trái phiếu', value: 148_000_000_000 },
    { name: 'BIDV CCTG 12T', type: 'CCTG', value: 125_000_000_000 },
    { name: 'BIDV.BOND.2028', type: 'Trái phiếu', value: 118_000_000_000 },
    { name: 'MBB.BOND.2026', type: 'Trái phiếu', value: 95_000_000_000 },
    { name: 'Vietcombank CCTG', type: 'CCTG', value: 88_000_000_000 },
    { name: 'VCB', type: 'Cổ phiếu', value: 35_000_000_000 },
    { name: 'MSB CCTG 6T', type: 'CCTG', value: 32_000_000_000 },
    { name: 'VHM', type: 'Cổ phiếu', value: 25_000_000_000 },
    { name: 'TCB.BOND.2027', type: 'Trái phiếu', value: 22_000_000_000 },
  ],
  BAF: [
    { name: 'VIC', type: 'Cổ phiếu', value: 62_000_000_000 },
    { name: 'VHM', type: 'Cổ phiếu', value: 55_000_000_000 },
    { name: 'TCB', type: 'Cổ phiếu', value: 48_000_000_000 },
    { name: 'VCB.BOND.2026', type: 'Trái phiếu', value: 45_000_000_000 },
    { name: 'MBB', type: 'Cổ phiếu', value: 42_000_000_000 },
    { name: 'ACB CCTG 6T', type: 'CCTG', value: 38_000_000_000 },
    { name: 'CTG.BOND.2027', type: 'Trái phiếu', value: 35_000_000_000 },
    { name: 'VPB', type: 'Cổ phiếu', value: 32_000_000_000 },
    { name: 'BIDV CCTG 3T', type: 'CCTG', value: 28_000_000_000 },
    { name: 'MSN', type: 'Cổ phiếu', value: 25_000_000_000 },
  ],
};

// ── Cash Flow Projection (6 months) ──────────────────────────────────────────
export const MOCK_CASH_FLOW = [
  { month: 'T4/26', inflow: 185, outflow: -120 },
  { month: 'T5/26', inflow: 210, outflow: -95 },
  { month: 'T6/26', inflow: 340, outflow: -240 },   // large maturity
  { month: 'T7/26', inflow: 125, outflow: -85 },
  { month: 'T8/26', inflow: 165, outflow: -110 },
  { month: 'T9/26', inflow: 280, outflow: -180 },
];

// ── BOND TAB ──────────────────────────────────────────────────────────────────

export const MOCK_BOND_DURATION = [
  { bucket: '< 1 năm', count: 5, value: 185 },
  { bucket: '1–2 năm', count: 12, value: 420 },
  { bucket: '2–3 năm', count: 8, value: 295 },
  { bucket: '3–5 năm', count: 15, value: 548 },
  { bucket: '> 5 năm', count: 6, value: 157 },
];

export const MOCK_ISSUER_TREEMAP = [
  { name: 'VCB', size: 245, fill: '#193665' },
  { name: 'BIDV', size: 198, fill: '#4096ff' },
  { name: 'CTG', size: 175, fill: '#69b1ff' },
  { name: 'TCB', size: 142, fill: '#91caff' },
  { name: 'MBB', size: 115, fill: '#bae0ff' },
  { name: 'VPB', size: 87, fill: '#0958d9' },
  { name: 'ACB', size: 74, fill: '#003eb3' },
  { name: 'NVL', size: 62, fill: '#193665' },
  { name: 'VIC', size: 55, fill: '#4096ff' },
  { name: 'MSN', size: 48, fill: '#69b1ff' },
  { name: 'LPB', size: 38, fill: '#91caff' },
  { name: 'VIB', size: 32, fill: '#bae0ff' },
];

export const MOCK_COUPON_HISTOGRAM = [
  { range: '8–9%', count: 3 },
  { range: '9–10%', count: 8 },
  { range: '10–11%', count: 12 },
  { range: '11–12%', count: 9 },
  { range: '> 12%', count: 4 },
];

export const MOCK_BOND_TYPE = [
  { name: 'Niêm yết (Listed)', value: 35, color: '#193665' },
  { name: 'OTC', value: 65, color: '#fa8c16' },
];

export const MOCK_YTM_VS_BENCHMARK = months.map((month, i) => ({
  month,
  portfolio: parseFloat((9.8 + i * 0.05 + (i % 3 === 0 ? -0.2 : 0.1)).toFixed(2)),
  benchmark: parseFloat((7.5 + i * 0.04).toFixed(2)),
}));

export const MOCK_UNREALIZED_PNL = [
  { name: 'VCB.2026', pnl: 12.4, type: 'bank' },
  { name: 'BIDV.2027', pnl: -3.2, type: 'bank' },
  { name: 'CTG.2026', pnl: 8.7, type: 'bank' },
  { name: 'TCB.2028', pnl: -1.8, type: 'bank' },
  { name: 'MBB.2027', pnl: 5.3, type: 'bank' },
  { name: 'VPB.2026', pnl: -4.1, type: 'bank' },
  { name: 'ACB.2027', pnl: 2.9, type: 'bank' },
  { name: 'NVL.2027', pnl: -7.6, type: 'realestate' },
  { name: 'VIC.2028', pnl: 3.4, type: 'realestate' },
  { name: 'MSN.2026', pnl: 6.1, type: 'consumer' },
];

const accrualBase = 4_850_000_000;
export const MOCK_ACCRUED_INTEREST = Array.from({ length: 30 }, (_, i) => ({
  day: `${i + 3}/3`,
  value: Math.round(accrualBase + i * 38_000_000 + (i % 5 === 0 ? 120_000_000 : 0)),
}));

export const MOCK_MTM_TREND = months.map((month, i) => ({
  month,
  mtm: Math.round(1_580_000_000_000 + i * 18_000_000_000 + (i % 4 === 0 ? -25_000_000_000 : 0)),
}));

export const MOCK_MATURITY_PROFILE = [
  { month: 'T4/26', principal: 125, interest: 18 },
  { month: 'T5/26', principal: 80, interest: 22 },
  { month: 'T6/26', principal: 240, interest: 31 },
  { month: 'T7/26', principal: 60, interest: 15 },
  { month: 'T8/26', principal: 95, interest: 19 },
  { month: 'T9/26', principal: 180, interest: 24 },
  { month: 'T10/26', principal: 110, interest: 17 },
  { month: 'T11/26', principal: 75, interest: 20 },
  { month: 'T12/26', principal: 290, interest: 28 },
  { month: 'T1/27', principal: 50, interest: 12 },
  { month: 'T2/27', principal: 140, interest: 21 },
  { month: 'T3/27', principal: 85, interest: 16 },
  { month: 'T4/27', principal: 165, interest: 25 },
  { month: 'T5/27', principal: 70, interest: 14 },
  { month: 'T6/27', principal: 200, interest: 30 },
  { month: 'T7/27', principal: 45, interest: 11 },
  { month: 'T8/27', principal: 120, interest: 18 },
  { month: 'T9/27', principal: 95, interest: 16 },
  { month: 'T10/27', principal: 155, interest: 22 },
  { month: 'T11/27', principal: 60, interest: 13 },
  { month: 'T12/27', principal: 310, interest: 35 },
  { month: 'T1/28', principal: 40, interest: 10 },
  { month: 'T2/28', principal: 90, interest: 15 },
  { month: 'T3/28', principal: 130, interest: 19 },
];

export const MOCK_COUPON_CALENDAR = months.map((month, i) => ({
  month,
  coupon: Math.round((28 + i * 1.5 + (i % 3 === 0 ? 8 : 0)) * 10) / 10,
}));

export const MOCK_CF_WATERFALL = [
  { name: 'Số dư đầu kỳ', value: 320, running: 320, type: 'start' },
  { name: 'Thu gốc T4', value: 125, running: 445, type: 'in' },
  { name: 'Thu lãi T4', value: 18, running: 463, type: 'in' },
  { name: 'Tái đầu tư T4', value: -180, running: 283, type: 'out' },
  { name: 'Thu gốc T5', value: 80, running: 363, type: 'in' },
  { name: 'Thu lãi T5', value: 22, running: 385, type: 'in' },
  { name: 'Tái đầu tư T5', value: -95, running: 290, type: 'out' },
  { name: 'Số dư cuối kỳ', value: 290, running: 290, type: 'end' },
];

// ── STOCK TAB ─────────────────────────────────────────────────────────────────

export const MOCK_STOCK_PERFORMANCE = months.map((month, i) => {
  const vnindex = parseFloat((100 + i * 1.8 + (i % 4 === 1 ? -3 : 0) + (i % 5 === 2 ? 2.5 : 0)).toFixed(2));
  return {
    month,
    portfolio: parseFloat((100 + i * 2.1 + (i % 4 === 1 ? -2.5 : 0) + (i % 5 === 2 ? 3.2 : 0)).toFixed(2)),
    vnindex,
  };
});

export const MOCK_SECTOR_ALLOCATION = [
  { name: 'Tài chính', value: 40, color: '#193665' },
  { name: 'Bất động sản', value: 25, color: '#fa8c16' },
  { name: 'Hàng tiêu dùng', value: 15, color: '#52c41a' },
  { name: 'Năng lượng', value: 10, color: '#722ed1' },
  { name: 'Khác', value: 10, color: '#eb2f96' },
];

export const MOCK_STOCK_HOLDINGS = [
  { name: 'VIC', value: 128 },
  { name: 'VHM', value: 98 },
  { name: 'TCB', value: 87 },
  { name: 'MBB', value: 75 },
  { name: 'VCB', value: 68 },
  { name: 'VPB', value: 52 },
  { name: 'ACB', value: 45 },
  { name: 'MSN', value: 38 },
  { name: 'GAS', value: 32 },
  { name: 'PLX', value: 25 },
];

export const MOCK_DAILY_PNL = Array.from({ length: 30 }, (_, i) => {
  const date = new Date(2026, 2, i + 1);
  const pnl = parseFloat((Math.random() * 6 - 2.5).toFixed(2));
  return {
    day: `${date.getDate()}/${date.getMonth() + 1}`,
    pnl,
  };
});

export const MOCK_BETA_SCATTER = [
  { name: 'VIC', beta: 1.24, weight: 17.2 },
  { name: 'VHM', beta: 1.18, weight: 13.1 },
  { name: 'TCB', beta: 1.35, weight: 11.6 },
  { name: 'MBB', beta: 1.28, weight: 10.0 },
  { name: 'VCB', beta: 0.92, weight: 9.1 },
  { name: 'VPB', beta: 1.42, weight: 7.0 },
  { name: 'ACB', beta: 1.15, weight: 6.0 },
  { name: 'MSN', beta: 0.78, weight: 5.1 },
  { name: 'GAS', beta: 0.65, weight: 4.3 },
  { name: 'PLX', beta: 0.72, weight: 3.3 },
  { name: 'VNM', beta: 0.58, weight: 3.0 },
  { name: 'SAB', beta: 0.45, weight: 2.5 },
];

// ── CCTG TAB ──────────────────────────────────────────────────────────────────

export const MOCK_CCTG_MATURITY = [
  { month: 'T4/26', amount: 80 },
  { month: 'T5/26', amount: 50 },
  { month: 'T6/26', amount: 120 },
  { month: 'T7/26', amount: 30 },
  { month: 'T8/26', amount: 70 },
  { month: 'T9/26', amount: 95 },
  { month: 'T10/26', amount: 45 },
  { month: 'T11/26', amount: 60 },
  { month: 'T12/26', amount: 110 },
  { month: 'T1/27', amount: 25 },
  { month: 'T2/27', amount: 40 },
  { month: 'T3/27', amount: 75 },
];

export const MOCK_BANK_CONCENTRATION = [
  { name: 'Vietinbank', value: 30, color: '#193665', amount: 147 },
  { name: 'BIDV', value: 25, color: '#4096ff', amount: 122 },
  { name: 'Vietcombank', value: 20, color: '#52c41a', amount: 98 },
  { name: 'MB Bank', value: 15, color: '#fa8c16', amount: 73 },
  { name: 'VPBank', value: 10, color: '#722ed1', amount: 49 },
];

export const MOCK_INTEREST_RATE = [
  { bank: 'Vietinbank', rate: 5.8, benchmark: 5.0 },
  { bank: 'BIDV', rate: 5.7, benchmark: 5.0 },
  { bank: 'Vietcombank', rate: 5.6, benchmark: 5.0 },
  { bank: 'MB Bank', rate: 6.1, benchmark: 5.0 },
  { bank: 'VPBank', rate: 6.4, benchmark: 5.0 },
  { bank: 'ACB', rate: 6.2, benchmark: 5.0 },
  { bank: 'Trung bình', rate: 5.97, benchmark: 5.0 },
];

export const MOCK_CCTG_LIQUIDITY = [
  { month: 'T4/26', amount: 80, count: 3, cumulative: 80 },
  { month: 'T5/26', amount: 50, count: 2, cumulative: 130 },
  { month: 'T6/26', amount: 120, count: 5, cumulative: 250 },
  { month: 'T7/26', amount: 30, count: 1, cumulative: 280 },
  { month: 'T8/26', amount: 70, count: 3, cumulative: 350 },
  { month: 'T9/26', amount: 95, count: 4, cumulative: 445 },
  { month: 'T10/26', amount: 45, count: 2, cumulative: 490 },
  { month: 'T11/26', amount: 60, count: 3, cumulative: 550 },
  { month: 'T12/26', amount: 110, count: 4, cumulative: 660 },
  { month: 'T1/27', amount: 25, count: 1, cumulative: 685 },
  { month: 'T2/27', amount: 40, count: 2, cumulative: 725 },
  { month: 'T3/27', amount: 75, count: 3, cumulative: 800 },
];
