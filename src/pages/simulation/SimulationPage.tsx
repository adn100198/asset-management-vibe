import React, { useState, useMemo } from 'react';
import {
  Row, Col, Card, Select, Tabs, Button, InputNumber, Typography,
  Space, Statistic, Alert, Table, Tag, Divider, Radio, message,
  Progress, Segmented, Tooltip, Badge,
} from 'antd';
import type { TableColumnsType } from 'antd';
import {
  PieChart, Pie, Cell, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip, Legend, ResponsiveContainer,
} from 'recharts';
import {
  ThunderboltOutlined, ExperimentOutlined, BarChartOutlined,
  ArrowUpOutlined, ArrowDownOutlined, CheckCircleOutlined, WarningOutlined,
  PlusOutlined, TrophyOutlined, PlayCircleOutlined, SwapOutlined,
  DeleteOutlined, StopOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { MOCK_BONDS, MOCK_CCTG_LIST, MOCK_STOCKS } from '../portfolio/mock/portfolio.mock';

const { Text, Title } = Typography;

// ─── Colour tokens ─────────────────────────────────────────────────────────────
const C = {
  navy:   '#193665',
  red:    '#E32026',
  green:  '#52c41a',
  orange: '#fa8c16',
  sky:    '#0ea5e9',
  violet: '#8b5cf6',
  teal:   '#14b8a6',
  amber:  '#f59e0b',
};

const PIE_COLORS = [C.navy, C.sky, C.violet, C.teal];

// ─── Fund portfolio baselines ──────────────────────────────────────────────────
interface FundBaseline {
  label: string;
  nav: number;
  bondMV: number;
  cctgMV: number;
  stockMV: number;
  cashMV: number;
  duration: number;    // weighted avg modified duration
  ytm: number;         // portfolio YTM
  avgBeta: number;     // equity beta
  var95Pct: number;    // 1-day 95% VaR as % of NAV
  cctgAvgRate: number;
}

const FUND_BASELINES: Record<string, FundBaseline> = {
  PIF: {
    label: 'PVI Income Fund (PIF)',
    nav:      1_364_500_000_000,
    bondMV:   845_990_000_000,
    cctgMV:   409_350_000_000,
    stockMV:  0,
    cashMV:   109_160_000_000,
    duration: 2.42, ytm: 0.0952, avgBeta: 0,
    var95Pct: 0.72, cctgAvgRate: 0.058,
  },
  POF: {
    label: 'PVI Opportunities Fund (POF)',
    nav:      2_100_000_000_000,
    bondMV:   945_000_000_000,
    cctgMV:   420_000_000_000,
    stockMV:  630_000_000_000,
    cashMV:   105_000_000_000,
    duration: 1.68, ytm: 0.088, avgBeta: 1.18,
    var95Pct: 1.85, cctgAvgRate: 0.056,
  },
  GTF: {
    label: 'PVI Growth Fund (GTF)',
    nav:      870_000_000_000,
    bondMV:   191_400_000_000,
    cctgMV:   87_000_000_000,
    stockMV:  539_400_000_000,
    cashMV:   52_200_000_000,
    duration: 0.88, ytm: 0.078, avgBeta: 1.22,
    var95Pct: 3.20, cctgAvgRate: 0.058,
  },
  BAF: {
    label: 'PVI Balanced Advantage Fund (BAF)',
    nav:      450_000_000_000,
    bondMV:   171_000_000_000,
    cctgMV:   81_000_000_000,
    stockMV:  171_000_000_000,
    cashMV:   27_000_000_000,
    duration: 1.42, ytm: 0.086, avgBeta: 1.15,
    var95Pct: 2.10, cctgAvgRate: 0.057,
  },
};

const BOND_OPTS = MOCK_BONDS.map(b => ({
  value: b.code, label: `${b.code} (${b.issuer})`,
  duration: b.duration, price: b.currentPrice, rate: b.couponRate,
}));
const CCTG_OPTS = MOCK_CCTG_LIST.map(c => ({
  value: c.code, label: `${c.code} (${c.bankName})`,
  duration: 0.25, price: c.faceValue, rate: c.rate,
}));
const STOCK_OPTS = MOCK_STOCKS.map(s => ({
  value: s.ticker, label: `${s.ticker} (${s.company})`,
  duration: 0, price: s.currentPrice, rate: 0,
}));

type AssetClass = 'BOND' | 'CCTG' | 'STOCK';
const ASSET_OPTS: Record<AssetClass, typeof BOND_OPTS> = {
  BOND: BOND_OPTS, CCTG: CCTG_OPTS, STOCK: STOCK_OPTS,
};

// ─── Formatters ────────────────────────────────────────────────────────────────
const fmtTy  = (v: number) => `${(v / 1e9).toFixed(2)} tỷ`;
const fmtPct = (v: number) => `${v >= 0 ? '+' : ''}${v.toFixed(3)}%`;
const fmtPct2 = (v: number) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}%`;
const deltaColor = (v: number, inverted = false) =>
  v === 0 ? '#888' : (inverted ? v < 0 : v > 0) ? C.green : C.red;

// ────────────────────────────────────────────────────────────────────────────────
// PVIAM-32: What-if simulation engine
// ────────────────────────────────────────────────────────────────────────────────
interface WhatIfInput {
  action: 'BUY' | 'SELL' | 'SWAP';
  assetClass: AssetClass;
  assetCode: string;
  quantity: number;
  price: number;
  fromClass?: AssetClass;
  fromCode?: string;
  fromQty?: number;
  fromPrice?: number;
}

interface ComplianceRow { rule: string; before: string; after: string; limit: string; status: 'OK' | 'WARN' | 'BLOCK'; }

interface WhatIfResult {
  navImpact: number; navImpactPct: number;
  durationBefore: number; durationAfter: number; durationDelta: number;
  cashImpact: number;
  bondMVBefore: number; bondMVAfter: number;
  cctgMVBefore: number; cctgMVAfter: number;
  stockMVBefore: number; stockMVAfter: number;
  cashBefore: number; cashAfter: number;
  navBefore: number; navAfter: number;
  compliance: ComplianceRow[];
}

function runWhatIf(fund: FundBaseline, inp: WhatIfInput): WhatIfResult {
  const tradeValue = inp.quantity * inp.price;
  const assetDuration = inp.assetClass === 'BOND'
    ? (BOND_OPTS.find(b => b.value === inp.assetCode)?.duration ?? 2)
    : inp.assetClass === 'CCTG' ? 0.25 : 0;

  let bMV = fund.bondMV, cMV = fund.cctgMV, sMV = fund.stockMV, cash = fund.cashMV;

  if (inp.action === 'BUY') {
    if (inp.assetClass === 'BOND')  bMV  += tradeValue;
    else if (inp.assetClass === 'CCTG') cMV += tradeValue;
    else sMV += tradeValue;
    cash -= tradeValue;
  } else if (inp.action === 'SELL') {
    if (inp.assetClass === 'BOND')  bMV  -= tradeValue;
    else if (inp.assetClass === 'CCTG') cMV -= tradeValue;
    else sMV -= tradeValue;
    cash += tradeValue;
  } else if (inp.action === 'SWAP' && inp.fromCode && inp.fromQty && inp.fromPrice) {
    const fromValue = inp.fromQty * inp.fromPrice;
    // Sell from
    if (inp.fromClass === 'BOND')  bMV  -= fromValue;
    else if (inp.fromClass === 'CCTG') cMV -= fromValue;
    else sMV -= fromValue;
    // Buy to
    if (inp.assetClass === 'BOND')  bMV  += tradeValue;
    else if (inp.assetClass === 'CCTG') cMV += tradeValue;
    else sMV += tradeValue;
    cash -= (tradeValue - fromValue);
  }

  const navAfter = bMV + cMV + sMV + cash;
  const navBefore = fund.nav;

  // Weighted average duration (bond+cctg only)
  const fixedMVBefore = fund.bondMV + fund.cctgMV;
  const fixedMVAfter  = bMV + cMV;
  const durBefore = fund.duration;
  const durContribBefore = fund.duration * fixedMVBefore;
  const durContribTrade  = assetDuration * (inp.action === 'SELL' ? -tradeValue : tradeValue);
  const durAfter = fixedMVAfter > 0 ? (durContribBefore + durContribTrade) / fixedMVAfter : 0;

  // Compliance
  const vcbBondMV    = bMV * 0.21; // approximate largest issuer
  const compliance: ComplianceRow[] = [
    {
      rule: 'TT98 §15 — Tối đa 1 tổ chức PH (Trái phiếu)',
      before: `${(fund.bondMV * 0.21 / navBefore * 100).toFixed(1)}%`,
      after:  `${(vcbBondMV / navAfter * 100).toFixed(1)}%`,
      limit: '25%',
      status: vcbBondMV / navAfter > 0.25 ? 'BLOCK' : vcbBondMV / navAfter > 0.22 ? 'WARN' : 'OK',
    },
    {
      rule: 'Tỷ lệ tiền mặt tối thiểu',
      before: `${(fund.cashMV / navBefore * 100).toFixed(1)}%`,
      after:  `${(cash / navAfter * 100).toFixed(1)}%`,
      limit: '3%',
      status: cash / navAfter < 0.03 ? 'BLOCK' : cash / navAfter < 0.05 ? 'WARN' : 'OK',
    },
    {
      rule: 'Tỷ lệ cổ phiếu tối đa',
      before: `${(fund.stockMV / navBefore * 100).toFixed(1)}%`,
      after:  `${(sMV / navAfter * 100).toFixed(1)}%`,
      limit: fund.stockMV === 0 ? '0%' : '60%',
      status: fund.stockMV === 0 && sMV > 0 ? 'BLOCK' : sMV / navAfter > 0.58 ? 'WARN' : 'OK',
    },
    {
      rule: 'CCTG tối đa 1 ngân hàng',
      before: `${(fund.cctgMV * 0.31 / navBefore * 100).toFixed(1)}%`,
      after:  `${(cMV * 0.31 / navAfter * 100).toFixed(1)}%`,
      limit: '20%',
      status: cMV * 0.31 / navAfter > 0.20 ? 'WARN' : 'OK',
    },
  ];

  return {
    navImpact: navAfter - navBefore, navImpactPct: (navAfter - navBefore) / navBefore * 100,
    durationBefore: durBefore, durationAfter: Math.max(0, durAfter), durationDelta: durAfter - durBefore,
    cashImpact: cash - fund.cashMV,
    bondMVBefore: fund.bondMV,  bondMVAfter: bMV,
    cctgMVBefore: fund.cctgMV,  cctgMVAfter: cMV,
    stockMVBefore: fund.stockMV, stockMVAfter: sMV,
    cashBefore: fund.cashMV, cashAfter: cash,
    navBefore, navAfter,
    compliance,
  };
}

// ────────────────────────────────────────────────────────────────────────────────
// PVIAM-33: Stress test engine
// ────────────────────────────────────────────────────────────────────────────────
interface StressScenario { id: string; label: string; rateDelta: number; equityDelta: number; spreadDelta: number; fxDelta: number; }

const STRESS_PRESETS: StressScenario[] = [
  { id: 'r1', label: 'Lãi suất +1%', rateDelta:  100, equityDelta:   0, spreadDelta: 20, fxDelta: 0 },
  { id: 'r2', label: 'Lãi suất +2%', rateDelta:  200, equityDelta:   0, spreadDelta: 40, fxDelta: 0 },
  { id: 'rm1',label: 'Lãi suất -1%', rateDelta: -100, equityDelta:   0, spreadDelta:-10, fxDelta: 0 },
  { id: 'e20',label: 'VN-Index -20%', rateDelta:  20, equityDelta: -20, spreadDelta: 50, fxDelta: 0 },
  { id: 'bad',label: 'Kịch bản xấu', rateDelta:  100, equityDelta: -15, spreadDelta: 80, fxDelta:-3 },
];

interface StressResult {
  bondImpact: number; cctgImpact: number; stockImpact: number; totalImpact: number;
  bondImpactPct: number; cctgImpactPct: number; stockImpactPct: number; totalImpactPct: number;
  newNav: number; durationAfter: number; var95After: number;
}

function runStress(fund: FundBaseline, s: StressScenario): StressResult {
  const modDur = fund.duration / (1 + fund.ytm);
  const rDp = s.rateDelta / 10000;
  const sDp = s.spreadDelta / 10000;
  const eDp = s.equityDelta / 100;

  const bondImpact  = -(modDur * (rDp + sDp)) * fund.bondMV;
  const cctgImpact  = -(0.20 * rDp)           * fund.cctgMV;
  const stockImpact = fund.avgBeta * eDp       * fund.stockMV;
  const totalImpact = bondImpact + cctgImpact + stockImpact;

  return {
    bondImpact, cctgImpact, stockImpact, totalImpact,
    bondImpactPct:  fund.bondMV  > 0 ? bondImpact  / fund.bondMV  * 100 : 0,
    cctgImpactPct:  fund.cctgMV  > 0 ? cctgImpact  / fund.cctgMV  * 100 : 0,
    stockImpactPct: fund.stockMV > 0 ? stockImpact / fund.stockMV * 100 : 0,
    totalImpactPct: totalImpact / fund.nav * 100,
    newNav: fund.nav + totalImpact,
    durationAfter: fund.duration + s.rateDelta * 0.001,
    var95After: Math.sqrt(Math.pow(fund.var95Pct, 2) + Math.pow(Math.abs(s.rateDelta) * 0.008, 2)),
  };
}

// ────────────────────────────────────────────────────────────────────────────────
// PVIAM-34: Projection engine
// ────────────────────────────────────────────────────────────────────────────────
function buildProjection(fund: FundBaseline, months: number) {
  const mBond = fund.bondMV * fund.ytm / 12;
  const mCctg = fund.cctgMV * fund.cctgAvgRate / 12;
  const mTotal = mBond + mCctg;

  const irr = (fund.ytm * fund.bondMV + fund.cctgAvgRate * fund.cctgMV) / (fund.bondMV + fund.cctgMV);

  const rows = Array.from({ length: months }, (_, i) => {
    const couponBonds = MOCK_BONDS.filter(b =>
      (new Date(b.maturityDate).getMonth() - new Date().getMonth() + 12) % 12 === i % 12
    );
    const couponCash = couponBonds.reduce((s, b) => s + b.faceValue * b.couponRate / 100 / 2, 0);
    return {
      period: `T+${i + 1}`,
      bondAccrued:  +(mBond  * (i + 1) / 1e9).toFixed(2),
      cctgAccrued:  +(mCctg  * (i + 1) / 1e9).toFixed(2),
      cumTotal:     +(mTotal * (i + 1) / 1e9).toFixed(2),
      monthlyCash:  +(mTotal / 1e9).toFixed(2),
      couponEvents: couponCash > 0 ? +(couponCash / 1e9 * 5).toFixed(0) : 0, // scaled for visibility
    };
  });

  const totalReturn = mTotal * months;
  const totalReturnPct = totalReturn / fund.nav * 100;

  return { rows, irr: irr * 100, totalReturn, totalReturnPct };
}

// ────────────────────────────────────────────────────────────────────────────────
// PVIAM-35: Comparison scenario store
// ────────────────────────────────────────────────────────────────────────────────
interface SimScenario {
  id: string;
  name: string;
  nav: number;
  duration: number;
  return1Y: number;   // %
  var95: number;      // %
  sharpe: number;
  compliant: boolean;
  tag: string;
}


// ═══════════════════════════════════════════════════════════════════════════════
// SUB-TAB: What-if (PVIAM-32)
// ═══════════════════════════════════════════════════════════════════════════════
const WhatIfTab: React.FC<{ fund: FundBaseline; fundId: string }> = ({ fund, fundId }) => {
  const navigate = useNavigate();
  const [action, setAction] = useState<'BUY' | 'SELL' | 'SWAP'>('BUY');
  const [assetClass, setAssetClass] = useState<AssetClass>('BOND');
  const [assetCode, setAssetCode] = useState<string>(BOND_OPTS[0].value);
  const [qty, setQty]     = useState<number>(500);
  const [price, setPrice] = useState<number>(100_000);
  const [fromClass, setFromClass] = useState<AssetClass>('BOND');
  const [fromCode, setFromCode]   = useState<string>(BOND_OPTS[0].value);
  const [fromQty, setFromQty]     = useState<number>(500);
  const [fromPrice, setFromPrice] = useState<number>(100_000);
  const [result, setResult] = useState<WhatIfResult | null>(null);
  const [simulating, setSimulating] = useState(false);

  const selectedAsset = ASSET_OPTS[assetClass].find(a => a.value === assetCode);

  const handleSimulate = () => {
    setSimulating(true);
    setTimeout(() => {
      const r = runWhatIf(fund, { action, assetClass, assetCode, quantity: qty, price,
        fromClass, fromCode, fromQty, fromPrice });
      setResult(r);
      setSimulating(false);
      message.success('Mô phỏng hoàn tất!');
    }, 800);
  };

  const PIE_BEFORE = result ? [
    { name: 'Trái phiếu', value: +(result.bondMVBefore  / 1e9).toFixed(0) },
    { name: 'CCTG',       value: +(result.cctgMVBefore  / 1e9).toFixed(0) },
    { name: 'Cổ phiếu',   value: +(result.stockMVBefore / 1e9).toFixed(0) },
    { name: 'Tiền mặt',   value: +(result.cashBefore    / 1e9).toFixed(0) },
  ].filter(d => d.value > 0) : [];

  const PIE_AFTER = result ? [
    { name: 'Trái phiếu', value: +(result.bondMVAfter  / 1e9).toFixed(0) },
    { name: 'CCTG',       value: +(result.cctgMVAfter  / 1e9).toFixed(0) },
    { name: 'Cổ phiếu',   value: +(result.stockMVAfter / 1e9).toFixed(0) },
    { name: 'Tiền mặt',   value: +(result.cashAfter    / 1e9).toFixed(0) },
  ].filter(d => d.value > 0) : [];

  const complianceColumns: TableColumnsType<ComplianceRow> = [
    { title: 'Quy tắc', dataIndex: 'rule', ellipsis: true },
    { title: 'Trước', dataIndex: 'before', width: 80, align: 'right' },
    { title: 'Sau',   dataIndex: 'after',  width: 80, align: 'right',
      render: (v, r) => <Text style={{ color: r.status === 'OK' ? C.green : r.status === 'WARN' ? C.orange : C.red }} strong>{v}</Text> },
    { title: 'Hạn',  dataIndex: 'limit',  width: 70, align: 'right' },
    { title: '', dataIndex: 'status', width: 90, align: 'center',
      render: (v: ComplianceRow['status']) => (
        <Tag color={v === 'OK' ? 'success' : v === 'WARN' ? 'warning' : 'error'}
          icon={v === 'OK' ? <CheckCircleOutlined /> : v === 'WARN' ? <WarningOutlined /> : <StopOutlined />}>
          {v === 'OK' ? 'Đạt' : v === 'WARN' ? 'Cảnh báo' : 'Vi phạm'}
        </Tag>
      ) },
  ];

  const holdingsDelta = result ? MOCK_BONDS.slice(0, 5).map((b, i) => ({
    key: b.code,
    code: b.code,
    issuer: b.issuer,
    mvBefore: +(b.marketValue / 1e6).toFixed(0),
    mvAfter: i === 0 && action === 'BUY' && assetClass === 'BOND' && assetCode === b.code
      ? +(( b.marketValue + qty * price) / 1e6).toFixed(0)
      : +(b.marketValue / 1e6).toFixed(0),
    delta: i === 0 && action === 'BUY' && assetClass === 'BOND' && assetCode === b.code
      ? +(qty * price / 1e6).toFixed(0) : 0,
    weightDelta: i === 0 ? +((qty * price / result.navAfter * 100) * (action === 'BUY' ? 1 : -1)).toFixed(2) : 0,
  })) : [];

  return (
    <Row gutter={16}>
      {/* ── Left: Inputs ── */}
      <Col span={8}>
        <Card title={<><PlayCircleOutlined /> Tham số mô phỏng</>} size="small">
          <Space direction="vertical" style={{ width: '100%' }} size={12}>
            <div>
              <Text type="secondary" style={{ fontSize: 11 }}>Loại giao dịch</Text>
              <Radio.Group value={action} onChange={e => setAction(e.target.value)} optionType="button" buttonStyle="solid" style={{ display: 'block', marginTop: 4 }}>
                <Radio.Button value="BUY"><ArrowUpOutlined /> Mua</Radio.Button>
                <Radio.Button value="SELL"><ArrowDownOutlined /> Bán</Radio.Button>
                <Radio.Button value="SWAP"><SwapOutlined /> Hoán đổi</Radio.Button>
              </Radio.Group>
            </div>

            {action === 'SWAP' && (
              <Card size="small" style={{ background: '#f9f0ff', border: '1px solid #d3adf7' }}>
                <Text strong style={{ fontSize: 12 }}>Từ tài sản</Text>
                <Select value={fromClass} onChange={setFromClass} size="small" style={{ width: '100%', marginTop: 4 }}
                  options={[{ value: 'BOND', label: 'Trái phiếu' }, { value: 'CCTG', label: 'CCTG' }, { value: 'STOCK', label: 'Cổ phiếu' }]} />
                <Select value={fromCode} onChange={setFromCode} size="small" style={{ width: '100%', marginTop: 4 }}
                  options={ASSET_OPTS[fromClass]} />
                <Row gutter={4} style={{ marginTop: 4 }}>
                  <Col span={12}><InputNumber size="small" value={fromQty} onChange={v => setFromQty(v ?? 0)} placeholder="KL" style={{ width: '100%' }} /></Col>
                  <Col span={12}><InputNumber size="small" value={fromPrice} onChange={v => setFromPrice(v ?? 0)} placeholder="Giá" style={{ width: '100%' }} /></Col>
                </Row>
              </Card>
            )}

            <div>
              <Text type="secondary" style={{ fontSize: 11 }}>Loại tài sản{action === 'SWAP' ? ' → Mua' : ''}</Text>
              <Select value={assetClass} onChange={v => { setAssetClass(v); setAssetCode(ASSET_OPTS[v][0].value); }} size="small" style={{ width: '100%', marginTop: 4 }}
                options={[{ value: 'BOND', label: 'Trái phiếu' }, { value: 'CCTG', label: 'CCTG' }, { value: 'STOCK', label: 'Cổ phiếu' }]} />
            </div>

            <div>
              <Text type="secondary" style={{ fontSize: 11 }}>Tài sản</Text>
              <Select value={assetCode} onChange={v => { setAssetCode(v); setPrice(ASSET_OPTS[assetClass].find(a => a.value === v)?.price ?? price); }}
                size="small" style={{ width: '100%', marginTop: 4 }} options={ASSET_OPTS[assetClass]} />
            </div>

            <Row gutter={8}>
              <Col span={12}>
                <Text type="secondary" style={{ fontSize: 11 }}>Khối lượng (lô)</Text>
                <InputNumber value={qty} onChange={v => setQty(v ?? 0)} size="small" style={{ width: '100%' }} min={1} step={100} formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} />
              </Col>
              <Col span={12}>
                <Text type="secondary" style={{ fontSize: 11 }}>Giá (₫/lô)</Text>
                <InputNumber value={price} onChange={v => setPrice(v ?? 0)} size="small" style={{ width: '100%' }} min={1} step={500} formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} />
              </Col>
            </Row>

            {selectedAsset && (
              <Alert type="info" showIcon={false} style={{ fontSize: 11 }}
                message={<>Duration: <Text strong>{selectedAsset.duration?.toFixed(2) ?? '—'} năm</Text> &nbsp;|&nbsp; Lãi suất: <Text strong>{selectedAsset.rate}%</Text> &nbsp;|&nbsp; Giá TT: <Text strong>{selectedAsset.price?.toLocaleString('vi-VN')} ₫</Text></>} />
            )}

            <Alert showIcon={false} type="warning" style={{ fontSize: 11 }}
              message={<>Giá trị GD ước tính: <Text strong style={{ color: C.navy }}>{fmtTy(qty * price)}</Text></>} />

            <Button type="primary" icon={<PlayCircleOutlined />} block loading={simulating} onClick={handleSimulate} style={{ background: C.navy }}>
              Mô phỏng
            </Button>
          </Space>
        </Card>
      </Col>

      {/* ── Right: Results ── */}
      <Col span={16}>
        {!result ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400, color: '#aaa', flexDirection: 'column', gap: 12 }}>
            <ExperimentOutlined style={{ fontSize: 48 }} />
            <Text type="secondary">Nhập tham số và nhấn "Mô phỏng" để xem kết quả</Text>
          </div>
        ) : (
          <Space direction="vertical" style={{ width: '100%' }} size={12}>
            {/* 4 metric cards */}
            <Row gutter={8}>
              {[
                { title: 'Tác động NAV', value: fmtTy(result.navImpact), suffix: fmtPct2(result.navImpactPct), color: deltaColor(result.navImpact) },
                { title: 'Thay đổi Duration', value: `${result.durationAfter.toFixed(3)} năm`, suffix: `${fmtPct2(result.durationDelta * 100)}`, color: deltaColor(-result.durationDelta) },
                { title: 'Tác động tiền mặt', value: fmtTy(result.cashImpact), suffix: '', color: deltaColor(result.cashImpact) },
                { title: 'Tuân thủ', value: result.compliance.every(r => r.status !== 'BLOCK') ? 'ĐẠT' : 'VI PHẠM',
                  suffix: `${result.compliance.filter(r => r.status === 'WARN').length} cảnh báo`,
                  color: result.compliance.every(r => r.status !== 'BLOCK') ? C.green : C.red },
              ].map(m => (
                <Col span={6} key={m.title}>
                  <Card size="small" style={{ borderTop: `3px solid ${m.color}` }}>
                    <Text type="secondary" style={{ fontSize: 11 }}>{m.title}</Text>
                    <div style={{ fontSize: 14, fontWeight: 700, color: m.color }}>{m.value}</div>
                    {m.suffix && <div style={{ fontSize: 11, color: m.color }}>{m.suffix}</div>}
                  </Card>
                </Col>
              ))}
            </Row>

            {/* Before / After Pie */}
            <Card title="Cơ cấu danh mục Trước / Sau" size="small" extra={<Tag color="blue">Tỷ ₫</Tag>}>
              <Row>
                {[{ label: 'Trước', data: PIE_BEFORE }, { label: 'Sau', data: PIE_AFTER }].map(({ label, data }) => (
                  <Col span={12} key={label}>
                    <Text type="secondary" style={{ display: 'block', textAlign: 'center', fontSize: 11 }}>{label} ({label === 'Trước' ? fmtTy(result.navBefore) : fmtTy(result.navAfter)})</Text>
                    <ResponsiveContainer width="100%" height={160}>
                      <PieChart>
                        <Pie data={data} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value" nameKey="name" label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={10}>
                          {data.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                        </Pie>
                        <ReTooltip formatter={(v: number) => [`${v} tỷ`]} />
                      </PieChart>
                    </ResponsiveContainer>
                  </Col>
                ))}
              </Row>
              <Row justify="center" style={{ gap: 12, marginTop: 4 }}>
                {['Trái phiếu', 'CCTG', 'Cổ phiếu', 'Tiền mặt'].map((label, i) => (
                  <span key={label} style={{ fontSize: 10, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: PIE_COLORS[i], display: 'inline-block' }} />
                    {label}
                  </span>
                ))}
              </Row>
            </Card>

            {/* Duration comparison */}
            <Card title="So sánh Duration" size="small">
              <ResponsiveContainer width="100%" height={80}>
                <BarChart data={[{ name: 'Duration (năm)', Trước: +result.durationBefore.toFixed(3), Sau: +result.durationAfter.toFixed(3) }]} layout="vertical" barSize={18}>
                  <XAxis type="number" domain={[0, Math.max(result.durationBefore, result.durationAfter) * 1.3]} tick={{ fontSize: 10 }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={100} />
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <ReTooltip formatter={(v: number) => [`${v.toFixed(3)} năm`]} />
                  <Legend iconSize={10} iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="Trước" fill={C.sky}  radius={[0, 4, 4, 0]} />
                  <Bar dataKey="Sau"   fill={C.navy} radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>

            {/* Top holdings delta */}
            {holdingsDelta.length > 0 && (
              <Card title="Top holdings — thay đổi" size="small">
                <Table size="small" pagination={false} dataSource={holdingsDelta}
                  columns={[
                    { title: 'Mã TP', dataIndex: 'code', width: 140, render: v => <Text code style={{ fontSize: 11 }}>{v}</Text> },
                    { title: 'Tổ chức PH', dataIndex: 'issuer', ellipsis: true },
                    { title: 'MV Trước (triệu)', dataIndex: 'mvBefore', align: 'right', width: 120 },
                    { title: 'MV Sau (triệu)', dataIndex: 'mvAfter', align: 'right', width: 120,
                      render: (v, r) => <Text style={{ color: r.delta > 0 ? C.green : r.delta < 0 ? C.red : undefined }}>{v}</Text> },
                    { title: 'Delta MV', dataIndex: 'delta', align: 'right', width: 110,
                      render: v => v !== 0 ? <Tag color={v > 0 ? 'success' : 'error'}>{v > 0 ? '+' : ''}{v}</Tag> : '—' },
                    { title: 'Δ Tỷ trọng', dataIndex: 'weightDelta', align: 'right', width: 100,
                      render: v => v !== 0 ? <Text style={{ color: deltaColor(v) }}>{fmtPct2(v)}</Text> : '—' },
                  ]}
                />
              </Card>
            )}

            {/* Compliance impact */}
            <Card title="Kiểm tra tuân thủ" size="small" extra={
              result.compliance.some(r => r.status === 'BLOCK')
                ? <Tag color="error" icon={<StopOutlined />}>Vi phạm</Tag>
                : result.compliance.some(r => r.status === 'WARN')
                ? <Tag color="warning" icon={<WarningOutlined />}>Cảnh báo</Tag>
                : <Tag color="success" icon={<CheckCircleOutlined />}>Đạt</Tag>
            }>
              <Table size="small" pagination={false} dataSource={result.compliance} rowKey="rule" columns={complianceColumns} />
            </Card>

            {/* Action button */}
            <Button type="primary" size="large" block icon={<PlusOutlined />}
              disabled={result.compliance.some(r => r.status === 'BLOCK')}
              style={{ background: result.compliance.some(r => r.status === 'BLOCK') ? undefined : C.red }}
              onClick={() => navigate('/portfolio/plans', { state: { openForm: true, prefill: { assetClass, assetCode, txType: action, quantity: qty, price, fundId } } })}>
              Chốt phương án từ kịch bản này → Tạo Kế hoạch Đầu tư
            </Button>
          </Space>
        )}
      </Col>
    </Row>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// SUB-TAB: Stress Test (PVIAM-33)
// ═══════════════════════════════════════════════════════════════════════════════
const StressTestTab: React.FC<{ fund: FundBaseline }> = ({ fund }) => {
  const [selectedPreset, setSelectedPreset] = useState<string>('r1');
  const [custom, setCustom] = useState({ rateDelta: 0, equityDelta: 0, spreadDelta: 0, fxDelta: 0 });
  const [result, setResult] = useState<StressResult | null>(null);
  const [simulating, setSimulating] = useState(false);

  const activeScenario: StressScenario = selectedPreset === 'custom'
    ? { id: 'custom', label: 'Tùy chỉnh', ...custom }
    : STRESS_PRESETS.find(p => p.id === selectedPreset)!;

  const handleRun = () => {
    setSimulating(true);
    setTimeout(() => { setResult(runStress(fund, activeScenario)); setSimulating(false); message.success('Stress test hoàn tất!'); }, 700);
  };

  // Heat map: all presets × asset classes
  const heatMapData = STRESS_PRESETS.map(s => {
    const r = runStress(fund, s);
    return { scenario: s.label, bond: +r.bondImpactPct.toFixed(2), cctg: +r.cctgImpactPct.toFixed(2), stock: +r.stockImpactPct.toFixed(2), total: +r.totalImpactPct.toFixed(2) };
  });

  const sensitivityData = result ? MOCK_BONDS.slice(0, 6).map(b => {
    const modDur = b.duration / (1 + fund.ytm);
    const impact = -(modDur * (activeScenario.rateDelta + activeScenario.spreadDelta) / 10000) * b.marketValue;
    return { key: b.code, asset: b.code, issuer: b.issuer, mv: +(b.marketValue / 1e6).toFixed(0), delta: +(impact / 1e6).toFixed(1), pct: +(impact / b.marketValue * 100).toFixed(2) };
  }) : [];

  const impactToHeat = (v: number): string => {
    const abs = Math.abs(v);
    if (v >= 0)  return `rgba(82, 196, 26, ${Math.min(abs / 3, 0.7)})`;
    if (abs < 0.5) return `rgba(250, 140, 22, ${abs / 1})`;
    return `rgba(227, 32, 38, ${Math.min(abs / 5, 0.8)})`;
  };

  return (
    <Row gutter={16}>
      <Col span={8}>
        <Card title="Kịch bản rủi ro" size="small">
          <Space direction="vertical" style={{ width: '100%' }} size={8}>
            {STRESS_PRESETS.map(p => (
              <div key={p.id} onClick={() => setSelectedPreset(p.id)}
                style={{ padding: '8px 12px', borderRadius: 6, cursor: 'pointer', border: `1px solid ${selectedPreset === p.id ? C.red : '#e8e8e8'}`, background: selectedPreset === p.id ? '#fff0f0' : '#fafafa', transition: 'all .2s' }}>
                <Space>
                  <Badge color={p.rateDelta > 0 ? 'red' : p.rateDelta < 0 ? 'green' : 'purple'} />
                  <Text style={{ fontSize: 12, fontWeight: selectedPreset === p.id ? 700 : 400 }}>{p.label}</Text>
                </Space>
                {selectedPreset === p.id && (
                  <div style={{ fontSize: 10, color: '#888', marginTop: 4, display: 'flex', gap: 8 }}>
                    {p.rateDelta !== 0 && <span>Lãi suất: {p.rateDelta > 0 ? '+' : ''}{p.rateDelta}bps</span>}
                    {p.equityDelta !== 0 && <span>Cổ phiếu: {p.equityDelta}%</span>}
                    {p.spreadDelta !== 0 && <span>Spread: +{p.spreadDelta}bps</span>}
                  </div>
                )}
              </div>
            ))}

            {/* Custom inputs */}
            <div onClick={() => setSelectedPreset('custom')}
              style={{ padding: '8px 12px', borderRadius: 6, cursor: 'pointer', border: `1px solid ${selectedPreset === 'custom' ? C.navy : '#e8e8e8'}`, background: selectedPreset === 'custom' ? '#f0f5ff' : '#fafafa' }}>
              <Text style={{ fontSize: 12, fontWeight: selectedPreset === 'custom' ? 700 : 400 }}>🛠 Tùy chỉnh</Text>
              {selectedPreset === 'custom' && (
                <Space direction="vertical" size={4} style={{ width: '100%', marginTop: 8 }}>
                  {[
                    { label: 'Lãi suất (bps)', key: 'rateDelta' as const },
                    { label: 'Cổ phiếu (%)', key: 'equityDelta' as const },
                    { label: 'Spread (bps)', key: 'spreadDelta' as const },
                    { label: 'Tỷ giá (%)', key: 'fxDelta' as const },
                  ].map(f => (
                    <div key={f.key}>
                      <Text type="secondary" style={{ fontSize: 10 }}>{f.label}</Text>
                      <InputNumber size="small" style={{ width: '100%' }} value={custom[f.key]}
                        onChange={v => setCustom(c => ({ ...c, [f.key]: v ?? 0 }))} />
                    </div>
                  ))}
                </Space>
              )}
            </div>

            <Button type="primary" block icon={<ThunderboltOutlined />} loading={simulating} onClick={handleRun} style={{ background: C.red }}>
              Chạy Stress Test
            </Button>
          </Space>
        </Card>
      </Col>

      <Col span={16}>
        {!result ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400, color: '#aaa', flexDirection: 'column', gap: 12 }}>
            <ThunderboltOutlined style={{ fontSize: 48 }} />
            <Text type="secondary">Chọn kịch bản và nhấn "Chạy Stress Test"</Text>
          </div>
        ) : (
          <Space direction="vertical" style={{ width: '100%' }} size={12}>
            {/* Metric cards */}
            <Row gutter={8}>
              {[
                { title: 'Tác động NAV', value: fmtTy(result.totalImpact), sub: fmtPct2(result.totalImpactPct), color: deltaColor(result.totalImpact) },
                { title: 'Tác động Trái phiếu', value: fmtTy(result.bondImpact), sub: fmtPct2(result.bondImpactPct), color: deltaColor(result.bondImpact) },
                { title: 'Tác động Cổ phiếu', value: fmtTy(result.stockImpact), sub: fmtPct2(result.stockImpactPct), color: deltaColor(result.stockImpact) },
                { title: 'NAV sau stress', value: fmtTy(result.newNav), sub: `VaR 95%: ${result.var95After.toFixed(2)}%`, color: C.navy },
              ].map(m => (
                <Col span={6} key={m.title}>
                  <Card size="small" style={{ borderTop: `3px solid ${m.color}` }}>
                    <Text type="secondary" style={{ fontSize: 11 }}>{m.title}</Text>
                    <div style={{ fontSize: 13, fontWeight: 700, color: m.color }}>{m.value}</div>
                    <div style={{ fontSize: 11, color: '#888' }}>{m.sub}</div>
                  </Card>
                </Col>
              ))}
            </Row>

            {/* P&L bar chart */}
            <Card title="Tác động P&L theo loại tài sản (tỷ ₫)" size="small">
              <ResponsiveContainer width="100%" height={140}>
                <BarChart data={[{
                  name: activeScenario.label,
                  'Trái phiếu': +(result.bondImpact / 1e9).toFixed(2),
                  'CCTG':       +(result.cctgImpact / 1e9).toFixed(2),
                  'Cổ phiếu':   +(result.stockImpact / 1e9).toFixed(2),
                  'Tổng':       +(result.totalImpact / 1e9).toFixed(2),
                }]}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <ReTooltip formatter={(v: number) => [`${v.toFixed(2)} tỷ`]} />
                  <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="Trái phiếu" fill={C.navy}   radius={[4, 4, 0, 0]} />
                  <Bar dataKey="CCTG"       fill={C.sky}    radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Cổ phiếu"   fill={C.violet} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Tổng"       fill={C.red}    radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>

            {/* Sensitivity table */}
            <Card title="Bảng độ nhạy — Trái phiếu" size="small">
              <Table size="small" pagination={false} dataSource={sensitivityData}
                columns={[
                  { title: 'Mã TP', dataIndex: 'asset', width: 140, render: v => <Text code style={{ fontSize: 11 }}>{v}</Text> },
                  { title: 'Tổ chức', dataIndex: 'issuer', ellipsis: true },
                  { title: 'MV (triệu)', dataIndex: 'mv', align: 'right', width: 100 },
                  { title: 'Δ từ stress (triệu)', dataIndex: 'delta', align: 'right', width: 130,
                    render: v => <Text style={{ color: v < 0 ? C.red : C.green }}>{v > 0 ? '+' : ''}{v}</Text> },
                  { title: '% tác động', dataIndex: 'pct', align: 'right', width: 100,
                    render: v => <Text style={{ color: v < 0 ? C.red : C.green }}>{fmtPct(v)}</Text> },
                ]}
              />
            </Card>

            {/* Heat map */}
            <Card title="Heat map — Tác động NAV (%) theo kịch bản" size="small">
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '4px 8px', background: '#f5f5f5', fontWeight: 600 }}>Tài sản</th>
                      {heatMapData.map(h => <th key={h.scenario} style={{ padding: '4px 8px', background: '#f5f5f5', textAlign: 'center', whiteSpace: 'nowrap', fontSize: 10 }}>{h.scenario}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {(['bond', 'cctg', 'stock', 'total'] as const).map((field, ri) => (
                      <tr key={field}>
                        <td style={{ padding: '4px 8px', fontWeight: ri === 3 ? 700 : 400, borderTop: ri === 3 ? '2px solid #ddd' : undefined }}>
                          {['Trái phiếu', 'CCTG', 'Cổ phiếu', 'Tổng danh mục'][ri]}
                        </td>
                        {heatMapData.map(h => {
                          const v = h[field];
                          return (
                            <td key={h.scenario} style={{ padding: '6px 12px', textAlign: 'center', background: impactToHeat(v), transition: 'background 0.3s', fontWeight: ri === 3 ? 700 : 400 }}>
                              {fmtPct(v)}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </Space>
        )}
      </Col>
    </Row>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// SUB-TAB: Projection — PVIAM-34
// ═══════════════════════════════════════════════════════════════════════════════
const ProjectionTab: React.FC<{ fund: FundBaseline }> = ({ fund }) => {
  const [months, setMonths] = useState<number>(6);

  const { rows, irr, totalReturn, totalReturnPct } = useMemo(
    () => buildProjection(fund, months), [fund, months]
  );

  const cashFlowColumns: TableColumnsType<typeof rows[0]> = [
    { title: 'Kỳ', dataIndex: 'period', width: 70 },
    { title: 'LDT Trái phiếu (tỷ)', dataIndex: 'bondAccrued', align: 'right', render: v => <Text style={{ color: C.navy }}>{v}</Text> },
    { title: 'LDT CCTG (tỷ)', dataIndex: 'cctgAccrued', align: 'right', render: v => <Text style={{ color: C.sky }}>{v}</Text> },
    { title: 'Tích lũy (tỷ)', dataIndex: 'cumTotal', align: 'right', render: v => <Text strong style={{ color: C.green }}>{v}</Text> },
    { title: 'Luồng tiền tháng (tỷ)', dataIndex: 'monthlyCash', align: 'right' },
  ];

  return (
    <Space direction="vertical" style={{ width: '100%' }} size={12}>
      <Row gutter={12} align="middle">
        <Col>
          <Text strong>Kỳ chiếu tính:</Text>
        </Col>
        <Col>
          <Segmented value={months} onChange={v => setMonths(+v)}
            options={[{ label: '1 tháng', value: 1 }, { label: '3 tháng', value: 3 }, { label: '6 tháng', value: 6 }, { label: '12 tháng', value: 12 }]} />
        </Col>
      </Row>

      <Row gutter={12}>
        {[
          { title: 'Tổng LDT dự kiến', value: fmtTy(totalReturn), color: C.green },
          { title: 'Tỷ suất lợi nhuận', value: fmtPct2(totalReturnPct), color: C.navy },
          { title: 'IRR danh mục', value: `${irr.toFixed(2)}%/năm`, color: C.sky },
          { title: 'Thu nhập/tháng TB', value: fmtTy(totalReturn / months), color: C.orange },
        ].map(m => (
          <Col span={6} key={m.title}>
            <Card size="small" style={{ borderTop: `3px solid ${m.color}` }}>
              <Statistic title={<span style={{ fontSize: 11 }}>{m.title}</span>} value={m.value} valueStyle={{ color: m.color, fontSize: 15 }} />
            </Card>
          </Col>
        ))}
      </Row>

      <Card title="Tích lũy Lãi dự thu theo thời gian (tỷ ₫)" size="small">
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={rows}>
            <defs>
              <linearGradient id="gbond" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={C.navy}  stopOpacity={0.3} />
                <stop offset="95%" stopColor={C.navy}  stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="gcctg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={C.sky}   stopOpacity={0.3} />
                <stop offset="95%" stopColor={C.sky}   stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="period" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <ReTooltip formatter={(v: number) => [`${v.toFixed(2)} tỷ`]} />
            <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
            <Area type="monotone" dataKey="bondAccrued" name="LDT Trái phiếu" stroke={C.navy} fill="url(#gbond)" strokeWidth={2} />
            <Area type="monotone" dataKey="cctgAccrued" name="LDT CCTG"       stroke={C.sky}  fill="url(#gcctg)"  strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      <Card title="Bảng luồng tiền dự kiến" size="small">
        <Table size="small" dataSource={rows} columns={cashFlowColumns} rowKey="period" pagination={false} />
      </Card>

      <Alert type="info" showIcon
        message={`Nắm giữ đến đáo hạn — Tổng lợi nhuận dự kiến: ${fmtTy(fund.bondMV * fund.ytm + fund.cctgMV * fund.cctgAvgRate)} / năm | IRR = ${irr.toFixed(2)}%`} />
    </Space>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// SUB-TAB: Scenario Comparison — PVIAM-35
// ═══════════════════════════════════════════════════════════════════════════════
const ComparisonTab: React.FC<{ fund: FundBaseline }> = ({ fund }) => {
  const BASE: SimScenario = {
    id: 'base', name: 'Hiện trạng',
    nav: fund.nav, duration: fund.duration,
    return1Y: fund.ytm * 100,
    var95: fund.var95Pct,
    sharpe: (fund.ytm * 100 - 3.5) / fund.var95Pct,
    compliant: true, tag: 'base',
  };

  const PRESET_SCENARIOS: SimScenario[] = [
    { id: 'sc1', name: 'Mua thêm VCB Bond', nav: fund.nav * 1.0002, duration: fund.duration + 0.15, return1Y: fund.ytm * 100 + 0.05, var95: fund.var95Pct + 0.04, sharpe: 0, compliant: true, tag: 'buy-bond' },
    { id: 'sc2', name: 'Hoán đổi CCTG → TP', nav: fund.nav * 0.9998, duration: fund.duration + 0.42, return1Y: fund.ytm * 100 + 0.30, var95: fund.var95Pct + 0.12, sharpe: 0, compliant: true, tag: 'swap' },
    { id: 'sc3', name: 'Bán NVL → Tiền mặt', nav: fund.nav * 1.0001, duration: fund.duration - 0.05, return1Y: fund.ytm * 100 - 0.08, var95: fund.var95Pct - 0.06, sharpe: 0, compliant: true, tag: 'sell-bond' },
    { id: 'sc4', name: 'Tăng CCTG 200 tỷ',   nav: fund.nav * 1.0001, duration: fund.duration - 0.31, return1Y: fund.ytm * 100 - 0.15, var95: fund.var95Pct - 0.10, sharpe: 0, compliant: true, tag: 'buy-cctg' },
  ];
  PRESET_SCENARIOS.forEach(s => { s.sharpe = (s.return1Y - 3.5) / s.var95; });

  const [chosen, setChosen] = useState<string[]>(['sc1', 'sc2']);
  const allScenarios = [BASE, ...PRESET_SCENARIOS];
  const displayScenarios = [BASE, ...PRESET_SCENARIOS.filter(s => chosen.includes(s.id))];

  const best = displayScenarios.reduce((a, b) => b.sharpe > a.sharpe ? b : a, displayScenarios[0]);

  const comparisonMetrics = [
    { metric: 'NAV (nghìn tỷ ₫)', render: (s: SimScenario) => (s.nav / 1e12).toFixed(4) },
    { metric: 'Lợi nhuận kỳ vọng 1Y (%)', render: (s: SimScenario) => fmtPct(s.return1Y - BASE.return1Y) },
    { metric: 'Duration (năm)', render: (s: SimScenario) => s.duration.toFixed(3) },
    { metric: 'VaR 95% (1 ngày %)', render: (s: SimScenario) => s.var95.toFixed(3) },
    { metric: 'Sharpe ratio', render: (s: SimScenario) => s.sharpe.toFixed(3) },
    { metric: 'Tuân thủ', render: (s: SimScenario) => s.compliant ? '✅ Đạt' : '❌ Vi phạm' },
  ];

  const barData = displayScenarios.map(s => ({
    name: s.name.length > 12 ? s.name.slice(0, 12) + '…' : s.name,
    'Return 1Y (%)': +s.return1Y.toFixed(2),
    'VaR 95% (%)': +s.var95.toFixed(2),
    'Duration': +s.duration.toFixed(2),
  }));

  return (
    <Space direction="vertical" style={{ width: '100%' }} size={12}>
      <Card title="Chọn kịch bản để so sánh (tối đa 3)" size="small" extra={<Text type="secondary" style={{ fontSize: 11 }}>Kịch bản hiện trạng luôn được bao gồm</Text>}>
        <Row gutter={8}>
          {PRESET_SCENARIOS.map(s => (
            <Col key={s.id}>
              <div onClick={() => {
                if (chosen.includes(s.id)) setChosen(c => c.filter(x => x !== s.id));
                else if (chosen.length < 3) setChosen(c => [...c, s.id]);
                else message.warning('Tối đa 3 kịch bản');
              }} style={{
                padding: '6px 12px', borderRadius: 6, cursor: 'pointer', border: `1px solid ${chosen.includes(s.id) ? C.navy : '#e8e8e8'}`,
                background: chosen.includes(s.id) ? '#f0f5ff' : '#fafafa', fontSize: 12, transition: 'all .2s',
                display: 'flex', alignItems: 'center', gap: 6,
              }}>
                {chosen.includes(s.id) && <CheckCircleOutlined style={{ color: C.navy }} />}
                {s.name}
              </div>
            </Col>
          ))}
        </Row>
      </Card>

      {/* Best choice highlight */}
      <Alert type="success" showIcon icon={<TrophyOutlined />}
        message={<><Text strong>Phương án tối ưu: </Text><Tag color="gold">{best.name}</Tag> — Sharpe ratio cao nhất: <Text strong>{best.sharpe.toFixed(3)}</Text> (điều chỉnh rủi ro tốt nhất)</>} />

      {/* Comparison table */}
      <Card title="Bảng so sánh kịch bản" size="small">
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', padding: '6px 10px', background: '#f5f5f5', borderBottom: '2px solid #e8e8e8', fontWeight: 600 }}>Chỉ số</th>
              {displayScenarios.map(s => (
                <th key={s.id} style={{ padding: '6px 10px', background: s.id === best.id ? '#fffbe6' : '#f5f5f5', textAlign: 'center', borderBottom: '2px solid #e8e8e8', borderLeft: '1px solid #e8e8e8', fontWeight: 600 }}>
                  {s.name}
                  {s.id === best.id && <><br /><Tag color="gold" style={{ fontSize: 9, padding: '0 4px' }}>Tối ưu</Tag></>}
                  {s.id === 'base' && <><br /><Tag color="default" style={{ fontSize: 9, padding: '0 4px' }}>Hiện trạng</Tag></>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {comparisonMetrics.map((m, ri) => (
              <tr key={m.metric} style={{ background: ri % 2 === 0 ? '#ffffff' : '#fafafa' }}>
                <td style={{ padding: '5px 10px', fontWeight: 500, color: '#555', borderRight: '1px solid #e8e8e8' }}>{m.metric}</td>
                {displayScenarios.map(s => (
                  <td key={s.id} style={{ padding: '5px 12px', textAlign: 'center', borderLeft: '1px solid #eeeeee',
                    background: s.id === best.id ? '#fffdf0' : undefined, fontWeight: s.id === best.id ? 600 : 400 }}>
                    {m.render(s)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {/* Bar comparison chart */}
      <Card title="Biểu đồ so sánh" size="small">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={barData} barGap={6}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <ReTooltip />
            <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="Return 1Y (%)" fill={C.green}  radius={[4, 4, 0, 0]} />
            <Bar dataKey="VaR 95% (%)"   fill={C.red}    radius={[4, 4, 0, 0]} opacity={0.8} />
            <Bar dataKey="Duration"      fill={C.navy}   radius={[4, 4, 0, 0]} opacity={0.8} />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </Space>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════════════
const SimulationPage: React.FC = () => {
  const [fundId, setFundId] = useState<string>('PIF');
  const fund = FUND_BASELINES[fundId];

  return (
    <div>
      <Row align="middle" justify="space-between" style={{ marginBottom: 20 }}>
        <Col>
          <Title level={3} style={{ margin: 0 }}>Mô phỏng Danh mục</Title>
          <Text type="secondary" style={{ fontSize: 12 }}>What-if · Stress Test · Chiếu lợi nhuận · So sánh kịch bản</Text>
        </Col>
        <Col>
          <Row align="middle" gutter={8}>
            <Col><Text strong style={{ fontSize: 12 }}>Quỹ:</Text></Col>
            <Col>
              <Select value={fundId} onChange={setFundId} style={{ width: 260 }}
                options={Object.entries(FUND_BASELINES).map(([k, v]) => ({ value: k, label: v.label }))} />
            </Col>
          </Row>
        </Col>
      </Row>

      {/* Fund summary bar */}
      <Row gutter={12} style={{ marginBottom: 16 }}>
        {[
          { title: 'NAV', value: `${(fund.nav / 1e12).toFixed(3)} nghìn tỷ` },
          { title: 'Duration', value: `${fund.duration.toFixed(2)} năm` },
          { title: 'YTM danh mục', value: `${(fund.ytm * 100).toFixed(2)}%` },
          { title: 'VaR 95% (1 ngày)', value: `${fund.var95Pct.toFixed(2)}%` },
          { title: 'Tỷ lệ TP / CCTG / CP', value: `${(fund.bondMV / fund.nav * 100).toFixed(0)}% / ${(fund.cctgMV / fund.nav * 100).toFixed(0)}% / ${(fund.stockMV / fund.nav * 100).toFixed(0)}%` },
        ].map(m => (
          <Col key={m.title} flex="1">
            <Card size="small" style={{ borderTop: `2px solid ${C.navy}` }}>
              <Statistic title={<span style={{ fontSize: 11 }}>{m.title}</span>} value={m.value} valueStyle={{ fontSize: 13, color: C.navy }} />
            </Card>
          </Col>
        ))}
      </Row>

      <Tabs
        type="card"
        size="small"
        items={[
          {
            key: 'whatif',
            label: <><ExperimentOutlined /> What-if</>,
            children: <WhatIfTab fund={fund} fundId={fundId} />,
          },
          {
            key: 'stress',
            label: <><ThunderboltOutlined /> Stress Test</>,
            children: <StressTestTab fund={fund} />,
          },
          {
            key: 'projection',
            label: <><BarChartOutlined /> Chiếu lợi nhuận</>,
            children: <ProjectionTab fund={fund} />,
          },
          {
            key: 'comparison',
            label: <><TrophyOutlined /> Kịch bản so sánh</>,
            children: <ComparisonTab fund={fund} />,
          },
        ]}
      />
    </div>
  );
};

export default SimulationPage;
