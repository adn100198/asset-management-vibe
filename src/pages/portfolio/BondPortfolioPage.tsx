import React, { useState } from 'react';
import {
  Table, Button, Tag, Space, Row, Col, Card, Statistic, Tabs, Badge, Drawer,
  Timeline, Typography, Tooltip, Select, Progress, Modal, Descriptions, message,
  Alert, Input,
} from 'antd';
import type { TableColumnsType } from 'antd';
import {
  ReloadOutlined, SyncOutlined, CheckCircleOutlined, CloseCircleOutlined,
  ExclamationCircleOutlined, EyeOutlined, DownloadOutlined,
} from '@ant-design/icons';
import {
  MOCK_BONDS, MOCK_BOND_TRANSACTIONS, MockBond, MockBondTransaction, BravoSyncStatus,
} from './mock/portfolio.mock';
import { MOCK_FUNDS } from '../dashboard/mock/dashboard.mock';

const { Text, Title } = Typography;
const fmtTy = (v: number) => `${(v / 1_000_000_000).toFixed(2)} tỷ`;
const fmtPct = (v: number) => `${v.toFixed(2)}%`;

const TX_COLOR: Record<string, string> = {
  BUY: 'blue', SELL: 'volcano', REPO_BUY: 'cyan', REPO_SELL: 'orange', BUYBACK: 'purple',
};
const TX_LABEL: Record<string, string> = {
  BUY: 'Mua', SELL: 'Bán', REPO_BUY: 'Repo Mua', REPO_SELL: 'Repo Bán', BUYBACK: 'Buyback',
};
const BRAVO_CONFIG: Record<BravoSyncStatus, { color: string; label: string; icon: React.ReactNode }> = {
  SYNCED: { color: 'success', label: 'Đã đồng bộ', icon: <CheckCircleOutlined /> },
  PENDING: { color: 'warning', label: 'Chờ đồng bộ', icon: <ExclamationCircleOutlined /> },
  FAILED: { color: 'error', label: 'Lỗi đồng bộ', icon: <CloseCircleOutlined /> },
};
const SETTLE_STATUS: Record<string, { color: string; label: string }> = {
  SETTLED: { color: 'success', label: 'Đã thanh toán' },
  EXECUTED: { color: 'processing', label: 'Đã thực hiện' },
  CONFIRMED: { color: 'default', label: 'Đã xác nhận' },
  CANCELLED: { color: 'error', label: 'Đã hủy' },
};

// ── Bond Holdings Table ──────────────────────────────────────────────────────
const BondHoldingsTab: React.FC<{ fundId: string }> = ({ fundId: _ }) => {
  const [selected, setSelected] = useState<MockBond | null>(null);
  const [editingPrices, setEditingPrices] = useState<Record<string, number>>({});
  const [filterIssuer, setFilterIssuer] = useState<string | null>(null);
  const [filterType, setFilterType]   = useState<string | null>(null);
  const [searchText, setSearchText]   = useState('');

  const filteredBonds = MOCK_BONDS.filter(b => {
    if (filterIssuer && b.issuer !== filterIssuer) return false;
    if (filterType   && b.bondType !== filterType) return false;
    if (searchText) {
      const q = searchText.toLowerCase();
      if (!b.code.toLowerCase().includes(q) && !b.issuer.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const columns: TableColumnsType<MockBond> = [
    { title: 'Mã TP', dataIndex: 'code', fixed: 'left', width: 150, render: v => <Text strong style={{ fontFamily: 'monospace', fontSize: 12 }}>{v}</Text> },
    { title: 'Tổ chức phát hành', dataIndex: 'issuer', width: 140 },
    { title: 'Loại', dataIndex: 'bondType', width: 80, render: v => <Tag color={v === 'LISTED' ? 'geekblue' : 'orange'}>{v}</Tag> },
    {
      title: 'Lãi suất / Kỳ TT', width: 130, render: (_, r) => (
        <div>
          <Text strong>{r.couponRate}%</Text>
          <br />
          <Text type="secondary" style={{ fontSize: 11 }}>
            {r.couponFreq === 'QUARTERLY' ? 'Quý' : r.couponFreq === 'SEMI_ANNUAL' ? '6 tháng' : 'Năm'}
          </Text>
        </div>
      ),
    },
    {
      title: 'Đáo hạn / Còn lại', width: 130, render: (_, r) => (
        <div>
          <Text>{new Date(r.maturityDate).toLocaleDateString('vi-VN')}</Text>
          <br />
          <Tag color={r.daysToMaturity < 90 ? 'red' : r.daysToMaturity < 180 ? 'orange' : 'green'} style={{ fontSize: 10 }}>
            {r.daysToMaturity} ngày
          </Tag>
        </div>
      ),
    },
    { title: 'KL (lô)', dataIndex: 'quantity', align: 'right', width: 100, sorter: (a, b) => a.quantity - b.quantity, render: v => v.toLocaleString('vi-VN') },
    { title: 'Giá vốn', dataIndex: 'costPrice', align: 'right', width: 110, render: v => v.toLocaleString('vi-VN') },
    {
      title: 'Giá TT', dataIndex: 'currentPrice', align: 'right', width: 120,
      render: (v, r) => {
        const edited = editingPrices[r.code] ?? v;
        return (
          <Tooltip title="Click để cập nhật giá TT">
            <Button
              type="text" size="small"
              style={{ fontWeight: 600, color: edited >= r.costPrice ? '#52c41a' : '#ff4d4f' }}
              onClick={() => {
                const newPrice = +(prompt(`Nhập giá TT mới cho ${r.code} (hiện: ${edited.toLocaleString('vi-VN')}):`) || edited);
                if (newPrice > 0) { setEditingPrices(prev => ({ ...prev, [r.code]: newPrice })); message.success('Đã cập nhật giá TT (mock)'); }
              }}
            >
              {edited.toLocaleString('vi-VN')}
            </Button>
          </Tooltip>
        );
      },
    },
    {
      title: 'Giá trị TT', dataIndex: 'marketValue', align: 'right', width: 140,
      render: v => <Text strong>{fmtTy(v)}</Text>,
      sorter: (a, b) => a.marketValue - b.marketValue,
    },
    {
      title: 'Lãi/(Lỗ) chưa TT', dataIndex: 'unrealizedPnl', align: 'right', width: 140,
      render: v => <Text style={{ color: v >= 0 ? '#52c41a' : '#ff4d4f' }}>{v >= 0 ? '+' : ''}{fmtTy(v)}</Text>,
      sorter: (a, b) => a.unrealizedPnl - b.unrealizedPnl,
    },
    { title: 'Lãi dự thu', dataIndex: 'accruedInterest', align: 'right', width: 120, render: (v, r) => fmtTy(v * r.quantity) },
    { title: 'Duration', dataIndex: 'duration', align: 'right', width: 90, render: v => v.toFixed(2), sorter: (a, b) => a.duration - b.duration },
    {
      title: 'Tỷ trọng', dataIndex: 'weight', align: 'right', width: 120,
      render: v => (
        <Space direction="vertical" size={2} style={{ width: '100%' }}>
          <Text>{fmtPct(v)}</Text>
          <Progress percent={v} showInfo={false} size="small" strokeColor={v > 20 ? '#ff4d4f' : '#193665'} />
        </Space>
      ),
      sorter: (a, b) => a.weight - b.weight,
    },
    {
      title: 'Thao tác', fixed: 'right', width: 80, align: 'center',
      render: (_, r) => <Button size="small" icon={<EyeOutlined />} onClick={() => setSelected(r)}>Chi tiết</Button>,
    },
  ];

  // Summary stats
  const totalMV = MOCK_BONDS.reduce((s, b) => s + b.marketValue, 0);
  const totalPnL = MOCK_BONDS.reduce((s, b) => s + b.unrealizedPnl, 0);
  const avgDuration = MOCK_BONDS.reduce((s, b) => s + b.duration * b.marketValue, 0) / totalMV;
  const failedBravo = 0;

  return (
    <>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}><Card size="small"><Statistic title="Tổng GTTT danh mục TP" value={fmtTy(totalMV)} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Lãi/(Lỗ) chưa thực hiện" value={fmtTy(totalPnL)} valueStyle={{ color: totalPnL >= 0 ? '#52c41a' : '#ff4d4f' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Duration trung bình (năm)" value={avgDuration.toFixed(2)} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Số trái phiếu" value={MOCK_BONDS.length} suffix={`(${failedBravo > 0 ? failedBravo + ' chờ sync' : 'đồng bộ OK'})`} /></Card></Col>
      </Row>

      <Row gutter={8} align="middle" style={{ marginBottom: 12 }}>
        <Col><Input.Search placeholder="Tìm mã TP, tổ chức PH..." style={{ width: 230 }} allowClear value={searchText} onChange={e => setSearchText(e.target.value)} onSearch={setSearchText} /></Col>
        <Col><Select placeholder="Tổ chức phát hành" allowClear style={{ width: 200 }} value={filterIssuer} onChange={v => setFilterIssuer(v ?? null)}
          options={[...new Set(MOCK_BONDS.map(b => b.issuer))].map(v => ({ value: v, label: v }))} /></Col>
        <Col><Select placeholder="Loại TP" allowClear style={{ width: 120 }} value={filterType} onChange={v => setFilterType(v ?? null)}
          options={[{ value: 'LISTED', label: 'Niêm yết' }, { value: 'OTC', label: 'OTC' }]} /></Col>
        <Col flex="auto" />
        <Col><Button icon={<DownloadOutlined />}>Xuất Excel</Button></Col>
      </Row>

      <Table
        columns={columns}
        dataSource={filteredBonds}
        rowKey="code"
        size="small"
        scroll={{ x: 1600, y: 450 }}
        pagination={{ pageSize: 15, showSizeChanger: true, pageSizeOptions: ['10', '15', '25', '50'], showTotal: (t, r) => `${r[0]}–${r[1]} / ${t} trái phiếu` }}
        rowClassName={(r) => r.unrealizedPnl < 0 ? 'ant-table-row-danger' : ''}
        summary={(data) => (
          <Table.Summary fixed>
            <Table.Summary.Row style={{ background: '#fafafa', fontWeight: 600 }}>
              <Table.Summary.Cell index={0} colSpan={6}>Tổng cộng</Table.Summary.Cell>
              <Table.Summary.Cell index={1} align="right">—</Table.Summary.Cell>
              <Table.Summary.Cell index={2} align="right">—</Table.Summary.Cell>
              <Table.Summary.Cell index={3} align="right"><Text strong>{fmtTy(data.reduce((s, b) => s + b.marketValue, 0))}</Text></Table.Summary.Cell>
              <Table.Summary.Cell index={4} align="right">
                <Text style={{ color: data.reduce((s, b) => s + b.unrealizedPnl, 0) >= 0 ? '#52c41a' : '#ff4d4f' }} strong>
                  {data.reduce((s, b) => s + b.unrealizedPnl, 0) >= 0 ? '+' : ''}{fmtTy(data.reduce((s, b) => s + b.unrealizedPnl, 0))}
                </Text>
              </Table.Summary.Cell>
              <Table.Summary.Cell index={5} colSpan={4} />
            </Table.Summary.Row>
          </Table.Summary>
        )}
      />

      <Drawer open={!!selected} onClose={() => setSelected(null)} title="Chi tiết trái phiếu" width={560}>
        {selected && (
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="Mã TP" span={2}><Text strong style={{ fontFamily: 'monospace' }}>{selected.code}</Text></Descriptions.Item>
            <Descriptions.Item label="Tổ chức PH">{selected.issuer}</Descriptions.Item>
            <Descriptions.Item label="Loại"><Tag>{selected.bondType}</Tag></Descriptions.Item>
            <Descriptions.Item label="Mệnh giá">{selected.faceValue.toLocaleString('vi-VN')} ₫/lô</Descriptions.Item>
            <Descriptions.Item label="Lãi suất">{selected.couponRate}%/{selected.couponFreq === 'QUARTERLY' ? 'Quý' : '6T'}</Descriptions.Item>
            <Descriptions.Item label="Ngày phát hành">{new Date(selected.issueDate).toLocaleDateString('vi-VN')}</Descriptions.Item>
            <Descriptions.Item label="Ngày đáo hạn">{new Date(selected.maturityDate).toLocaleDateString('vi-VN')}</Descriptions.Item>
            <Descriptions.Item label="Khối lượng">{selected.quantity.toLocaleString('vi-VN')} lô</Descriptions.Item>
            <Descriptions.Item label="Giá vốn">{selected.costPrice.toLocaleString('vi-VN')} ₫</Descriptions.Item>
            <Descriptions.Item label="Giá TT">{(editingPrices[selected.code] ?? selected.currentPrice).toLocaleString('vi-VN')} ₫</Descriptions.Item>
            <Descriptions.Item label="GTTT">{fmtTy(selected.marketValue)}</Descriptions.Item>
            <Descriptions.Item label="Lãi dự thu">{fmtTy(selected.accruedInterest * selected.quantity)}</Descriptions.Item>
            <Descriptions.Item label="Lãi/(Lỗ) chưa TT">
              <Text style={{ color: selected.unrealizedPnl >= 0 ? '#52c41a' : '#ff4d4f' }}>
                {selected.unrealizedPnl >= 0 ? '+' : ''}{fmtTy(selected.unrealizedPnl)}
              </Text>
            </Descriptions.Item>
            <Descriptions.Item label="Duration">{selected.duration.toFixed(2)} năm</Descriptions.Item>
            <Descriptions.Item label="Convexity">{selected.convexity.toFixed(1)}</Descriptions.Item>
            <Descriptions.Item label="Tỷ trọng"> <Progress percent={selected.weight} size="small" strokeColor={selected.weight > 20 ? '#ff4d4f' : '#193665'} /></Descriptions.Item>
          </Descriptions>
        )}
      </Drawer>
    </>
  );
};

// ── Bond Transactions Tab ────────────────────────────────────────────────────
const BondTransactionsTab: React.FC = () => {
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [txs, setTxs] = useState<MockBondTransaction[]>(MOCK_BOND_TRANSACTIONS);
  const [filterTxType, setFilterTxType] = useState<string | null>(null);
  const [filterFundTx, setFilterFundTx] = useState<string | null>(null);
  const [filterBravo, setFilterBravo]   = useState<string | null>(null);
  const [txSearch, setTxSearch]         = useState('');

  const displayTxs = txs.filter(t => {
    if (filterTxType && t.txType !== filterTxType) return false;
    if (filterFundTx && t.fundId !== filterFundTx) return false;
    if (filterBravo  && t.bravoStatus !== filterBravo) return false;
    if (txSearch) {
      const q = txSearch.toLowerCase();
      if (!t.code.toLowerCase().includes(q) && !t.bondCode.toLowerCase().includes(q) &&
          !t.counterparty.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const handleRetrySync = (id: string) => {
    setSyncingId(id);
    setTimeout(() => {
      setSyncingId(null);
      setTxs(prev => prev.map(t => t.id === id ? { ...t, bravoStatus: 'SYNCED', bravoRef: `BRV-RETRY-${id}` } : t));
      message.success('Đồng bộ Bravo thành công (mock)');
    }, 1800);
  };

  const columns: TableColumnsType<MockBondTransaction> = [
    { title: 'Mã GD', dataIndex: 'code', width: 160, render: v => <Text style={{ fontFamily: 'monospace', fontSize: 11 }}>{v}</Text> },
    { title: 'Quỹ', dataIndex: 'fundId', width: 70, render: v => <Tag color="geekblue">{v}</Tag> },
    { title: 'Mã TP', dataIndex: 'bondCode', width: 150, render: v => <Text strong style={{ fontFamily: 'monospace', fontSize: 12 }}>{v}</Text> },
    { title: 'Loại GD', dataIndex: 'txType', width: 100, render: v => <Tag color={TX_COLOR[v]}>{TX_LABEL[v]}</Tag> },
    { title: 'KL (lô)', dataIndex: 'quantity', align: 'right', width: 90, render: v => v.toLocaleString('vi-VN') },
    { title: 'Giá', dataIndex: 'price', align: 'right', width: 110, render: v => v.toLocaleString('vi-VN') },
    { title: 'Tổng GV (tỷ)', dataIndex: 'totalValue', align: 'right', width: 130, sorter: (a, b) => a.totalValue - b.totalValue, render: v => <Text strong>{fmtTy(v)}</Text> },
    { title: 'Ngày GD', dataIndex: 'tradeDate', width: 110, sorter: (a, b) => a.tradeDate.localeCompare(b.tradeDate) },
    { title: 'Đối tác', dataIndex: 'counterparty', width: 160, ellipsis: true },
    {
      title: 'Trạng thái HT', dataIndex: 'status', width: 130,
      render: v => <Tag color={SETTLE_STATUS[v]?.color ?? 'default'}>{SETTLE_STATUS[v]?.label ?? v}</Tag>,
    },
    {
      title: 'Bravo Sync', dataIndex: 'bravoStatus', width: 140,
      render: (v: BravoSyncStatus, r) => (
        <Space>
          <Badge status={v === 'SYNCED' ? 'success' : v === 'PENDING' ? 'warning' : 'error'} />
          <Tag color={BRAVO_CONFIG[v].color}>{BRAVO_CONFIG[v].label}</Tag>
          {r.bravoRef && <Text type="secondary" style={{ fontSize: 10 }}>{r.bravoRef}</Text>}
        </Space>
      ),
    },
    {
      title: 'Thao tác', fixed: 'right', width: 120, align: 'center',
      render: (_, r) => (
        <Space>
          {(r.bravoStatus === 'FAILED' || r.bravoStatus === 'PENDING') && (
            <Tooltip title="Đồng bộ lại Bravo">
              <Button
                size="small" type="primary" danger={r.bravoStatus === 'FAILED'} icon={<SyncOutlined spin={syncingId === r.id} />}
                onClick={() => handleRetrySync(r.id)}
                loading={syncingId === r.id}
              >
                Sync
              </Button>
            </Tooltip>
          )}
          {r.bravoStatus === 'SYNCED' && <Button size="small" icon={<DownloadOutlined />}>Nhật ký</Button>}
        </Space>
      ),
    },
  ];

  const failedCount = txs.filter(t => t.bravoStatus === 'FAILED').length;
  const pendingCount = txs.filter(t => t.bravoStatus === 'PENDING').length;

  return (
    <>
      {(failedCount > 0 || pendingCount > 0) && (
        <Alert
          type={failedCount > 0 ? 'error' : 'warning'}
          showIcon
          style={{ marginBottom: 12 }}
          message={
            <Space>
              {failedCount > 0 && <span><Text strong style={{ color: '#ff4d4f' }}>{failedCount} giao dịch lỗi sync Bravo.</Text></span>}
              {pendingCount > 0 && <span><Text strong style={{ color: '#fa8c16' }}>{pendingCount} giao dịch chờ đồng bộ.</Text></span>}
            </Space>
          }
          action={
            <Button size="small" icon={<SyncOutlined />} onClick={() => message.info('Đang đồng bộ tất cả...')}>Đồng bộ tất cả</Button>
          }
        />
      )}

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}><Card size="small"><Statistic title="Tổng giao dịch" value={txs.length} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Đã đồng bộ Bravo" value={txs.filter(t => t.bravoStatus === 'SYNCED').length} valueStyle={{ color: '#52c41a' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Chờ đồng bộ" value={pendingCount} valueStyle={{ color: '#fa8c16' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Lỗi sync" value={failedCount} valueStyle={{ color: '#ff4d4f' }} /></Card></Col>
      </Row>

      <Row gutter={8} align="middle" style={{ marginBottom: 12 }}>
        <Col><Input.Search placeholder="Tìm mã GD, mã TP, đối tác..." style={{ width: 240 }} allowClear value={txSearch} onChange={e => setTxSearch(e.target.value)} onSearch={setTxSearch} /></Col>
        <Col><Select placeholder="Loại GD" allowClear style={{ width: 140 }} value={filterTxType} onChange={v => setFilterTxType(v ?? null)} options={Object.entries(TX_LABEL).map(([v, label]) => ({ value: v, label }))} /></Col>
        <Col><Select placeholder="Lọc quỹ" allowClear style={{ width: 100 }} value={filterFundTx} onChange={v => setFilterFundTx(v ?? null)} options={MOCK_FUNDS.map(f => ({ value: f.id, label: f.id }))} /></Col>
        <Col><Select placeholder="Bravo" allowClear style={{ width: 150 }} value={filterBravo} onChange={v => setFilterBravo(v ?? null)} options={[{ value: 'SYNCED', label: 'Đã đồng bộ' }, { value: 'PENDING', label: 'Chờ đồng bộ' }, { value: 'FAILED', label: 'Lỗi sync' }]} /></Col>
        <Col flex="auto" />
        <Col><Button icon={<ReloadOutlined />}>Làm mới</Button></Col>
        <Col><Button icon={<DownloadOutlined />}>Xuất Excel</Button></Col>
      </Row>

      <Table
        columns={columns}
        dataSource={displayTxs}
        rowKey="id"
        size="small"
        scroll={{ x: 1400, y: 420 }}
        pagination={{ pageSize: 15, showSizeChanger: true, pageSizeOptions: ['10', '15', '25', '50'], showTotal: (t, r) => `${r[0]}–${r[1]} / ${t} giao dịch` }}
        rowClassName={(r) => r.bravoStatus === 'FAILED' ? 'ant-table-row-error' : r.bravoStatus === 'PENDING' ? 'ant-table-row-warning' : ''}
      />
    </>
  );
};

// ── Main Page ────────────────────────────────────────────────────────────────
const BondPortfolioPage: React.FC = () => {
  const [fundId, setFundId] = useState('PIF');

  return (
    <div>
      <Row align="middle" justify="space-between" style={{ marginBottom: 16 }}>
        <Col>
          <Title level={4} style={{ margin: 0 }}>Danh mục Trái phiếu</Title>
        </Col>
        <Col>
          <Select
            value={fundId}
            onChange={setFundId}
            style={{ width: 220 }}
            options={MOCK_FUNDS.map(f => ({ value: f.id, label: f.name }))}
          />
        </Col>
      </Row>

      <Tabs
        defaultActiveKey="holdings"
        items={[
          { key: 'holdings', label: 'Danh mục TP', children: <BondHoldingsTab fundId={fundId} /> },
          { key: 'transactions', label: 'Giao dịch & Bravo', children: <BondTransactionsTab /> },
        ]}
      />
    </div>
  );
};

export default BondPortfolioPage;
