import React, { useState } from 'react';
import {
  Table, Tabs, Row, Col, Card, Statistic, Tag, Button, Space, Typography,
  DatePicker, Select, Progress, Calendar, Badge, Modal, Alert, List,
} from 'antd';
import type { TableColumnsType } from 'antd';
import {
  DownloadOutlined, CalendarOutlined, UnorderedListOutlined,
} from '@ant-design/icons';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip, Legend,
  ResponsiveContainer, AreaChart, Area, ScatterChart, Scatter, ZAxis,
} from 'recharts';
import { MOCK_BONDS } from './mock/portfolio.mock';
import type { Dayjs } from 'dayjs';

const { Text, Title } = Typography;
const { RangePicker } = DatePicker;
const fmtTy = (v: number) => `${(v / 1_000_000_000).toFixed(2)} tỷ`;
const fmtBill = (v: number) => `${(v / 1_000_000_000).toFixed(1)}B`;

// ── Generated Data ─────────────────────────────────────────────────────────
const COUPON_EVENTS = MOCK_BONDS.flatMap(b => {
  const events = [];
  const [y, m] = b.issueDate.split('-').map(Number);
  for (let i = 1; i <= 4; i++) {
    const monthOffset = b.couponFreq === 'QUARTERLY' ? i * 3 : b.couponFreq === 'SEMI_ANNUAL' ? i * 6 : i * 12;
    const date = new Date(y, m - 1 + monthOffset, 15);
    if (date <= new Date(b.maturityDate)) {
      const couponAmt = b.faceValue * (b.couponRate / 100) * (monthOffset / 12) * b.quantity;
      events.push({ bondCode: b.code, date: date.toISOString().slice(0, 10), amount: couponAmt, type: 'Coupon', issuer: b.issuer });
    }
  }
  events.push({ bondCode: b.code, date: b.maturityDate, amount: b.faceValue * b.quantity + b.faceValue * b.quantity * (b.couponRate / 100) * 0.5, type: 'Đáo hạn', issuer: b.issuer });
  return events;
});

const CASH_FLOW_MONTHS = Array.from({ length: 12 }, (_, i) => {
  const d = new Date(2026, 3 + i, 1);
  const label = `${d.getMonth() + 1}/${d.getFullYear()}`;
  const inflow = COUPON_EVENTS.filter(e => {
    const ed = new Date(e.date);
    return ed.getFullYear() === d.getFullYear() && ed.getMonth() === d.getMonth();
  }).reduce((s, e) => s + e.amount, 0);
  return { month: label, 'Tiền về (tỷ)': +(inflow / 1e9).toFixed(2), 'Đáo hạn GV (tỷ)': 0 };
});

const ACCRUED_INTEREST_DATA = MOCK_BONDS.map(b => ({
  bondCode: b.code,
  issuer: b.issuer,
  quantity: b.quantity,
  couponRate: b.couponRate,
  accruedPerLot: b.accruedInterest,
  totalAccrued: b.accruedInterest * b.quantity,
  marketValue: b.marketValue,
  ytm: (b.couponRate + (b.currentPrice - b.faceValue) / b.daysToMaturity * 365).toFixed(2),
}));

const DURATION_SCATTER = MOCK_BONDS.map(b => ({
  name: b.code,
  duration: b.duration,
  ytm: +((b.couponRate + (b.currentPrice - b.faceValue) / b.faceValue * 100) / 2).toFixed(2),
  marketValue: b.marketValue / 1e9,
}));

// ── Tab 1: Coupon Schedule ─────────────────────────────────────────────────
const CouponScheduleTab: React.FC = () => {
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');

  const upcomingEvents = COUPON_EVENTS
    .filter(e => new Date(e.date) >= new Date())
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 20);

  const listColumns: TableColumnsType<typeof upcomingEvents[0]> = [
    { title: 'Ngày', dataIndex: 'date', width: 110, render: v => <Text strong style={{ color: new Date(v) <= new Date(Date.now() + 30 * 86400000) ? '#ff4d4f' : '#262626' }}>{new Date(v).toLocaleDateString('vi-VN')}</Text> },
    { title: 'Mã TP', dataIndex: 'bondCode', width: 150, render: v => <Tag color="geekblue">{v}</Tag> },
    { title: 'Tổ chức PH', dataIndex: 'issuer', width: 140 },
    { title: 'Loại', dataIndex: 'type', width: 90, render: v => <Tag color={v === 'Đáo hạn' ? 'red' : 'blue'}>{v}</Tag> },
    { title: 'Số tiền (tỷ)', dataIndex: 'amount', align: 'right', width: 130, render: v => <Text strong>{fmtTy(v)}</Text> },
    {
      title: 'Còn', width: 100,
      render: (_, r) => {
        const days = Math.ceil((new Date(r.date).getTime() - Date.now()) / 86400000);
        return <Tag color={days < 30 ? 'red' : days < 60 ? 'orange' : 'green'}>{days} ngày</Tag>;
      },
    },
  ];

  const calendarCellRender = (value: Dayjs) => {
    const dateStr = value.format('YYYY-MM-DD');
    const dayEvents = COUPON_EVENTS.filter(e => e.date === dateStr);
    return dayEvents.map(e => (
      <Badge key={`${e.bondCode}-${e.date}`} color={e.type === 'Đáo hạn' ? 'red' : 'blue'} text={<Text style={{ fontSize: 10 }}>{e.bondCode}</Text>} />
    ));
  };

  return (
    <>
      <Row align="middle" justify="space-between" style={{ marginBottom: 12 }}>
        <Col>
          <Space>
            <Text style={{ color: '#ff4d4f' }}>● Đáo hạn</Text>
            <Text style={{ color: '#193665' }}>● Coupon</Text>
          </Space>
        </Col>
        <Col>
          <Space>
            <Button icon={<UnorderedListOutlined />} type={viewMode === 'list' ? 'primary' : 'default'} onClick={() => setViewMode('list')}>Danh sách</Button>
            <Button icon={<CalendarOutlined />} type={viewMode === 'calendar' ? 'primary' : 'default'} onClick={() => setViewMode('calendar')}>Lịch</Button>
            <Button icon={<DownloadOutlined />}>Xuất Excel</Button>
          </Space>
        </Col>
      </Row>

      {viewMode === 'list' ? (
        <Table columns={listColumns} dataSource={upcomingEvents} rowKey={r => `${r.bondCode}-${r.date}`} size="small" pagination={{ pageSize: 15 }}
          rowClassName={r => new Date(r.date) <= new Date(Date.now() + 30 * 86400000) ? 'ant-table-row-error' : ''} />
      ) : (
        <Calendar cellRender={(date, info) => {
          if (info.type !== 'date') return info.originNode;
          return <div style={{ maxHeight: 60, overflow: 'hidden' }}>{calendarCellRender(date)}</div>;
        }} />
      )}
    </>
  );
};

// ── Tab 2: Cash Flow Projection ──────────────────────────────────────────────
const CashFlowTab: React.FC = () => {
  const totalNext12M = CASH_FLOW_MONTHS.reduce((s, m) => s + m['Tiền về (tỷ)'], 0);

  return (
    <>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}><Card size="small"><Statistic title="Tổng tiền về 12 tháng (tỷ)" value={totalNext12M.toFixed(2)} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Tháng cao nhất" value={Math.max(...CASH_FLOW_MONTHS.map(m => m['Tiền về (tỷ)'])).toFixed(2)} suffix="tỷ" /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Tháng đến coupon tiếp theo" value={CASH_FLOW_MONTHS.find(m => m['Tiền về (tỷ)'] > 0)?.month ?? '—'} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Vị thế cần tái đầu tư (tỷ)" value={(totalNext12M * 0.85).toFixed(2)} /></Card></Col>
      </Row>

      <Card title="Dòng tiền dự kiến 12 tháng tới" extra={<RangePicker format="MM/YYYY" picker="month" />}>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={CASH_FLOW_MONTHS} margin={{ top: 10, right: 20, left: 20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" tick={{ fontSize: 11 }} />
            <YAxis tickFormatter={(v: number) => `${v}B`} />
            <ReTooltip formatter={(v: number) => [`${v.toFixed(2)} tỷ`]} />
            <Legend />
            <Bar dataKey="Tiền về (tỷ)" fill="#193665" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Đáo hạn GV (tỷ)" fill="#ff4d4f" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <Card title="Chi tiết dòng tiền" style={{ marginTop: 12 }}>
        <Table
          dataSource={CASH_FLOW_MONTHS}
          rowKey="month"
          size="small"
          pagination={false}
          columns={[
            { title: 'Tháng', dataIndex: 'month', width: 110 },
            { title: 'Tiền lãi về (tỷ)', dataIndex: 'Tiền về (tỷ)', align: 'right', render: v => <Text strong>{v.toFixed(2)}</Text> },
            { title: 'Gốc đáo hạn (tỷ)', dataIndex: 'Đáo hạn GV (tỷ)', align: 'right', render: v => <Text>{v.toFixed(2)}</Text> },
            { title: 'Tổng (tỷ)', align: 'right', render: (_, r) => <Text strong>{(r['Tiền về (tỷ)'] + r['Đáo hạn GV (tỷ)']).toFixed(2)}</Text> },
            { title: 'Trạng thái', align: 'center', render: (_, r) => <Tag color={r['Tiền về (tỷ)'] > 0 ? 'green' : 'default'}>{r['Tiền về (tỷ)'] > 0 ? 'Có dòng tiền' : 'Trống'}</Tag> },
          ]}
        />
      </Card>
    </>
  );
};

// ── Tab 3: Accrued Interest ──────────────────────────────────────────────────
const AccruedInterestTab: React.FC = () => {
  const totalAccrued = ACCRUED_INTEREST_DATA.reduce((s, r) => s + r.totalAccrued, 0);

  // Trend data (mock last 30 days)
  const trendData = Array.from({ length: 30 }, (_, i) => ({
    ngay: `${i + 1}/3`,
    'Lãi dự thu (tỷ)': +(totalAccrued / 1e9 * (0.9 + i * 0.003 + Math.random() * 0.01)).toFixed(3),
  }));

  const columns: TableColumnsType<typeof ACCRUED_INTEREST_DATA[0]> = [
    { title: 'Mã TP', dataIndex: 'bondCode', width: 150, render: v => <Text strong style={{ fontFamily: 'monospace', fontSize: 12 }}>{v}</Text> },
    { title: 'Tổ chức PH', dataIndex: 'issuer', width: 140 },
    { title: 'KL', dataIndex: 'quantity', align: 'right', width: 90, render: v => v.toLocaleString('vi-VN') },
    { title: 'LS Coupon', dataIndex: 'couponRate', align: 'right', width: 100, render: v => `${v}%` },
    { title: 'LDT/lô (₫)', dataIndex: 'accruedPerLot', align: 'right', width: 130, render: v => v.toLocaleString('vi-VN') },
    { title: 'Tổng LDT (tỷ)', dataIndex: 'totalAccrued', align: 'right', width: 140, render: v => <Text strong>{fmtTy(v)}</Text>, sorter: (a, b) => a.totalAccrued - b.totalAccrued },
    { title: 'YTM (%)', dataIndex: 'ytm', align: 'right', width: 90, render: v => `${v}%` },
    {
      title: '% trên GTTT', align: 'right', width: 120,
      render: (_, r) => {
        const pct = (r.totalAccrued / r.marketValue) * 100;
        return <Progress percent={+pct.toFixed(1)} size="small" strokeColor="#8884d8" />;
      },
    },
  ];

  return (
    <>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}><Card size="small"><Statistic title="Tổng lãi dự thu" value={fmtTy(totalAccrued)} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="LDT trên GTTT (%)" value={((totalAccrued / MOCK_BONDS.reduce((s, b) => s + b.marketValue, 0)) * 100).toFixed(2)} suffix="%" /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="TP có LDT cao nhất" value={ACCRUED_INTEREST_DATA.sort((a, b) => b.totalAccrued - a.totalAccrued)[0]?.bondCode ?? '—'} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Tháng thu LDT tiếp theo" value="15/04/2026" /></Card></Col>
      </Row>

      <Row gutter={16}>
        <Col span={16}>
          <Table columns={columns} dataSource={ACCRUED_INTEREST_DATA} rowKey="bondCode" size="small" pagination={false}
            summary={data => (
              <Table.Summary.Row style={{ fontWeight: 600, background: '#fafafa' }}>
                <Table.Summary.Cell index={0} colSpan={4}>Tổng cộng</Table.Summary.Cell>
                <Table.Summary.Cell index={1} align="right">—</Table.Summary.Cell>
                <Table.Summary.Cell index={2} align="right">{fmtTy(data.reduce((s, r) => s + r.totalAccrued, 0))}</Table.Summary.Cell>
                <Table.Summary.Cell index={3} colSpan={2} />
              </Table.Summary.Row>
            )}
          />
        </Col>
        <Col span={8}>
          <Card title="Xu hướng LDT 30 ngày">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="ngay" tick={{ fontSize: 10 }} interval={4} />
                <YAxis tickFormatter={(v: number) => `${v}B`} tick={{ fontSize: 10 }} />
                <ReTooltip formatter={(v: number) => [`${v.toFixed(3)} tỷ`]} />
                <Area type="monotone" dataKey="Lãi dự thu (tỷ)" stroke="#8884d8" fill="#ede9fe" />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>
    </>
  );
};

// ── Tab 4: Duration & Convexity ──────────────────────────────────────────────
const DurationConvexityTab: React.FC = () => {
  const [shiftBps, setShiftBps] = useState(100);
  const totalMV = MOCK_BONDS.reduce((s, b) => s + b.marketValue, 0);
  const avgDuration = MOCK_BONDS.reduce((s, b) => s + b.duration * b.marketValue, 0) / totalMV;
  const avgConvexity = MOCK_BONDS.reduce((s, b) => s + b.convexity * b.marketValue, 0) / totalMV;
  const deltaY = shiftBps / 10000;
  const dv01 = -avgDuration * totalMV * 0.0001;
  const priceImpact = (-avgDuration * deltaY + 0.5 * avgConvexity * deltaY * deltaY) * totalMV;

  const columns: TableColumnsType<typeof MOCK_BONDS[0]> = [
    { title: 'Mã TP', dataIndex: 'code', width: 150, render: v => <Tag color="geekblue">{v}</Tag> },
    { title: 'Duration (năm)', dataIndex: 'duration', align: 'right', width: 130, render: v => v.toFixed(2), sorter: (a, b) => a.duration - b.duration },
    { title: 'Convexity', dataIndex: 'convexity', align: 'right', width: 100, render: v => v.toFixed(1) },
    {
      title: `Tác động +${shiftBps}bps (tỷ)`, align: 'right', width: 160,
      render: (_, r) => {
        const impact = (-r.duration * deltaY + 0.5 * r.convexity * deltaY * deltaY) * r.marketValue;
        return <Text style={{ color: '#ff4d4f' }}>{fmtTy(impact)}</Text>;
      },
    },
    {
      title: 'DV01 (tỷ)', align: 'right', width: 120,
      render: (_, r) => <Text>{fmtTy(-r.duration * r.marketValue * 0.0001)}</Text>,
    },
    {
      title: 'Tỷ trọng (%)', dataIndex: 'weight', align: 'right', width: 120,
      render: v => <Progress percent={v} size="small" />,
    },
  ];

  return (
    <>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}><Card size="small"><Statistic title="Modified Duration TB (năm)" value={avgDuration.toFixed(2)} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Convexity TB" value={avgConvexity.toFixed(1)} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="DV01 danh mục (tỷ/bps)" value={fmtTy(Math.abs(dv01))} /></Card></Col>
        <Col span={6}>
          <Card size="small" title="Mô phỏng lãi suất tăng">
            <Space direction="vertical" style={{ width: '100%' }}>
              <Space>
                <Text>Biến động LS:</Text>
                <Select value={shiftBps} onChange={setShiftBps} options={[{ value: 50, label: '+50 bps' }, { value: 100, label: '+100 bps' }, { value: 200, label: '+200 bps' }, { value: -50, label: '-50 bps' }, { value: -100, label: '-100 bps' }]} style={{ width: 120 }} />
              </Space>
              <Text style={{ color: priceImpact >= 0 ? '#52c41a' : '#ff4d4f', fontWeight: 600 }}>
                Tác động: {priceImpact >= 0 ? '+' : ''}{fmtTy(priceImpact)}
              </Text>
            </Space>
          </Card>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={14}>
          <Table columns={columns} dataSource={MOCK_BONDS} rowKey="code" size="small" pagination={false}
            summary={_ => (
              <Table.Summary.Row style={{ fontWeight: 600, background: '#fafafa' }}>
                <Table.Summary.Cell index={0}>Danh mục</Table.Summary.Cell>
                <Table.Summary.Cell index={1} align="right">{avgDuration.toFixed(2)}</Table.Summary.Cell>
                <Table.Summary.Cell index={2} align="right">{avgConvexity.toFixed(1)}</Table.Summary.Cell>
                <Table.Summary.Cell index={3} align="right"><Text style={{ color: '#ff4d4f' }} strong>{fmtTy(priceImpact)}</Text></Table.Summary.Cell>
                <Table.Summary.Cell index={4} align="right">{fmtTy(Math.abs(dv01))}</Table.Summary.Cell>
                <Table.Summary.Cell index={5} />
              </Table.Summary.Row>
            )}
          />
        </Col>
        <Col span={10}>
          <Card title="Duration vs YTM (bubble = GTTT)">
            <ResponsiveContainer width="100%" height={250}>
              <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="duration" type="number" name="Duration" label={{ value: 'Duration (năm)', position: 'insideBottom', offset: -10 }} tick={{ fontSize: 11 }} />
                <YAxis dataKey="ytm" type="number" name="YTM" label={{ value: 'YTM (%)', angle: -90, position: 'insideLeft' }} tick={{ fontSize: 11 }} />
                <ZAxis dataKey="marketValue" type="number" range={[80, 600]} name="GTTT (tỷ)" />
                <ReTooltip cursor={{ strokeDasharray: '3 3' }} formatter={(v: number, name: string) => [name === 'GTTT (tỷ)' ? `${v.toFixed(1)} tỷ` : v.toFixed(2), name]} />
                <Scatter data={DURATION_SCATTER} fill="#193665" fillOpacity={0.7} />
              </ScatterChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>
    </>
  );
};

// ── Main Page ────────────────────────────────────────────────────────────────
const FixedIncomeManagementPage: React.FC = () => (
  <div>
    <Title level={4} style={{ marginBottom: 16 }}>Quản lý Thu nhập Cố định</Title>
    <Tabs
      defaultActiveKey="coupon"
      items={[
        { key: 'coupon', label: 'Lịch Coupon / Đáo hạn', children: <CouponScheduleTab /> },
        { key: 'cashflow', label: 'Dự báo Dòng tiền', children: <CashFlowTab /> },
        { key: 'accrued', label: 'Lãi dự thu', children: <AccruedInterestTab /> },
        { key: 'duration', label: 'Duration & Convexity', children: <DurationConvexityTab /> },
      ]}
    />
  </div>
);

export default FixedIncomeManagementPage;
