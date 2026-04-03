import React, { useState, useRef, useMemo, useCallback } from 'react';
import {
  Row, Col, Card, Select, Button, Typography, Space, Statistic, Table,
  Tag, Input, Alert, Modal, Divider, message, Tooltip, Segmented,
  Badge,
} from 'antd';
import type { TableColumnsType } from 'antd';
import {
  ArrowUpOutlined, ArrowDownOutlined, WarningOutlined, FilePdfOutlined,
  SearchOutlined, FileExcelOutlined, UserOutlined, BankOutlined,
  TrophyOutlined, SyncOutlined,
} from '@ant-design/icons';
import {
  PieChart, Pie, Cell, BarChart, Bar, AreaChart, Area,
  ComposedChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip,
  Legend, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import * as XLSX from 'xlsx';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import type { Shareholder } from '../../../types/shareholder';
import {
  MOCK_SHAREHOLDERS_BY_FUND, MOCK_SHAREHOLDERS_PREV_BY_FUND,
  MONTHLY_TREND, buildSizeBuckets, FUND_NAV_PER_UNIT, FUND_TOTAL_UNITS,
  MOCK_IMPORT_RECORDS, LATEST_MONTH_STR, CURRENT_MONTH_STR,
} from './shareholder.mock';
import ShareholderDetailDrawer from './ShareholderDetailDrawer';

const { Text, Title } = Typography;

// ─── Colour tokens ────────────────────────────────────────────────────────────
const C = { navy: '#193665', red: '#E32026', green: '#52c41a', sky: '#0ea5e9', teal: '#14b8a6', orange: '#fa8c16', violet: '#8b5cf6' };
const PIE2 = [C.navy, C.sky];

// ─── Formatters ───────────────────────────────────────────────────────────────
const fmtTy = (v: number) => `${(v / 1e9).toFixed(2)} tỷ`;

// ─── Current-month reminder banner ───────────────────────────────────────────
function getReminder(fundId: string): 'NONE' | 'WARN' | 'DANGER' {
  const today = new Date();
  const day = today.getDate();
  const hasImport = MOCK_IMPORT_RECORDS.some(r =>
    r.fundId === fundId && r.importMonth === CURRENT_MONTH_STR && r.status === 'CONFIRMED'
  );
  if (hasImport) return 'NONE';
  if (day <= 5) return 'WARN';
  return 'DANGER';
}

// ─── Reminder Banner ──────────────────────────────────────────────────────────
const ReminderBanner: React.FC<{ fundId: string; onImportClick: () => void }> = ({ fundId, onImportClick }) => {
  const level = getReminder(fundId);
  if (level === 'NONE') return null;

  const [yy, mm] = CURRENT_MONTH_STR.split('-');
  const monthLabel = `${mm}/${yy}`;
  return (
    <Alert
      type={level === 'WARN' ? 'warning' : 'error'}
      showIcon
      icon={<WarningOutlined />}
      message={
        <Space>
          <Text strong>Chưa có dữ liệu cổ đông tháng {monthLabel}.</Text>
          <Button size="small" type={level === 'DANGER' ? 'primary' : 'default'}
            danger={level === 'DANGER'}
            onClick={onImportClick}>
            Import ngay →
          </Button>
        </Space>
      }
      style={{ marginBottom: 12 }}
    />
  );
};

// ─── PDF Export ───────────────────────────────────────────────────────────────
async function exportToPDF(
  fundId: string,
  month: string,
  shareholders: Shareholder[],
  reportRef: React.RefObject<HTMLDivElement | null>,
) {
  message.loading({ content: 'Đang tạo PDF...', key: 'pdf' });
  try {
    if (!reportRef.current) throw new Error('Report ref not found');
    const canvas = await html2canvas(reportRef.current, { scale: 1.5, useCORS: true, logging: false });
    const imgData = canvas.toDataURL('image/png');

    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();

    // Cover page
    pdf.setFillColor(25, 54, 101);
    pdf.rect(0, 0, pageW, 50, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(20);
    pdf.text('BÁO CÁO CỔ ĐÔNG', pageW / 2, 25, { align: 'center' });
    pdf.setFontSize(13);
    pdf.text(`${fundId === 'PIF' ? 'PVI Income Fund' : 'PVI Opportunities Fund'} (${fundId})`, pageW / 2, 35, { align: 'center' });
    pdf.text(`Tháng ${month.split('-').reverse().join('/')}`, pageW / 2, 43, { align: 'center' });
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(11);
    pdf.text(`Tổng cổ đông: ${shareholders.length}`, 20, 65);
    pdf.text(`Tổng CCQ lưu hành: ${FUND_TOTAL_UNITS[fundId].toLocaleString('vi-VN')} CCQ`, 20, 72);
    pdf.text(`Giá trị NAV: ${((FUND_TOTAL_UNITS[fundId] * FUND_NAV_PER_UNIT[fundId]) / 1e12).toFixed(4)} nghìn tỷ ₫`, 20, 79);
    pdf.text(`Ngày lập báo cáo: ${new Date().toLocaleDateString('vi-VN')}`, 20, 86);

    // Dashboard screenshot (page 2)
    pdf.addPage();
    const imgH = (canvas.height / canvas.width) * pageW;
    if (imgH <= pageH) {
      pdf.addImage(imgData, 'PNG', 0, 0, pageW, imgH);
    } else {
      // Split into pages
      let yOffset = 0;
      while (yOffset < imgH) {
        if (yOffset > 0) pdf.addPage();
        const clipH = Math.min(pageH, imgH - yOffset);
        const srcY  = yOffset / imgH * canvas.height;
        const srcH  = clipH / imgH * canvas.height;
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width  = canvas.width;
        tempCanvas.height = srcH;
        tempCanvas.getContext('2d')?.drawImage(canvas, 0, srcY, canvas.width, srcH, 0, 0, canvas.width, srcH);
        pdf.addImage(tempCanvas.toDataURL('image/png'), 'PNG', 0, 0, pageW, clipH);
        yOffset += pageH;
      }
    }

    // Top 20 table (page 3)
    pdf.addPage();
    pdf.setFontSize(13);
    pdf.setTextColor(25, 54, 101);
    pdf.text('Top 20 Cổ đông lớn nhất', 15, 15);
    pdf.setFontSize(9);
    pdf.setTextColor(0, 0, 0);
    const top20 = [...shareholders].sort((a, b) => b.ownershipPercent - a.ownershipPercent).slice(0, 20);
    const rowH = 8;
    const headers = ['STT', 'Tên cổ đông', 'Loại', 'Số CCQ', '% Sở hữu', 'NAV (tỷ)'];
    const colW   = [10, 65, 22, 28, 22, 22];
    let y = 25;
    pdf.setFillColor(230, 235, 245);
    pdf.rect(15, y - 5, 165, rowH, 'F');
    let x = 15;
    headers.forEach((h, i) => { pdf.text(h, x + 1, y); x += colW[i]; });
    y += rowH;
    top20.forEach((s, idx) => {
      if (y > pageH - 15) { pdf.addPage(); y = 20; }
      if (idx % 2 === 0) { pdf.setFillColor(248, 250, 252); pdf.rect(15, y - 5, 165, rowH, 'F'); }
      let cx = 15;
      [
        String(idx + 1),
        s.shareholderName.slice(0, 35),
        s.shareholderType === 'ORGANIZATION' ? 'Tổ chức' : 'Cá nhân',
        s.unitsHeld.toLocaleString('vi-VN'),
        s.ownershipPercent.toFixed(4) + '%',
        (s.navValue / 1e9).toFixed(2),
      ].forEach((cell, ci) => { pdf.text(cell, cx + 1, y); cx += colW[ci]; });
      y += rowH;
    });

    // Signature page
    pdf.addPage();
    pdf.setFontSize(12);
    pdf.setTextColor(25, 54, 101);
    pdf.text('Xác nhận của Bộ phận Kế toán Quỹ', pageW / 2, 100, { align: 'center' });
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(10);
    pdf.text('Ngày: _____ / _____ / _______', 40, 140);
    pdf.text('Người lập: _______________________', 40, 155);
    pdf.text('Người kiểm soát: _______________________', 40, 170);
    pdf.line(40, 210, 110, 210);
    pdf.text('Ký tên', 65, 215, { align: 'center' });
    pdf.line(130, 210, 200, 210);
    pdf.text('Kiểm soát', 165, 215, { align: 'center' });

    const filename = `BaoCaoCoDong_${fundId}_${month}.pdf`;
    pdf.save(filename);
    message.success({ content: `Đã xuất ${filename}`, key: 'pdf', duration: 3 });
  } catch (err) {
    message.error({ content: 'Lỗi xuất PDF: ' + String(err), key: 'pdf' });
  }
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
const ShareholderDashboardPage: React.FC<{ onImportClick?: () => void }> = ({ onImportClick }) => {
  const [fundId, setFundId] = useState('PIF');
  const [month, setMonth]   = useState(LATEST_MONTH_STR);
  const [search, setSearch]   = useState('');
  const [typeFilter, setTypeFilter]   = useState<'ALL' | 'INDIVIDUAL' | 'ORGANIZATION'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'REDEEMED' | 'PARTIAL_REDEEM'>('ALL');
  const [drawerSh, setDrawerSh] = useState<Shareholder | null>(null);
  const [pdfModalOpen, setPdfModalOpen] = useState(false);
  const [groupBy, setGroupBy] = useState<'none' | 'type' | 'status'>('none');
  const [pieBy, setPieBy] = useState<'count' | 'nav'>('count');
  const reportRef = useRef<HTMLDivElement>(null);

  const shareholders = useMemo(() => MOCK_SHAREHOLDERS_BY_FUND[fundId] ?? [], [fundId]);
  const prevShareholders = useMemo(() => MOCK_SHAREHOLDERS_PREV_BY_FUND[fundId] ?? [], [fundId]);
  const trend = useMemo(() => MONTHLY_TREND[fundId] ?? [], [fundId]);
  const sizeBuckets = useMemo(() => buildSizeBuckets(shareholders), [shareholders]);
  const latestImport = MOCK_IMPORT_RECORDS.find(r => r.fundId === fundId && r.importMonth === month);

  const active = shareholders.filter(s => s.status !== 'REDEEMED');
  const totalUnits = FUND_TOTAL_UNITS[fundId];
  const navPerUnit = FUND_NAV_PER_UNIT[fundId];
  const totalNAV   = totalUnits * navPerUnit;

  const orgCount = active.filter(s => s.shareholderType === 'ORGANIZATION').length;
  const indCount = active.filter(s => s.shareholderType === 'INDIVIDUAL').length;
  const prevActive = prevShareholders.filter(s => s.status !== 'REDEEMED');
  const deltaTotal = active.length - prevActive.length;

  const biggestSh = [...active].sort((a, b) => b.ownershipPercent - a.ownershipPercent)[0];

  // Charts data
  const pieData = pieBy === 'count'
    ? [{ name: 'Cá nhân', value: indCount }, { name: 'Tổ chức', value: orgCount }]
    : [
        { name: 'Cá nhân', value: +active.filter(s => s.shareholderType === 'INDIVIDUAL').reduce((s, sh) => s + sh.navValue, 0).toFixed(0) },
        { name: 'Tổ chức', value: +active.filter(s => s.shareholderType === 'ORGANIZATION').reduce((s, sh) => s + sh.navValue, 0).toFixed(0) },
      ];

  const top10 = [...active]
    .sort((a, b) => b.ownershipPercent - a.ownershipPercent)
    .slice(0, 10)
    .map(s => ({
      name: s.shareholderName.length > 22 ? s.shareholderName.slice(0, 22) + '…' : s.shareholderName,
      fullName: s.shareholderName,
      pct: +s.ownershipPercent.toFixed(4),
      nav: fmtTy(s.navValue),
      type: s.shareholderType,
      fill: s.shareholderType === 'ORGANIZATION' ? C.navy : C.teal,
    }));

  const statusDonut = [
    { name: 'Đang nắm giữ',    value: shareholders.filter(s => s.status === 'ACTIVE').length,         fill: C.green   },
    { name: 'Rút một phần',    value: shareholders.filter(s => s.status === 'PARTIAL_REDEEM').length,  fill: C.orange  },
    { name: 'Đã rút toàn bộ', value: shareholders.filter(s => s.status === 'REDEEMED').length,         fill: C.red     },
  ];

  // Concentration alert
  const top1Pct = active[0]?.ownershipPercent ?? 0;
  const top10TotalPct = top10.reduce((s, r) => s + r.pct, 0);
  const concentrationAlerts: Array<{ type: 'error' | 'warning'; msg: string }> = [];
  if (top1Pct >= 34) concentrationAlerts.push({ type: 'error', msg: `Cổ đông ${biggestSh?.shareholderName ?? '—'} nắm giữ ${top1Pct.toFixed(2)}% — tiệm cận ngưỡng 35% (PVIAM-50)` });
  if (top10TotalPct > 75) concentrationAlerts.push({ type: 'warning', msg: `Top 10 cổ đông nắm ${top10TotalPct.toFixed(1)}% tổng CCQ — rủi ro tập trung cao` });

  // Table
  const filtered = useMemo(() => shareholders.filter(s => {
    const q = search.toLowerCase();
    const matchQ = !q || s.shareholderName.toLowerCase().includes(q) || s.shareholderId.toLowerCase().includes(q) || s.idNumber.includes(q);
    const matchT = typeFilter === 'ALL' || s.shareholderType === typeFilter;
    const matchS = statusFilter === 'ALL' || s.status === statusFilter;
    return matchQ && matchT && matchS;
  }), [shareholders, search, typeFilter, statusFilter]);

  const groupedEntries = useMemo(() => {
    if (groupBy === 'none') return null;
    const groups: Record<string, Shareholder[]> = groupBy === 'type'
      ? { 'Tổ chức': filtered.filter(s => s.shareholderType === 'ORGANIZATION'), 'Cá nhân': filtered.filter(s => s.shareholderType === 'INDIVIDUAL') }
      : { 'Đang nắm giữ': filtered.filter(s => s.status === 'ACTIVE'), 'Rút một phần': filtered.filter(s => s.status === 'PARTIAL_REDEEM'), 'Đã rút toàn bộ': filtered.filter(s => s.status === 'REDEEMED') };
    return Object.entries(groups).filter(([, rows]) => rows.length > 0);
  }, [filtered, groupBy]);

  const exportExcel = useCallback(() => {
    const rows = filtered.map(s => ({
      'Mã CĐ': s.shareholderId,
      'Tên cổ đông': s.shareholderName,
      'Loại': s.shareholderType === 'ORGANIZATION' ? 'Tổ chức' : 'Cá nhân',
      'CCCD/MST': s.idNumber,
      'Địa chỉ': s.address,
      'Số CCQ': s.unitsHeld,
      '% Sở hữu': s.ownershipPercent,
      'Giá trị NAV (₫)': s.navValue,
      'Ngày đăng ký': s.subscriptionDate,
      'Trạng thái': s.status,
    }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), 'Cổ đông');
    XLSX.writeFile(wb, `DanhSachCoDong_${fundId}_${month}.xlsx`);
  }, [filtered, fundId, month]);

  const tableCols: TableColumnsType<Shareholder> = [
    { title: 'Mã CĐ', dataIndex: 'shareholderId', width: 140, render: v => <Text code style={{ fontSize: 11 }}>{v}</Text> },
    { title: 'Tên cổ đông', dataIndex: 'shareholderName', ellipsis: true,
      render: (v, r) => <a onClick={() => setDrawerSh(r)} style={{ color: C.navy }}>{v}</a> },
    { title: 'Loại', dataIndex: 'shareholderType', width: 90,
      render: v => <Tag color={v === 'ORGANIZATION' ? 'blue' : 'default'} style={{ fontSize: 11 }}>
        {v === 'ORGANIZATION' ? <><BankOutlined /> Tổ chức</> : <><UserOutlined /> Cá nhân</>}
      </Tag> },
    { title: 'CCCD/MST', dataIndex: 'idNumber', width: 130, ellipsis: true },
    { title: 'Số CCQ', dataIndex: 'unitsHeld', align: 'right', width: 120, sorter: (a, b) => a.unitsHeld - b.unitsHeld,
      render: v => v.toLocaleString('vi-VN') },
    { title: '% Sở hữu', dataIndex: 'ownershipPercent', align: 'right', width: 100, sorter: (a, b) => a.ownershipPercent - b.ownershipPercent,
      render: v => <Text strong>{v.toFixed(4)}%</Text> },
    { title: 'Giá trị NAV', dataIndex: 'navValue', align: 'right', width: 120, sorter: (a, b) => a.navValue - b.navValue,
      render: v => fmtTy(v) },
    { title: 'Ngày đăng ký', dataIndex: 'subscriptionDate', width: 120 },
    { title: 'Trạng thái', dataIndex: 'status', width: 130,
      render: v => <Tag color={v === 'ACTIVE' ? 'success' : v === 'REDEEMED' ? 'error' : 'warning'}>
        {v === 'ACTIVE' ? 'Đang nắm giữ' : v === 'REDEEMED' ? 'Đã rút' : 'Rút một phần'}
      </Tag> },
  ];

  return (
    <Space direction="vertical" style={{ width: '100%' }} size={16}>
      {/* Reminder */}
      <ReminderBanner fundId={fundId} onImportClick={() => onImportClick?.()} />

      {/* Header */}
      <Row align="middle" justify="space-between">
        <Col>
          <Title level={4} style={{ margin: 0 }}>Dashboard Cổ đông</Title>
          {latestImport && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              Cập nhật lần cuối: {new Date(latestImport.importedAt).toLocaleDateString('vi-VN')} bởi {latestImport.importedBy}
            </Text>
          )}
        </Col>
        <Col>
          <Space>
            <Select value={fundId} onChange={setFundId} style={{ width: 220 }}
              options={[{ value: 'PIF', label: 'PVI Income Fund (PIF)' }, { value: 'POF', label: 'PVI Opportunities Fund (POF)' }]} />
            <Select value={month} onChange={setMonth} style={{ width: 120 }}
              options={[{ value: '2026-02', label: 'T2/2026' }, { value: '2026-01', label: 'T1/2026' }, { value: '2025-12', label: 'T12/2025' }]} />
            <Button type="primary" icon={<FilePdfOutlined />} onClick={() => setPdfModalOpen(true)}
              style={{ background: C.red }}>
              Xuất báo cáo PDF
            </Button>
          </Space>
        </Col>
      </Row>

      {/* Main report area (captured for PDF) */}
      <div ref={reportRef}>
        {/* ── SECTION 1: KPI Bar ── */}
        <Row gutter={12} style={{ marginBottom: 16 }}>
          {[
            {
              title: 'Tổng số cổ đông', value: active.length,
              suffix: deltaTotal > 0 ? <Text style={{ color: C.green, fontSize: 11 }}><ArrowUpOutlined />+{deltaTotal} so với tháng trước</Text>
                : deltaTotal < 0 ? <Text style={{ color: C.red, fontSize: 11 }}><ArrowDownOutlined />{deltaTotal}</Text>
                : <Text type="secondary" style={{ fontSize: 11 }}>Không đổi</Text>,
              color: C.navy,
            },
            { title: 'Tổng CCQ lưu hành', value: `${(totalUnits / 1e6).toFixed(3)}M`, suffix: null, color: C.navy },
            { title: 'Tổng giá trị NAV', value: `${(totalNAV / 1e12).toFixed(4)} nghìn tỷ`, suffix: <Text type="secondary" style={{ fontSize: 11 }}>{fmtTy(navPerUnit * 1)} / CCQ</Text>, color: C.green },
            { title: 'Cổ đông lớn nhất', value: biggestSh?.shareholderName?.split(' ').slice(-2).join(' ') ?? '—',
              suffix: <Text type="secondary" style={{ fontSize: 11 }}>{biggestSh?.ownershipPercent?.toFixed(2)}% sở hữu</Text>, color: C.orange },
          ].map(m => (
            <Col span={6} key={m.title}>
              <Card size="small" style={{ borderTop: `3px solid ${m.color}` }}>
                <Text type="secondary" style={{ fontSize: 11 }}>{m.title}</Text>
                <div style={{ fontSize: 15, fontWeight: 700, color: m.color, margin: '2px 0' }}>{m.value}</div>
                {m.suffix}
              </Card>
            </Col>
          ))}
        </Row>

        {/* ── SECTION 2: Charts row 1 ── */}
        <Row gutter={12} style={{ marginBottom: 16 }}>
          {/* Pie: cơ cấu */}
          <Col span={8}>
            <Card size="small" title="Cơ cấu cổ đông"
              extra={
                <Segmented size="small" value={pieBy} onChange={v => setPieBy(v as 'count' | 'nav')}
                  options={[{ label: 'Số lượng', value: 'count' }, { label: 'NAV', value: 'nav' }]} />
              }>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%"
                    innerRadius={55} outerRadius={80}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                    labelLine={true} fontSize={11}>
                    {pieData.map((_, i) => <Cell key={i} fill={PIE2[i]} />)}
                  </Pie>
                  <ReTooltip formatter={(v: number) => [pieBy === 'count' ? `${v} cổ đông` : fmtTy(v)]} />
                </PieChart>
              </ResponsiveContainer>
              <Row justify="center" gutter={12}>
                <Col><Badge color={C.navy} text={`Cá nhân: ${indCount}`} style={{ fontSize: 11 }} /></Col>
                <Col><Badge color={C.sky}  text={`Tổ chức: ${orgCount}`} style={{ fontSize: 11 }} /></Col>
              </Row>
            </Card>
          </Col>

          {/* Horizontal Bar: top 10 */}
          <Col span={10}>
            <Card size="small" title="Top 10 cổ đông lớn nhất (% sở hữu)">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={top10} layout="vertical" barSize={12} margin={{ left: 20, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" domain={[0, Math.max(...top10.map(t => t.pct)) * 1.2]} tick={{ fontSize: 9 }} tickFormatter={v => `${v}%`} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 9 }} width={130} />
                  <ReTooltip formatter={(v: number, _n, p) => [`${v.toFixed(4)}% — ${p.payload.nav}`]} />
                  <ReferenceLine x={5} stroke={C.red} strokeDasharray="4 2" label={{ value: '5%', position: 'top', fontSize: 9, fill: C.red }} />
                  <Bar dataKey="pct" name="% Sở hữu" radius={[0, 4, 4, 0]}>
                    {top10.map((t, i) => <Cell key={i} fill={t.fill} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </Col>

          {/* Line+Bar combo: monthly trend */}
          <Col span={6}>
            <Card size="small" title="Biến động cổ đông (12 tháng)">
              <ResponsiveContainer width="100%" height={220}>
                <ComposedChart data={trend} margin={{ left: -10, right: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" tick={{ fontSize: 8 }} tickFormatter={v => v.slice(5)} />
                  <YAxis yAxisId="bar" orientation="left" tick={{ fontSize: 8 }} />
                  <YAxis yAxisId="line" orientation="right" tick={{ fontSize: 8 }} />
                  <ReTooltip />
                  <Bar yAxisId="bar" dataKey="newIn"    name="Đăng ký mới"   fill={C.green} opacity={0.8} radius={[2, 2, 0, 0]} />
                  <Bar yAxisId="bar" dataKey="redeemed" name="Rút vốn"        fill={C.red}   opacity={0.8} radius={[2, 2, 0, 0]} />
                  <Line yAxisId="line" type="monotone" dataKey="total" name="Tổng CĐ" stroke={C.navy} strokeWidth={2} dot={{ r: 2 }} />
                </ComposedChart>
              </ResponsiveContainer>
            </Card>
          </Col>
        </Row>

        {/* ── SECTION 3: Charts row 2 ── */}
        <Row gutter={12} style={{ marginBottom: 16 }}>
          {/* Histogram: size distribution */}
          <Col span={8}>
            <Card size="small" title="Phân phối quy mô sở hữu (NAV)">
              <ResponsiveContainer width="100%" height={170}>
                <BarChart data={sizeBuckets} margin={{ bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 9 }} angle={-25} textAnchor="end" height={50} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <ReTooltip formatter={(v: number) => [`${v} cổ đông`]} />
                  <Bar dataKey="count" name="Số cổ đông" fill={C.sky} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </Col>

          {/* Stacked Area: concentration over time */}
          <Col span={10}>
            <Card size="small" title="Tỷ lệ sở hữu tập trung Top 3/5/10 (12 tháng)"
              extra={
                concentrationAlerts.length > 0
                  ? <Badge count={concentrationAlerts.length} color="red" style={{ fontSize: 10 }} />
                  : null
              }>
              <ResponsiveContainer width="100%" height={170}>
                <AreaChart data={trend} margin={{ left: -10, right: 5 }}>
                  <defs>
                    {[['g3', C.red, 0.4], ['g5', C.orange, 0.3], ['g10', C.sky, 0.2]].map(([id, clr, op]) => (
                      <linearGradient key={id as string} id={id as string} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor={clr as string} stopOpacity={op as number} />
                        <stop offset="95%" stopColor={clr as string} stopOpacity={0.02} />
                      </linearGradient>
                    ))}
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" tick={{ fontSize: 8 }} tickFormatter={v => v.slice(5)} />
                  <YAxis tick={{ fontSize: 9 }} domain={[0, 100]} tickFormatter={v => `${v}%`} />
                  <ReTooltip formatter={(v: number) => [`${v.toFixed(1)}%`]} />
                  <Legend iconSize={10} wrapperStyle={{ fontSize: 10 }} />
                  <ReferenceLine y={35} stroke={C.red} strokeDasharray="4 2" label={{ value: '35%', position: 'right', fontSize: 9, fill: C.red }} />
                  <Area type="monotone" dataKey="top3Pct"  name="Top 3"  stroke={C.red}    fill="url(#g3)"  strokeWidth={1.5} />
                  <Area type="monotone" dataKey="top5Pct"  name="Top 5"  stroke={C.orange} fill="url(#g5)"  strokeWidth={1.5} />
                  <Area type="monotone" dataKey="top10Pct" name="Top 10" stroke={C.sky}    fill="url(#g10)" strokeWidth={1.5} />
                </AreaChart>
              </ResponsiveContainer>
            </Card>
          </Col>

          {/* Status donut */}
          <Col span={6}>
            <Card size="small" title="Trạng thái cổ đông">
              <ResponsiveContainer width="100%" height={170}>
                <PieChart>
                  <Pie data={statusDonut} dataKey="value" nameKey="name" cx="50%" cy="50%"
                    innerRadius={45} outerRadius={70} label={({ name, value }) => `${name}: ${value}`}
                    labelLine={false} fontSize={9}>
                    {statusDonut.map((d, i) => <Cell key={i} fill={d.fill} />)}
                  </Pie>
                  <ReTooltip formatter={(v: number, n: string) => [`${v} cổ đông`, n]} />
                </PieChart>
              </ResponsiveContainer>
            </Card>
          </Col>
        </Row>

        {/* ── SECTION 5: Concentration alerts ── */}
        {concentrationAlerts.length > 0 && (
          <Space direction="vertical" style={{ width: '100%', marginBottom: 16 }} size={6}>
            {concentrationAlerts.map((a, i) => (
              <Alert key={i} type={a.type} showIcon icon={<WarningOutlined />} message={a.msg} />
            ))}
          </Space>
        )}

        {/* ── SECTION 4: Table ── */}
        <Card size="small"
          title={<Space><Text strong>Danh sách cổ đông</Text><Badge count={filtered.length} showZero style={{ backgroundColor: C.navy }} /></Space>}
          extra={
            <Space>
              <Input.Search placeholder="Tìm theo tên, mã, CCCD..." style={{ width: 230 }} value={search}
                onChange={e => setSearch(e.target.value)} suffix={<SearchOutlined />} size="small" />
              <Select size="small" value={typeFilter} onChange={setTypeFilter} style={{ width: 120 }}
                options={[{ value: 'ALL', label: 'Tất cả loại' }, { value: 'INDIVIDUAL', label: 'Cá nhân' }, { value: 'ORGANIZATION', label: 'Tổ chức' }]} />
              <Select size="small" value={statusFilter} onChange={setStatusFilter} style={{ width: 140 }}
                options={[{ value: 'ALL', label: 'Tất cả TT' }, { value: 'ACTIVE', label: 'Đang nắm giữ' }, { value: 'REDEEMED', label: 'Đã rút' }, { value: 'PARTIAL_REDEEM', label: 'Rút một phần' }]} />
              <Select size="small" value={groupBy} onChange={setGroupBy} style={{ width: 150 }}
                options={[{ value: 'none', label: 'Không nhóm' }, { value: 'type', label: 'Nhóm: Loại CĐ' }, { value: 'status', label: 'Nhóm: Trạng thái' }]} />
              <Button size="small" icon={<FileExcelOutlined />} onClick={exportExcel}>Xuất Excel</Button>
            </Space>
          }>
          {!groupedEntries ? (
          <Table
            size="small"
            dataSource={filtered}
            columns={tableCols}
            rowKey="id"
            pagination={{ pageSize: 20, size: 'small', showSizeChanger: true, showTotal: t => `${t} cổ đông` }}
            scroll={{ x: 1100 }}
            onRow={r => ({ onClick: () => setDrawerSh(r), style: { cursor: 'pointer' } })}
          />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {groupedEntries.map(([label, rows]) => (
                <div key={label}>
                  <div style={{ fontWeight: 700, color: C.navy, fontSize: 13, marginBottom: 6, padding: '4px 12px', background: '#f0f4ff', borderRadius: 6, borderLeft: `3px solid ${C.navy}`, display: 'flex', alignItems: 'center', gap: 8 }}>
                    {label}
                    <Text type="secondary" style={{ fontSize: 11, fontWeight: 400 }}>({rows.length} cổ đông)</Text>
                  </div>
                  <Table
                    size="small"
                    dataSource={rows}
                    columns={tableCols}
                    rowKey="id"
                    pagination={rows.length > 15 ? { pageSize: 15, size: 'small', showTotal: t => `${t} cổ đông` } : false}
                    scroll={{ x: 1100 }}
                    onRow={r => ({ onClick: () => setDrawerSh(r), style: { cursor: 'pointer' } })}
                  />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Detail drawer */}
      <ShareholderDetailDrawer shareholder={drawerSh} open={!!drawerSh} onClose={() => setDrawerSh(null)} />

      {/* PDF confirm modal */}
      <Modal
        open={pdfModalOpen}
        title={<><FilePdfOutlined /> Xuất báo cáo PDF — {fundId} tháng {month}</>}
        onCancel={() => setPdfModalOpen(false)}
        footer={[
          <Button key="cancel" onClick={() => setPdfModalOpen(false)}>Huỷ</Button>,
          <Button key="export" type="primary" icon={<FilePdfOutlined />}
            style={{ background: C.red }}
            onClick={() => {
              setPdfModalOpen(false);
              exportToPDF(fundId, month, shareholders, reportRef);
            }}>
            Xác nhận xuất PDF
          </Button>,
        ]}
      >
        <Space direction="vertical" style={{ width: '100%' }}>
          <Text>Báo cáo sẽ bao gồm:</Text>
          {['Trang bìa: tên quỹ, tháng, tóm tắt' , 'Trang 2: Dashboard (KPI + biểu đồ)', 'Trang 3: Top 20 cổ đông lớn nhất', 'Trang cuối: Khung chữ ký xác nhận'].map((s, i) => (
            <Row key={i} gutter={8} align="middle">
              <Col><Badge color={C.navy} /></Col>
              <Col><Text style={{ fontSize: 12 }}>{s}</Text></Col>
            </Row>
          ))}
          <Divider style={{ margin: '8px 0' }} />
          <Text type="secondary" style={{ fontSize: 11 }}>
            Tên file: <Text code>BaoCaoCoDong_{fundId}_{month}.pdf</Text>
          </Text>
        </Space>
      </Modal>
    </Space>
  );
};

export default ShareholderDashboardPage;
