import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Tabs, Table, Row, Col, Card, Statistic, Tag, Typography, Progress, Space, Button } from 'antd';
import type { TableColumnsType } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';
import { MOCK_CCTG_LIST, MOCK_STOCKS, MockCCTG, MockStock } from './mock/portfolio.mock';
import InvestmentPlansPage from './InvestmentPlansPage';
import BondPortfolioPage from './BondPortfolioPage';
import FixedIncomeManagementPage from './FixedIncomeManagementPage';
import MarketPricesPage from './MarketPricesPage';

const { Text, Title } = Typography;
const fmtTy = (v: number) => `${(v / 1_000_000_000).toFixed(2)} tỷ`;
const fmtPct = (v: number) => `${v.toFixed(2)}%`;

// ── CCTG Tab ──────────────────────────────────────────────────────────────────
const CCTGTab: React.FC = () => {
  const totalValue = MOCK_CCTG_LIST.reduce((s, c) => s + c.currentValue, 0);
  const totalAccrued = MOCK_CCTG_LIST.reduce((s, c) => s + c.accruedInterest, 0);
  const avgRate = MOCK_CCTG_LIST.reduce((s, c) => s + c.rate * c.currentValue, 0) / totalValue;

  const cctgColumns: TableColumnsType<MockCCTG> = [
    { title: 'Mã CCTG', dataIndex: 'code', width: 160, render: v => <Text strong style={{ fontFamily: 'monospace', fontSize: 12 }}>{v}</Text> },
    { title: 'Ngân hàng', dataIndex: 'bankName', width: 130 },
    { title: 'Giá trị gốc (tỷ)', dataIndex: 'faceValue', align: 'right', width: 140, render: v => fmtTy(v), sorter: (a, b) => a.faceValue - b.faceValue },
    { title: 'Lãi suất (%/năm)', dataIndex: 'rate', align: 'right', width: 130, render: v => `${v}%`, sorter: (a, b) => a.rate - b.rate },
    { title: 'Kỳ hạn', dataIndex: 'term', width: 90, render: v => <Tag color="geekblue">{v}</Tag> },
    { title: 'Ngày gửi', dataIndex: 'depositDate', width: 110, render: v => new Date(v).toLocaleDateString('vi-VN') },
    {
      title: 'Đáo hạn / Còn lại', width: 140,
      render: (_, r) => (
        <div>
          <Text>{new Date(r.maturityDate).toLocaleDateString('vi-VN')}</Text>
          <br />
          <Tag color={r.daysToMaturity < 30 ? 'red' : r.daysToMaturity < 60 ? 'orange' : 'green'} style={{ fontSize: 10 }}>
            {r.daysToMaturity} ngày
          </Tag>
        </div>
      ),
    },
    { title: 'Lãi dự thu (tỷ)', dataIndex: 'accruedInterest', align: 'right', width: 140, render: v => fmtTy(v) },
    { title: 'Giá trị hiện tại (tỷ)', dataIndex: 'currentValue', align: 'right', width: 160, render: v => <Text strong>{fmtTy(v)}</Text>, sorter: (a, b) => a.currentValue - b.currentValue },
    {
      title: 'Tỷ trọng', dataIndex: 'weight', align: 'right', width: 120,
      render: v => (
        <Space direction="vertical" size={0} style={{ width: '100%' }}>
          <Text>{fmtPct(v)}</Text>
          <Progress percent={v} showInfo={false} size="small" />
        </Space>
      ),
      sorter: (a, b) => a.weight - b.weight,
    },
  ];

  return (
    <>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}><Card size="small"><Statistic title="Tổng GTTT CCTG (tỷ)" value={fmtTy(totalValue)} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Lãi suất bình quân" value={`${avgRate.toFixed(2)}%`} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Tổng lãi dự thu (tỷ)" value={fmtTy(totalAccrued)} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="CCTG sắp đáo hạn (< 30 ngày)" value={MOCK_CCTG_LIST.filter(c => c.daysToMaturity < 30).length} valueStyle={{ color: '#ff4d4f' }} /></Card></Col>
      </Row>

      <Row justify="end" style={{ marginBottom: 12 }}>
        <Button icon={<DownloadOutlined />}>Xuất Excel</Button>
      </Row>

      <Table
        columns={cctgColumns}
        dataSource={MOCK_CCTG_LIST}
        rowKey="code"
        size="small"
        scroll={{ x: 1300, y: 420 }}
        pagination={false}
        rowClassName={r => r.daysToMaturity < 30 ? 'ant-table-row-error' : ''}
        summary={data => (
          <Table.Summary.Row style={{ fontWeight: 600, background: '#fafafa' }}>
            <Table.Summary.Cell index={0} colSpan={2}>Tổng cộng</Table.Summary.Cell>
            <Table.Summary.Cell index={1} align="right">{fmtTy(data.reduce((s, r) => s + r.faceValue, 0))}</Table.Summary.Cell>
            <Table.Summary.Cell index={2} align="right">—</Table.Summary.Cell>
            <Table.Summary.Cell index={3} colSpan={3} />
            <Table.Summary.Cell index={4} align="right">{fmtTy(data.reduce((s, r) => s + r.accruedInterest, 0))}</Table.Summary.Cell>
            <Table.Summary.Cell index={5} align="right"><Text strong>{fmtTy(data.reduce((s, r) => s + r.currentValue, 0))}</Text></Table.Summary.Cell>
            <Table.Summary.Cell index={6} />
          </Table.Summary.Row>
        )}
      />
    </>
  );
};

// ── Stock Tab ─────────────────────────────────────────────────────────────────
const StockTab: React.FC = () => {
  const totalMV = MOCK_STOCKS.reduce((s, s2) => s + s2.marketValue, 0);
  const totalPnL = MOCK_STOCKS.reduce((s, s2) => s + s2.unrealizedPnl, 0);

  const stockColumns: TableColumnsType<MockStock> = [
    { title: 'Mã CP', dataIndex: 'ticker', fixed: 'left', width: 80, render: v => <Tag color="green" style={{ fontFamily: 'monospace', fontWeight: 600, fontSize: 12 }}>{v}</Tag> },
    { title: 'Công ty', dataIndex: 'company', width: 150, ellipsis: true },
    { title: 'Sàn', dataIndex: 'exchange', width: 80, render: v => <Tag>{v}</Tag> },
    { title: 'Ngành', dataIndex: 'sector', width: 130, render: v => <Tag color="purple">{v}</Tag> },
    { title: 'Khối lượng', dataIndex: 'quantity', align: 'right', width: 120, render: v => v.toLocaleString('vi-VN'), sorter: (a, b) => a.quantity - b.quantity },
    { title: 'Giá vốn (₫)', dataIndex: 'costPrice', align: 'right', width: 110, render: v => v.toLocaleString('vi-VN') },
    { title: 'Giá TT (₫)', dataIndex: 'currentPrice', align: 'right', width: 110, render: (v, r) => <Text style={{ color: v >= r.costPrice ? '#52c41a' : '#ff4d4f' }} strong>{v.toLocaleString('vi-VN')}</Text> },
    { title: 'GTTT (tỷ)', dataIndex: 'marketValue', align: 'right', width: 130, render: v => <Text strong>{fmtTy(v)}</Text>, sorter: (a, b) => a.marketValue - b.marketValue },
    {
      title: 'Lãi/(Lỗ) chưa TT (tỷ)', dataIndex: 'unrealizedPnl', align: 'right', width: 160,
      render: v => <Text style={{ color: v >= 0 ? '#52c41a' : '#ff4d4f' }}>{v >= 0 ? '+' : ''}{fmtTy(v)}</Text>,
      sorter: (a, b) => a.unrealizedPnl - b.unrealizedPnl,
    },
    { title: 'Beta', dataIndex: 'beta', align: 'right', width: 80, render: v => v.toFixed(2) },
    {
      title: 'Tỷ trọng', dataIndex: 'weight', align: 'right', width: 120,
      render: v => <Progress percent={+v.toFixed(1)} size="small" />,
      sorter: (a, b) => a.weight - b.weight,
    },
  ];

  return (
    <>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}><Card size="small"><Statistic title="Tổng GTTT cổ phiếu (tỷ)" value={fmtTy(totalMV)} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Lãi/(Lỗ) chưa TT" value={fmtTy(totalPnL)} valueStyle={{ color: totalPnL >= 0 ? '#52c41a' : '#ff4d4f' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Số cổ phiếu nắm giữ" value={MOCK_STOCKS.length} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Beta trung bình" value={MOCK_STOCKS.reduce((s, st) => s + st.beta * st.marketValue, 0) / totalMV} precision={2} /></Card></Col>
      </Row>

      <Row justify="end" style={{ marginBottom: 12 }}>
        <Button icon={<DownloadOutlined />}>Xuất Excel</Button>
      </Row>

      <Table
        columns={stockColumns}
        dataSource={MOCK_STOCKS}
        rowKey="ticker"
        size="small"
        scroll={{ x: 1300, y: 420 }}
        pagination={false}
        summary={data => (
          <Table.Summary.Row style={{ fontWeight: 600, background: '#fafafa' }}>
            <Table.Summary.Cell index={0} colSpan={4}>Tổng cộng</Table.Summary.Cell>
            <Table.Summary.Cell index={1} align="right">{data.reduce((s, r) => s + r.quantity, 0).toLocaleString('vi-VN')}</Table.Summary.Cell>
            <Table.Summary.Cell index={2} colSpan={2} />
            <Table.Summary.Cell index={3} align="right">{fmtTy(data.reduce((s, r) => s + r.marketValue, 0))}</Table.Summary.Cell>
            <Table.Summary.Cell index={4} align="right">
              <Text style={{ color: totalPnL >= 0 ? '#52c41a' : '#ff4d4f' }} strong>{totalPnL >= 0 ? '+' : ''}{fmtTy(totalPnL)}</Text>
            </Table.Summary.Cell>
            <Table.Summary.Cell index={5} colSpan={2} />
          </Table.Summary.Row>
        )}
      />
    </>
  );
};

// ── Main Index Page ───────────────────────────────────────────────────────────
const PortfolioIndexPage: React.FC = () => {
  const navigate = useNavigate();
  const { '*': wildcard = '' } = useParams<{ '*': string }>();

  const tabKey = wildcard.split('/')[0] || 'plans';

  const tabs = [
    { key: 'plans', label: 'Kế hoạch Đầu tư', children: <InvestmentPlansPage /> },
    { key: 'bonds', label: 'Danh mục Trái phiếu', children: <BondPortfolioPage /> },
    { key: 'cctg', label: 'CCTG', children: <CCTGTab /> },
    { key: 'stocks', label: 'Cổ phiếu', children: <StockTab /> },
    { key: 'fixed-income', label: 'Thu nhập Cố định', children: <FixedIncomeManagementPage /> },
    { key: 'market-prices', label: 'Bảng giá TT', children: <MarketPricesPage /> },
  ];

  return (
    <div>
      <Title level={3} style={{ marginBottom: 20 }}>Quản lý Danh mục</Title>
      <Tabs
        activeKey={tabKey}
        onChange={key => navigate(`/portfolio/${key}`)}
        items={tabs}
        type="card"
      />
    </div>
  );
};

export default PortfolioIndexPage;
