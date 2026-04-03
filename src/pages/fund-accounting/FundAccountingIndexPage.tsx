import React, { useState, useMemo } from 'react';
import {
  Row, Col, Card, Statistic, Tabs, Table, Tag, Button, Space, Typography, Input,
  Select, DatePicker, Steps, Progress, Descriptions, Divider, Alert, Badge,
  Upload, Modal, message,
} from 'antd';
import type { TableColumnsType } from 'antd';
import {
  CheckCircleOutlined, CalculatorOutlined, CheckOutlined, DownloadOutlined,
  UploadOutlined, SyncOutlined, InboxOutlined, ReloadOutlined, EditOutlined, SearchOutlined,
} from '@ant-design/icons';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip,
  ResponsiveContainer, BarChart, Bar,
} from 'recharts';
import {
  MOCK_NAV_RECORDS, MOCK_BANK_RECON, MOCK_FEE_RECORDS, FEE_LABELS,
  NAVRecord, NAVStatus, BankReconRow, FeeRecord, FeeType, ReconcileStatus,
  MTM_STEPS,
} from './mock/fund-accounting.mock';
import { MOCK_BONDS, MOCK_CCTG_LIST, MOCK_STOCKS } from '../portfolio/mock/portfolio.mock';

const { Text, Title } = Typography;
const { RangePicker } = DatePicker;
const fmtTy = (v: number) => `${(v / 1_000_000_000).toFixed(2)} tỷ`;
const fmtTrTy = (v: number) => `${(v / 1_000_000_000_000).toFixed(4)} nghìn tỷ`;
const fmtPct = (v: number) => `${v.toFixed(3)}%`;

const NAV_STATUS_CONFIG: Record<NAVStatus, { color: string; label: string }> = {
  DRAFT: { color: 'default', label: 'Nháp' },
  CONFIRMED: { color: 'processing', label: 'Đã xác nhận' },
  PUBLISHED: { color: 'success', label: 'Đã công bố' },
};

const RECON_STATUS_CONFIG: Record<ReconcileStatus, { color: string; label: string }> = {
  MATCHED: { color: 'success', label: 'Khớp' },
  UNMATCHED: { color: 'error', label: 'Chưa khớp' },
  PARTIAL: { color: 'warning', label: 'Khớp một phần' },
};

// ── NAV Calculation Tab ───────────────────────────────────────────────────────
const NAVCalculationTab: React.FC = () => {
  const [fundId, setFundId] = useState('PIF');
  const [calculating, setCalculating] = useState(false);
  const [calcStep, setCalcStep] = useState(-1);
  const [resultVisible, setResultVisible] = useState(false);
  const [navSearch, setNavSearch] = useState('');
  const [navStatusFilter, setNavStatusFilter] = useState('ALL');

  const filteredNAV = useMemo(() => MOCK_NAV_RECORDS.filter(n => {
    if (n.fundId !== fundId) return false;
    if (navStatusFilter !== 'ALL' && n.status !== navStatusFilter) return false;
    if (navSearch) {
      const q = navSearch.toLowerCase();
      if (!n.valDate.includes(q) && !(n.confirmedBy ?? '').toLowerCase().includes(q)) return false;
    }
    return true;
  }), [fundId, navSearch, navStatusFilter]);

  const latestNAV = MOCK_NAV_RECORDS.find(n => n.fundId === fundId && n.status !== 'DRAFT') ?? MOCK_NAV_RECORDS[0];
  const draftNAV = MOCK_NAV_RECORDS.find(n => n.fundId === fundId && n.status === 'DRAFT');

  const handleCalculate = () => {
    setCalculating(true);
    setCalcStep(0);
    let s = 0;
    const timer = setInterval(() => {
      s++;
      setCalcStep(s);
      if (s >= MTM_STEPS.length - 1) {
        clearInterval(timer);
        setCalculating(false);
        setResultVisible(true);
      }
    }, 700);
  };

  const navBreakdownData = latestNAV ? [
    { name: 'Trái phiếu', value: +(latestNAV.breakdown.bondsMV / 1e9).toFixed(1) },
    { name: 'CCTG', value: +(latestNAV.breakdown.cctgMV / 1e9).toFixed(1) },
    { name: 'Cổ phiếu', value: +(latestNAV.breakdown.stocksMV / 1e9).toFixed(1) },
    { name: 'Tiền mặt', value: +(latestNAV.breakdown.cashAndEquiv / 1e9).toFixed(1) },
    { name: 'LDT', value: +(latestNAV.breakdown.accruedIncome / 1e9).toFixed(1) },
  ] : [];

  const navHistoryData = MOCK_NAV_RECORDS.filter(n => n.fundId === fundId && n.status === 'PUBLISHED').slice(-10).map(n => ({
    date: new Date(n.valDate).toLocaleDateString('vi-VN', { month: 'short', day: 'numeric' }),
    'NAV (tỷ)': +(n.navTotal / 1e9).toFixed(0),
    'NAV/đơn vị': n.navPerUnit,
  }));

  const navColumns: TableColumnsType<NAVRecord> = [
    { title: 'Ngày định giá', dataIndex: 'valDate', width: 120, sorter: (a: any, b: any) => a.valDate.localeCompare(b.valDate), defaultSortOrder: 'descend' as const, render: (v: string) => new Date(v).toLocaleDateString('vi-VN') },
    { title: 'NAV tổng (nghìn tỷ)', dataIndex: 'navTotal', align: 'right', width: 160, sorter: (a: any, b: any) => a.navTotal - b.navTotal, render: (v: number) => <Text strong>{fmtTrTy(v)}</Text> },
    { title: 'NAV/đơn vị (₫)', dataIndex: 'navPerUnit', align: 'right', width: 140, sorter: (a: any, b: any) => a.navPerUnit - b.navPerUnit, render: (v: number) => v.toLocaleString('vi-VN') },
    {
      title: 'Thay đổi (₫)', align: 'right', width: 130,
      render: (_, r) => <Text style={{ color: r.changeAmt >= 0 ? '#52c41a' : '#ff4d4f' }}>{r.changeAmt >= 0 ? '+' : ''}{fmtTy(r.changeAmt)}</Text>,
    },
    {
      title: 'Thay đổi (%)', align: 'right', width: 110,
      render: (_, r) => <Text style={{ color: r.changePct >= 0 ? '#52c41a' : '#ff4d4f' }}>{r.changePct >= 0 ? '+' : ''}{fmtPct(r.changePct)}</Text>,
    },
    { title: 'Trạng thái', dataIndex: 'status', width: 120, render: (v: NAVStatus) => <Tag color={NAV_STATUS_CONFIG[v].color}>{NAV_STATUS_CONFIG[v].label}</Tag> },
    { title: 'Xác nhận bởi', dataIndex: 'confirmedBy', width: 140, render: v => v ?? '—' },
    {
      title: 'Thao tác', width: 130, fixed: 'right', align: 'center',
      render: (_, r) => (
        <Space>
          {r.status === 'DRAFT' && <Button size="small" type="primary" icon={<CheckOutlined />} onClick={() => message.success('Đã xác nhận NAV (mock)')}>Xác nhận</Button>}
          {r.status === 'CONFIRMED' && <Button size="small" icon={<CheckCircleOutlined />} onClick={() => message.success('Đã công bố NAV (mock)')}>Công bố</Button>}
          <Button size="small" icon={<DownloadOutlined />} />
        </Space>
      ),
    },
  ];

  return (
    <>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}><Card size="small"><Statistic title="NAV hôm nay (nghìn tỷ)" value={latestNAV ? fmtTrTy(latestNAV.navTotal) : '—'} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="NAV/đơn vị (₫)" value={latestNAV?.navPerUnit.toLocaleString('vi-VN') ?? '—'} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Thay đổi NAV" value={latestNAV ? `${latestNAV.changePct >= 0 ? '+' : ''}${fmtPct(latestNAV.changePct)}` : '—'} valueStyle={{ color: (latestNAV?.changePct ?? 0) >= 0 ? '#52c41a' : '#ff4d4f' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Trạng thái hôm nay" value={draftNAV ? 'Chờ xác nhận' : latestNAV?.status === 'PUBLISHED' ? 'Đã công bố' : 'Đã xác nhận'} /></Card></Col>
      </Row>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={14}>
          <Card title="Tính NAV mới" extra={
            <Space>
              <Select value={fundId} onChange={setFundId} style={{ width: 120 }}
                options={['PIF', 'POF', 'GTF', 'BAF'].map(f => ({ value: f, label: f }))} />
              <DatePicker format="DD/MM/YYYY" />
            </Space>
          }>
            {calcStep >= 0 ? (
              <Steps direction="vertical" current={calcStep} size="small"
                items={MTM_STEPS.map((s, i) => ({
                  title: s.title,
                  description: s.description,
                  status: i < calcStep ? 'finish' : i === calcStep ? 'process' : 'wait',
                }))}
              />
            ) : (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <Text type="secondary">Nhấn "Tính NAV" để bắt đầu quy trình định giá</Text>
              </div>
            )}
            <div style={{ marginTop: 16 }}>
              <Button type="primary" icon={<CalculatorOutlined />} onClick={handleCalculate} loading={calculating}>
                {calculating ? 'Đang tính...' : 'Tính NAV'}
              </Button>
            </div>
          </Card>
        </Col>
        <Col span={10}>
          <Card title="Cơ cấu NAV (tỷ ₫)">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={navBreakdownData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={70} />
                <ReTooltip formatter={(v: number) => [`${v.toFixed(1)} tỷ`]} />
                <Bar dataKey="value" fill="#193665" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      {resultVisible && (
        <>
          <Alert type="success" showIcon icon={<CheckCircleOutlined />} style={{ marginBottom: 12 }}
            message="Tính NAV hoàn tất"
            description="NAV mới đã được tính thành công. Vui lòng kiểm tra và xác nhận."
            action={<Button size="small" type="primary">Xem kết quả</Button>}
          />
        </>
      )}

      <Card title="Lịch sử NAV (NAV/đơn vị)">
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={navHistoryData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} />
            <YAxis tickFormatter={(v: number) => v.toLocaleString('vi-VN')} tick={{ fontSize: 10 }} />
            <ReTooltip formatter={(v: number) => [v.toLocaleString('vi-VN'), 'NAV/đơn vị']} />
            <Line type="monotone" dataKey="NAV/đơn vị" stroke="#193665" dot={false} strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      <div style={{ marginTop: 16 }}>
        <Title level={5} style={{ marginBottom: 8 }}>Lịch sử NAV</Title>
        <Row gutter={8} style={{ marginBottom: 8 }}>
          <Col><Input allowClear placeholder="Tìm ngày, người xác nhận..." prefix={<SearchOutlined />} style={{ width: 230 }} value={navSearch} onChange={e => setNavSearch(e.target.value)} /></Col>
          <Col><Select value={navStatusFilter} onChange={setNavStatusFilter} style={{ width: 180 }} options={[{ value: 'ALL', label: 'Tất cả trạng thái' }, ...Object.entries(NAV_STATUS_CONFIG).map(([v, c]) => ({ value: v, label: c.label }))]} /></Col>
          <Col flex="auto" />
          <Col><Button icon={<DownloadOutlined />}>Xuất Excel</Button></Col>
        </Row>
        <Table columns={navColumns} dataSource={filteredNAV} rowKey="id" size="small" pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (t, r) => `${r[0]}–${r[1]} / ${t} bản ghi` }} scroll={{ x: 1000 }} />
      </div>
    </>
  );
};

// ── Bank Reconciliation Tab ────────────────────────────────────────────────────
const BankReconciliationTab: React.FC = () => {
  const [rows, setRows] = useState<BankReconRow[]>(MOCK_BANK_RECON);
  const [filterStatus, setFilterStatus] = useState<ReconcileStatus | 'ALL'>('ALL');
  const [importing, setImporting] = useState(false);
  const [autoMatching, setAutoMatching] = useState(false);

  const displayed = filterStatus === 'ALL' ? rows : rows.filter(r => r.status === filterStatus);
  const unmatchedCount = rows.filter(r => r.status === 'UNMATCHED').length;
  const matchedCount = rows.filter(r => r.status === 'MATCHED').length;
  const partialCount = rows.filter(r => r.status === 'PARTIAL').length;
  const totalDiff = rows.reduce((s, r) => s + Math.abs(r.difference), 0);

  const handleAutoMatch = () => {
    setAutoMatching(true);
    setTimeout(() => {
      setRows(prev => prev.map(r => r.status === 'PARTIAL' ? { ...r, status: 'MATCHED', difference: 0, systemAmount: r.bankAmount } : r));
      setAutoMatching(false);
      message.success('Đã tự động khớp các giao dịch xấp xỉ!');
    }, 1500);
  };

  const bankColumns: TableColumnsType<BankReconRow> = [
    {
      title: 'Ngân hàng — Giao dịch', render: (_, r) => r.bankRef ? (
        <Space direction="vertical" size={0}>
          <Text strong style={{ fontFamily: 'monospace', fontSize: 11 }}>{r.bankRef}</Text>
          <Text style={{ fontSize: 12 }}>{r.bankDescription}</Text>
          <Text type="secondary" style={{ fontSize: 11 }}>{r.bankDate}</Text>
        </Space>
      ) : <Text type="secondary">— (Không có giao dịch NH)</Text>,
      width: 230,
    },
    {
      title: 'Số tiền NH (tỷ)', align: 'right', width: 140,
      render: (_, r) => r.bankAmount !== 0 ? (
        <Text style={{ color: r.bankAmount >= 0 ? '#52c41a' : '#ff4d4f' }} strong>{fmtTy(r.bankAmount)}</Text>
      ) : '—',
    },
    {
      title: 'Trạng thái khớp', dataIndex: 'status', width: 130, align: 'center',
      render: (v: ReconcileStatus) => <Tag color={RECON_STATUS_CONFIG[v].color}>{RECON_STATUS_CONFIG[v].label}</Tag>,
    },
    {
      title: 'Hệ thống — Giao dịch', render: (_, r) => r.systemRef ? (
        <Space direction="vertical" size={0}>
          <Text strong style={{ fontFamily: 'monospace', fontSize: 11 }}>{r.systemRef}</Text>
          <Text style={{ fontSize: 12 }}>{r.systemDescription}</Text>
          <Text type="secondary" style={{ fontSize: 11 }}>{r.systemDate}</Text>
        </Space>
      ) : <Text type="secondary">— (Chưa tìm thấy)</Text>,
      width: 230,
    },
    {
      title: 'Số tiền HT (tỷ)', align: 'right', width: 140,
      render: (_, r) => r.systemAmount != null ? (
        <Text style={{ color: r.systemAmount >= 0 ? '#52c41a' : '#ff4d4f' }} strong>{fmtTy(r.systemAmount)}</Text>
      ) : '—',
    },
    {
      title: 'Chênh lệch (tỷ)', align: 'right', width: 130,
      render: (_, r) => r.difference !== 0 ? (
        <Text style={{ color: '#ff4d4f' }} strong>{fmtTy(r.difference)}</Text>
      ) : <Text style={{ color: '#52c41a' }}>✓ 0</Text>,
    },
    {
      title: 'Thao tác', fixed: 'right', width: 110, align: 'center',
      render: (_, r) => r.status !== 'MATCHED' ? (
        <Button size="small" icon={<SyncOutlined />} onClick={() => {
          setRows(prev => prev.map(x => x.id === r.id ? { ...x, status: 'MATCHED', difference: 0 } : x));
          message.success('Đã ghép thủ công');
        }}>Ghép</Button>
      ) : <CheckCircleOutlined style={{ color: '#52c41a' }} />,
    },
  ];

  return (
    <>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}><Card size="small"><Statistic title="Đã khớp" value={matchedCount} valueStyle={{ color: '#52c41a' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Chưa khớp" value={unmatchedCount} valueStyle={{ color: unmatchedCount > 0 ? '#ff4d4f' : '#52c41a' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Khớp một phần" value={partialCount} valueStyle={{ color: partialCount > 0 ? '#fa8c16' : '#52c41a' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Tổng chênh lệch (tỷ)" value={fmtTy(totalDiff)} valueStyle={{ color: totalDiff > 0 ? '#ff4d4f' : '#52c41a' }} /></Card></Col>
      </Row>

      {unmatchedCount > 0 && (
        <Alert type="warning" showIcon style={{ marginBottom: 12 }}
          message={`${unmatchedCount} giao dịch chưa được khớp. Vui lòng kiểm tra và ghép thủ công hoặc điều chỉnh hệ thống.`}
        />
      )}

      <Row gutter={8} style={{ marginBottom: 12 }}>
        <Col>
          <Upload accept=".xlsx,.xls,.csv" beforeUpload={() => false} showUploadList={false}
            onChange={() => { setImporting(true); setTimeout(() => { setImporting(false); message.success('Import sao kê NH thành công!'); }, 1200); }}>
            <Button icon={<UploadOutlined />} loading={importing}>Import sao kê NH</Button>
          </Upload>
        </Col>
        <Col>
          <Select value={filterStatus} onChange={v => setFilterStatus(v as ReconcileStatus | 'ALL')} style={{ width: 160 }}
            options={[{ value: 'ALL', label: 'Tất cả' }, ...Object.entries(RECON_STATUS_CONFIG).map(([v, c]) => ({ value: v, label: c.label }))]} />
        </Col>
        <Col>
          <RangePicker format="DD/MM/YYYY" />
        </Col>
        <Col flex="auto" />
        <Col>
          <Button icon={<SyncOutlined spin={autoMatching} />} onClick={handleAutoMatch} loading={autoMatching} type="primary" ghost>
            Tự động khớp
          </Button>
        </Col>
        <Col><Button icon={<DownloadOutlined />}>Xuất báo cáo</Button></Col>
      </Row>

      <Table
        columns={bankColumns}
        dataSource={displayed}
        rowKey="id"
        size="small"
        scroll={{ x: 1200 }}
        pagination={false}
        rowClassName={r => r.status === 'UNMATCHED' ? 'ant-table-row-error' : r.status === 'PARTIAL' ? 'ant-table-row-warning' : ''}
      />
    </>
  );
};

// ── Fee Management Tab ─────────────────────────────────────────────────────────
const FeeManagementTab: React.FC = () => {
  const [filterFeeFund, setFilterFeeFund] = useState<string | null>(null);
  const [filterFeeType, setFilterFeeType] = useState<string | null>(null);
  const [feeSearch, setFeeSearch] = useState('');
  const FEE_STATUS_CONFIG = {
    ACCRUED: { color: 'default', label: 'Đang trích' },
    INVOICED: { color: 'processing', label: 'Đã xuất hóa đơn' },
    PAID: { color: 'success', label: 'Đã thanh toán' },
  };

  const columns: TableColumnsType<FeeRecord> = [
    { title: 'Quỹ', dataIndex: 'fundId', width: 70, render: v => <Tag color="geekblue">{v}</Tag> },
    { title: 'Loại phí', dataIndex: 'feeType', width: 140, render: (v: FeeType) => <Tag color="purple">{FEE_LABELS[v]}</Tag> },
    { title: 'Kỳ', dataIndex: 'period', width: 90 },
    { title: 'AUM (tỷ)', dataIndex: 'aum', align: 'right', width: 130, render: v => fmtTy(v) },
    { title: 'Tỷ lệ', dataIndex: 'rate', align: 'right', width: 90, render: v => v > 0 ? `${(v * 365 * 100).toFixed(2)}%/năm` : 'Cố định' },
    { title: 'Số phí (tỷ)', dataIndex: 'amount', align: 'right', width: 120, render: v => <Text strong>{fmtTy(v)}</Text>, sorter: (a, b) => a.amount - b.amount },
    { title: 'Đã trích (tỷ)', dataIndex: 'accruedAmount', align: 'right', width: 120, render: v => fmtTy(v) },
    { title: 'Trạng thái', dataIndex: 'status', width: 140, render: (v: keyof typeof FEE_STATUS_CONFIG) => <Tag color={FEE_STATUS_CONFIG[v].color}>{FEE_STATUS_CONFIG[v].label}</Tag> },
    { title: 'Hạn thanh toán', dataIndex: 'dueDate', width: 130 },
    { title: 'Đối tác', dataIndex: 'counterparty', width: 180, ellipsis: true },
    {
      title: 'Thao tác', fixed: 'right', width: 110, align: 'center',
      render: (_, r) => (
        <Space>
          {r.status === 'ACCRUED' && <Button size="small" icon={<EditOutlined />} onClick={() => message.info('Xuất hóa đơn (mock)')}>Xuất HĐ</Button>}
          {r.status === 'INVOICED' && <Button size="small" type="primary" icon={<CheckCircleOutlined />} onClick={() => message.success('Đã thanh toán (mock)')}>Xác nhận TT</Button>}
          {r.status === 'PAID' && <Button size="small" icon={<DownloadOutlined />}>Chứng từ</Button>}
        </Space>
      ),
    },
  ];

  const filteredFees = useMemo(() => MOCK_FEE_RECORDS.filter(r => {
    if (filterFeeFund && r.fundId !== filterFeeFund) return false;
    if (filterFeeType && r.feeType !== filterFeeType) return false;
    if (feeSearch) {
      const q = feeSearch.toLowerCase();
      if (!r.counterparty.toLowerCase().includes(q) && !r.period.toLowerCase().includes(q)) return false;
    }
    return true;
  }), [filterFeeFund, filterFeeType, feeSearch]);

  const totalFees = filteredFees.reduce((s, r) => s + r.amount, 0);
  const unpaidFees = filteredFees.filter(r => r.status !== 'PAID').reduce((s, r) => s + r.amount, 0);

  return (
    <>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}><Card size="small"><Statistic title="Tổng phí kỳ này (tỷ)" value={fmtTy(totalFees)} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Chưa thanh toán (tỷ)" value={fmtTy(unpaidFees)} valueStyle={{ color: unpaidFees > 0 ? '#fa8c16' : '#52c41a' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Đã thanh toán" value={filteredFees.filter(r => r.status === 'PAID').length} valueStyle={{ color: '#52c41a' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Đến hạn trong 7 ngày" value={filteredFees.filter(r => r.status !== 'PAID' && new Date(r.dueDate) <= new Date(Date.now() + 7 * 86400000)).length} valueStyle={{ color: '#ff4d4f' }} /></Card></Col>
      </Row>

      <Row gutter={8} align="middle" style={{ marginBottom: 12 }}>
        <Col><Input allowClear prefix={<SearchOutlined />} placeholder="Tìm đối tác, kỳ..." style={{ width: 230 }} value={feeSearch} onChange={e => setFeeSearch(e.target.value)} /></Col>
        <Col><Select placeholder="Lọc quỹ" allowClear style={{ width: 100 }} value={filterFeeFund} onChange={v => setFilterFeeFund(v ?? null)} options={['PIF', 'POF', 'GTF', 'BAF'].map(f => ({ value: f, label: f }))} /></Col>
        <Col><Select placeholder="Loại phí" allowClear style={{ width: 160 }} value={filterFeeType} onChange={v => setFilterFeeType(v ?? null)} options={Object.entries(FEE_LABELS).map(([v, l]) => ({ value: v, label: l }))} /></Col>
        <Col flex="auto" />
        <Col><Button icon={<DownloadOutlined />}>Xuất Excel</Button></Col>
      </Row>

      <Table columns={columns} dataSource={filteredFees} rowKey="id" size="small" scroll={{ x: 1400 }} pagination={{ pageSize: 15, showSizeChanger: true, showTotal: (t, r) => `${r[0]}–${r[1]} / ${t} bản ghi` }} />
    </>
  );
};

// ── Main Index Page ────────────────────────────────────────────────────────────
import { useNavigate, useParams } from 'react-router-dom';

const FundAccountingIndexPage: React.FC = () => {
  const navigate = useNavigate();
  const { '*': wildcard = '' } = useParams<{ '*': string }>();
  const tabKey = wildcard.split('/')[0] || 'nav';

  return (
    <div>
      <Title level={3} style={{ marginBottom: 20 }}>Back Office — Kế toán Quỹ</Title>
      <Tabs
        activeKey={tabKey}
        onChange={key => navigate(`/fund-accounting/${key}`)}
        type="card"
        items={[
          { key: 'nav',        label: 'Tính NAV',    children: <NAVCalculationTab /> },
          { key: 'bank-recon', label: 'Đối soát NH', children: <BankReconciliationTab /> },
          { key: 'fees',       label: 'Quản lý Phí', children: <FeeManagementTab /> },
        ]}
      />
    </div>
  );
};

export default FundAccountingIndexPage;
