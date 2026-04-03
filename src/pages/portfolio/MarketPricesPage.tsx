import React, { useState } from 'react';
import {
  Table, Button, Space, Typography, Tag, Tooltip, Modal, Upload, message,
  Row, Col, Card, Statistic, Badge, Input, Select, Descriptions, Alert,
} from 'antd';
import type { TableColumnsType, UploadFile } from 'antd';
import {
  EditOutlined, HistoryOutlined, DownloadOutlined, UploadOutlined,
  CheckOutlined, CloseOutlined, ReloadOutlined, InboxOutlined, WarningOutlined,
} from '@ant-design/icons';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip,
  ResponsiveContainer,
} from 'recharts';
import { MOCK_BONDS, MOCK_STOCKS, MOCK_CCTG_LIST, MOCK_PRICE_HISTORY } from './mock/portfolio.mock';

const { Text, Title } = Typography;
const fmtPrice = (v: number) => v.toLocaleString('vi-VN');

type AssetType = 'BOND' | 'STOCK' | 'CCTG_RATE';
interface PriceRow {
  code: string;
  name: string;
  type: AssetType;
  currentPrice: number;
  previousPrice?: number;
  change?: number;
  changePct?: number;
  source: string;
  updatedAt: string;
  updatedBy: string;
}

const BOND_PRICE_ROWS: PriceRow[] = MOCK_BONDS.map(b => ({
  code: b.code, name: b.issuer, type: 'BOND', currentPrice: b.currentPrice,
  previousPrice: b.currentPrice - (b.unrealizedPnl / b.quantity),
  change: (b.currentPrice - b.costPrice), changePct: ((b.currentPrice - b.costPrice) / b.costPrice) * 100,
  source: 'Manual', updatedAt: '2026-04-02 09:00', updatedBy: 'Bộ phận GD',
}));

const STOCK_PRICE_ROWS: PriceRow[] = MOCK_STOCKS.map(s => ({
  code: s.ticker, name: s.company, type: 'STOCK', currentPrice: s.currentPrice,
  previousPrice: s.costPrice * 0.98, change: s.currentPrice - s.costPrice,
  changePct: ((s.currentPrice - s.costPrice) / s.costPrice) * 100,
  source: 'HoSE/HNX', updatedAt: '2026-04-02 15:00', updatedBy: 'Auto-feed',
}));

const CCTG_RATE_ROWS: PriceRow[] = MOCK_CCTG_LIST.map(c => ({
  code: c.code, name: c.bankName, type: 'CCTG_RATE', currentPrice: c.rate,
  previousPrice: c.rate - 0.05, change: +0.05, changePct: +(0.05 / (c.rate - 0.05) * 100).toFixed(2),
  source: 'Manual', updatedAt: '2026-04-02 08:30', updatedBy: 'Kế toán',
}));

const ALL_ROWS = [...BOND_PRICE_ROWS, ...STOCK_PRICE_ROWS, ...CCTG_RATE_ROWS];

const MarketPricesPage: React.FC = () => {
  const [rows, setRows] = useState<PriceRow[]>(ALL_ROWS);
  const [filter, setFilter] = useState<AssetType | 'ALL'>('ALL');
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [historyCode, setHistoryCode] = useState<string | null>(null);
  const [importModal, setImportModal] = useState(false);
  const [fileList, setFileList] = useState<UploadFile[]>([]);

  const [searchText, setSearchText] = useState('');
  const displayRows = rows.filter(r => {
    if (filter !== 'ALL' && r.type !== filter) return false;
    if (searchText) {
      const q = searchText.toLowerCase();
      if (!r.code.toLowerCase().includes(q) && !r.name.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const handleEditStart = (r: PriceRow) => { setEditingCode(r.code); setEditValue(String(r.currentPrice)); };
  const handleEditSave = (code: string) => {
    const v = parseFloat(editValue);
    if (isNaN(v) || v <= 0) { message.error('Giá không hợp lệ'); return; }
    setRows(prev => prev.map(r => r.code === code ? { ...r, currentPrice: v, updatedAt: new Date().toLocaleString('vi-VN'), updatedBy: 'Bạn' } : r));
    setEditingCode(null);
    message.success(`Đã cập nhật giá ${code}: ${v.toLocaleString('vi-VN')}`);
  };

  // How many were updated today
  const updatedToday = rows.filter(r => r.updatedAt.startsWith('2026-04-02')).length;
  const stale = rows.filter(r => !r.updatedAt.startsWith('2026-04-02')).length;
  const historyData = historyCode ? (MOCK_PRICE_HISTORY[historyCode] ?? Array.from({ length: 15 }, (_, i) => ({ date: `${i + 1}/3`, price: 100_000 + Math.round(Math.random() * 2000 - 1000) }))) : [];

  const columns: TableColumnsType<PriceRow> = [
    {
      title: 'Mã', dataIndex: 'code', fixed: 'left', width: 150,
      render: v => <Text strong style={{ fontFamily: 'monospace', fontSize: 12 }}>{v}</Text>,
    },
    {
      title: 'Tên', dataIndex: 'name', width: 160, ellipsis: true,
      render: (v, r) => (
        <Space>
          <Tag color={r.type === 'BOND' ? 'geekblue' : r.type === 'STOCK' ? 'green' : 'orange'} style={{ fontSize: 10 }}>
            {r.type === 'BOND' ? 'TP' : r.type === 'STOCK' ? 'CP' : 'CCTG'}
          </Tag>
          {v}
        </Space>
      ),
    },
    {
      title: 'Giá hiện tại', dataIndex: 'currentPrice', align: 'right', width: 160,
      sorter: (a, b) => a.currentPrice - b.currentPrice,
      render: (v, r) => {
        if (editingCode === r.code) {
          return (
            <Space size={4}>
              <Input size="small" value={editValue} onChange={e => setEditValue(e.target.value)} style={{ width: 100 }} onPressEnter={() => handleEditSave(r.code)} autoFocus />
              <Button size="small" type="primary" icon={<CheckOutlined />} onClick={() => handleEditSave(r.code)} />
              <Button size="small" icon={<CloseOutlined />} onClick={() => setEditingCode(null)} />
            </Space>
          );
        }
        return (
          <Space>
            <Text strong>{r.type === 'CCTG_RATE' ? `${v}%` : fmtPrice(v)}</Text>
            <Button size="small" type="text" icon={<EditOutlined />} onClick={() => handleEditStart(r)} />
          </Space>
        );
      },
    },
    {
      title: 'Thay đổi', align: 'right', width: 130,
      sorter: (a, b) => (a.changePct ?? 0) - (b.changePct ?? 0),
      render: (_, r) => {
        if (r.change === undefined) return '—';
        const color = r.change >= 0 ? '#52c41a' : '#ff4d4f';
        return (
          <Space direction="vertical" size={0}>
            <Text style={{ color, fontSize: 12 }}>{r.change >= 0 ? '+' : ''}{r.type === 'CCTG_RATE' ? `${r.change}%` : fmtPrice(r.change)}</Text>
            <Text style={{ color, fontSize: 11 }}>{r.changePct !== undefined && `(${r.changePct >= 0 ? '+' : ''}${r.changePct.toFixed(2)}%)`}</Text>
          </Space>
        );
      },
    },
    { title: 'Nguồn', dataIndex: 'source', width: 110, render: v => <Tag color={v === 'Auto-feed' ? 'green' : 'default'}>{v}</Tag> },
    { title: 'Cập nhật lúc', dataIndex: 'updatedAt', width: 140, render: v => <Text style={{ fontSize: 12 }}>{v}</Text> },
    { title: 'Người cập nhật', dataIndex: 'updatedBy', width: 130, ellipsis: true },
    {
      title: 'Thao tác', fixed: 'right', width: 120, align: 'center',
      render: (_, r) => (
        <Space>
          <Tooltip title="Lịch sử giá">
            <Button size="small" icon={<HistoryOutlined />} onClick={() => setHistoryCode(r.code)} />
          </Tooltip>
          <Tooltip title="Chỉnh sửa giá">
            <Button size="small" icon={<EditOutlined />} onClick={() => handleEditStart(r)} />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Row align="middle" justify="space-between" style={{ marginBottom: 16 }}>
        <Col><Title level={4} style={{ margin: 0 }}>Bảng giá thị trường</Title></Col>
        <Col>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={() => message.info('Đang làm mới giá từ feed...')}>Làm mới</Button>
            <Button icon={<UploadOutlined />} onClick={() => setImportModal(true)}>Import Excel</Button>
            <Button icon={<DownloadOutlined />}>Xuất Excel</Button>
          </Space>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}><Card size="small"><Statistic title="Tổng tài sản" value={rows.length} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Đã cập nhật hôm nay" value={updatedToday} valueStyle={{ color: '#52c41a' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Chưa cập nhật" value={stale} valueStyle={{ color: stale > 0 ? '#fa8c16' : '#52c41a' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Nguồn tự động (HoSE/HNX)" value={rows.filter(r => r.source === 'Auto-feed').length} /></Card></Col>
      </Row>

      {stale > 0 && (
        <Alert type="warning" showIcon icon={<WarningOutlined />} style={{ marginBottom: 12 }}
          message={`${stale} tài sản chưa được cập nhật giá hôm nay. Vui lòng kiểm tra và cập nhật trước khi tính NAV.`}
          action={<Button size="small" onClick={() => message.info('Đang kiểm tra nguồn feed...')}>Kiểm tra feed</Button>}
        />
      )}

      <Row gutter={8} align="middle" style={{ marginBottom: 12 }}>
        <Col><Input.Search placeholder="Tìm mã, tên tài sản..." style={{ width: 230 }} allowClear value={searchText} onChange={e => setSearchText(e.target.value)} onSearch={setSearchText} /></Col>
        <Col>
          <Select value={filter} onChange={v => setFilter(v as AssetType | 'ALL')} style={{ width: 165 }}
            options={[{ value: 'ALL', label: 'Tất cả loại' }, { value: 'BOND', label: 'Trái phiếu' }, { value: 'STOCK', label: 'Cổ phiếu' }, { value: 'CCTG_RATE', label: 'CCTG (lãi suất)' }]}
          />
        </Col>
      </Row>

      <Table
        columns={columns}
        dataSource={displayRows}
        rowKey="code"
        size="small"
        scroll={{ x: 1100, y: 480 }}
        pagination={{ pageSize: 15, showSizeChanger: true, pageSizeOptions: ['10', '15', '25', '50'], showTotal: (t, r) => `${r[0]}–${r[1]} / ${t} tài sản` }}
      />

      {/* Price History Modal */}
      <Modal open={!!historyCode} onCancel={() => setHistoryCode(null)} footer={null} width={600}
        title={`Lịch sử giá — ${historyCode ?? ''}`}>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={historyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} />
            <YAxis tickFormatter={(v: number) => v.toLocaleString('vi-VN')} tick={{ fontSize: 10 }} />
            <ReTooltip formatter={(v: number) => [v.toLocaleString('vi-VN'), 'Giá']} />
            <Line type="monotone" dataKey="price" stroke="#193665" dot={false} strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </Modal>

      {/* Import Modal */}
      <Modal open={importModal} onCancel={() => setImportModal(false)} title="Import giá từ Excel"
        onOk={() => { message.success('Import thành công (mock)'); setImportModal(false); setFileList([]); }}
        okText="Import" cancelText="Hủy"
      >
        <Upload.Dragger multiple={false} accept=".xlsx,.xls,.csv" fileList={fileList} beforeUpload={() => false}
          onChange={({ fileList: fl }) => setFileList(fl.slice(-1))}>
          <p className="ant-upload-drag-icon"><InboxOutlined /></p>
          <p className="ant-upload-text">Kéo thả file Excel hoặc CSV vào đây</p>
          <p className="ant-upload-hint">Format: cột A = mã tài sản, cột B = giá, cột C = ngày</p>
        </Upload.Dragger>
      </Modal>
    </div>
  );
};

export default MarketPricesPage;
