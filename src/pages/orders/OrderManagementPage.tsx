import React, { useState, useMemo } from 'react';
import {
  Table, Button, Tag, Space, Typography, Row, Col, Card, Statistic, Drawer,
  Modal, Form, InputNumber, Input, DatePicker, Descriptions, Alert, Steps,
  Checkbox, Badge, Tooltip, Progress, Divider, message, Select,
} from 'antd';
import type { TableColumnsType } from 'antd';
import {
  PlayCircleOutlined, SyncOutlined, EyeOutlined, FilePdfOutlined,
  CheckCircleOutlined, CloseCircleOutlined, WarningOutlined, CheckOutlined,
  ReloadOutlined, DownloadOutlined, ExclamationCircleOutlined,
} from '@ant-design/icons';
import {
  MOCK_ORDERS, ORDER_STATUS_CONFIG, TX_LABEL, MockOrder, OrderStatus, BravoSyncStatus,
} from './mock/orders.mock';

const { Text, Title } = Typography;
const { RangePicker } = DatePicker;
const fmtTy = (v: number) => `${(v / 1_000_000_000).toFixed(2)} tỷ`;

const BRAVO_CONFIG: Record<BravoSyncStatus, { color: string; label: string }> = {
  SYNCED: { color: 'success', label: 'Đã sync' },
  PENDING: { color: 'warning', label: 'Chờ sync' },
  FAILED: { color: 'error', label: 'Lỗi sync' },
  NOT_REQUIRED: { color: 'default', label: 'Không cần' },
};

const CHECKLIST_LABELS: Record<keyof MockOrder['checklist'], string> = {
  priceVerified: 'Đã xác nhận giá giao dịch',
  counterpartyApproved: 'Đã xác nhận đối tác',
  settlementDateSet: 'Đã xác định ngày thanh toán',
  complianceCleared: 'Tuân thủ đã xác nhận',
  sentToCounterparty: 'Đã gửi xác nhận cho đối tác',
};

// BRAVO sync steps modal
const BRAVO_STEPS = [
  { title: 'Kết nối API', description: 'Kết nối đến Bravo server' },
  { title: 'Gửi lệnh', description: 'Đẩy dữ liệu lệnh' },
  { title: 'Nhận phản hồi', description: 'Lấy số tham chiếu Bravo' },
  { title: 'Xác nhận', description: 'Lưu kết quả đồng bộ' },
];

// ── Order Detail Drawer ───────────────────────────────────────────────────────
const OrderDetailDrawer: React.FC<{
  order: MockOrder | null;
  onClose: () => void;
  onExecute: (order: MockOrder) => void;
  onBravoSync: (id: string) => void;
}> = ({ order, onClose, onExecute, onBravoSync }) => {
  if (!order) return null;

  const checklistDone = Object.values(order.checklist).filter(Boolean).length;
  const checklistTotal = Object.keys(order.checklist).length;
  const canExecute = order.status === 'CONFIRMED' || order.status === 'SENT_OMS';
  const canSync = order.bravoStatus === 'FAILED' || order.bravoStatus === 'PENDING';

  const statusCfg = ORDER_STATUS_CONFIG[order.status];
  const pctExecuted = order.orderedQty > 0 ? (order.executedQty / order.orderedQty) * 100 : 0;

  return (
    <Drawer open={!!order} onClose={onClose} title={`Lệnh ${order.orderNo}`} width={680}>
      {/* Status + progress */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={8}>
          <Card size="small"><Statistic title="Trạng thái" value={statusCfg.label} valueStyle={{ color: statusCfg.color === 'error' ? '#ff4d4f' : statusCfg.color === 'success' ? '#52c41a' : undefined }} /></Card>
        </Col>
        <Col span={8}>
          <Card size="small"><Statistic title="Đã khớp" value={pctExecuted.toFixed(0)} suffix="%" prefix={<Progress type="circle" percent={+pctExecuted.toFixed(0)} size={24} />} /></Card>
        </Col>
        <Col span={8}>
          <Card size="small">
            <Statistic title="Checklist" value={`${checklistDone}/${checklistTotal}`}
              valueStyle={{ color: checklistDone === checklistTotal ? '#52c41a' : '#fa8c16' }} />
          </Card>
        </Col>
      </Row>

      {/* Order info */}
      <Descriptions column={2} bordered size="small" style={{ marginBottom: 16 }}>
        <Descriptions.Item label="Số lệnh" span={2}><Text strong style={{ fontFamily: 'monospace' }}>{order.orderNo}</Text></Descriptions.Item>
        <Descriptions.Item label="KHĐT"><Text style={{ fontFamily: 'monospace' }}>{order.planCode}</Text></Descriptions.Item>
        <Descriptions.Item label="Quỹ"><Tag color="geekblue">{order.fundId}</Tag></Descriptions.Item>
        <Descriptions.Item label="Loại GD"><Tag>{TX_LABEL[order.txType]}</Tag></Descriptions.Item>
        <Descriptions.Item label="Tài sản"><Text strong>{order.assetCode}</Text></Descriptions.Item>
        <Descriptions.Item label="KL lệnh">{order.orderedQty.toLocaleString('vi-VN')}</Descriptions.Item>
        <Descriptions.Item label="Giá đề xuất">{order.proposedPrice.toLocaleString('vi-VN')} ₫</Descriptions.Item>
        <Descriptions.Item label="GT đề xuất (tỷ)">{fmtTy(order.proposedValue)}</Descriptions.Item>
        <Descriptions.Item label="Đối tác"><Text>{order.counterparty}</Text></Descriptions.Item>
        {order.executedQty > 0 && (
          <>
            <Descriptions.Item label="KL đã khớp"><Text strong style={{ color: '#52c41a' }}>{order.executedQty.toLocaleString('vi-VN')}</Text></Descriptions.Item>
            <Descriptions.Item label="Giá thực hiện"><Text strong>{order.executedPrice?.toLocaleString('vi-VN')} ₫</Text></Descriptions.Item>
            <Descriptions.Item label="Số xác nhận">{order.confirmNo ?? '—'}</Descriptions.Item>
            <Descriptions.Item label="Ngày TH"><Text>{order.executedAt ? new Date(order.executedAt).toLocaleString('vi-VN') : '—'}</Text></Descriptions.Item>
            <Descriptions.Item label="Ngày TT">{order.settlementDate ?? '—'}</Descriptions.Item>
          </>
        )}
      </Descriptions>

      {/* Checklist */}
      <Title level={5} style={{ marginBottom: 8 }}>Checklist thực hiện</Title>
      {Object.entries(order.checklist).map(([key, val]) => (
        <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          {val ? <CheckCircleOutlined style={{ color: '#52c41a' }} /> : <ExclamationCircleOutlined style={{ color: '#fa8c16' }} />}
          <Text>{CHECKLIST_LABELS[key as keyof MockOrder['checklist']]}</Text>
          <Tag color={val ? 'success' : 'warning'} style={{ marginLeft: 'auto', fontSize: 10 }}>{val ? 'Hoàn thành' : 'Chờ'}</Tag>
        </div>
      ))}

      {/* Notes */}
      {order.notes && (
        <div style={{ marginTop: 12, padding: 10, background: '#fafafa', borderRadius: 6, border: '1px solid #f0f0f0' }}>
          <Text type="secondary" style={{ fontSize: 12 }}>{order.notes}</Text>
        </div>
      )}

      {/* Bravo */}
      <Divider style={{ margin: '12px 0' }} />
      <Space>
        <Badge color={BRAVO_CONFIG[order.bravoStatus].color} text={`Bravo: ${BRAVO_CONFIG[order.bravoStatus].label}`} />
        {order.bravoRef && <Tag color="geekblue">{order.bravoRef}</Tag>}
      </Space>

      {/* Actions */}
      <Space style={{ marginTop: 16 }}>
        {canExecute && (
          <Button type="primary" icon={<PlayCircleOutlined />} onClick={() => onExecute(order)}>Nhập kết quả thực hiện</Button>
        )}
        {canSync && (
          <Button icon={<SyncOutlined />} onClick={() => onBravoSync(order.id)}>Đồng bộ Bravo</Button>
        )}
        <Button icon={<FilePdfOutlined />} onClick={() => message.info('Đang tạo báo cáo PDF...')}>Báo cáo GD</Button>
      </Space>
    </Drawer>
  );
};

// ── Execute Order Modal ───────────────────────────────────────────────────────
const ExecuteOrderModal: React.FC<{
  order: MockOrder | null;
  onClose: () => void;
  onConfirm: (id: string, data: { executedQty: number; executedPrice: number; confirmNo: string; settlementDate: string }) => void;
}> = ({ order, onClose, onConfirm }) => {
  const [form] = Form.useForm();
  if (!order) return null;

  const handleOk = async () => {
    const values = await form.validateFields();
    onConfirm(order.id, {
      executedQty: values.executedQty,
      executedPrice: values.executedPrice,
      confirmNo: values.confirmNo,
      settlementDate: values.settlementDate?.format('YYYY-MM-DD'),
    });
    form.resetFields();
  };

  return (
    <Modal open={!!order} title={`Nhập kết quả thực hiện — ${order.orderNo}`} onCancel={onClose} onOk={handleOk} okText="Xác nhận" cancelText="Hủy" width={500}>
      <Alert type="info" showIcon style={{ marginBottom: 12 }}
        message={`Lệnh đề xuất: ${order.orderedQty.toLocaleString('vi-VN')} @ ${order.proposedPrice.toLocaleString('vi-VN')} ₫`} />
      <Form form={form} layout="vertical" initialValues={{ executedQty: order.orderedQty, executedPrice: order.proposedPrice }}>
        <Row gutter={12}>
          <Col span={12}>
            <Form.Item label="Khối lượng đã khớp" name="executedQty" rules={[{ required: true }, { type: 'number', min: 1, max: order.orderedQty }]}>
              <InputNumber style={{ width: '100%' }} min={1} max={order.orderedQty} formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="Giá thực hiện (₫)" name="executedPrice" rules={[{ required: true }, { type: 'number', min: 1 }]}>
              <InputNumber style={{ width: '100%' }} min={1} formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={12}>
          <Col span={12}>
            <Form.Item label="Số xác nhận / Ref" name="confirmNo">
              <Input placeholder="VCB-CONF-..." />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="Ngày thanh toán" name="settlementDate" rules={[{ required: true }]}>
              <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item label="Ghi chú" name="notes">
          <Input.TextArea rows={2} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

// ── Bravo Sync Modal ──────────────────────────────────────────────────────────
const BravoSyncModal: React.FC<{ orderId: string | null; onClose: () => void; onDone: (id: string) => void }> = ({ orderId, onClose, onDone }) => {
  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(false);

  const handleSync = () => {
    setRunning(true);
    setStep(0);
    let s = 0;
    const timer = setInterval(() => {
      s++;
      setStep(s);
      if (s >= BRAVO_STEPS.length - 1) {
        clearInterval(timer);
        setRunning(false);
        if (orderId) { onDone(orderId); onClose(); }
      }
    }, 800);
  };

  return (
    <Modal open={!!orderId} title="Đồng bộ lệnh với hệ thống Bravo" onCancel={onClose} footer={
      <Space>
        <Button onClick={onClose}>Đóng</Button>
        <Button type="primary" icon={<SyncOutlined spin={running} />} onClick={handleSync} loading={running}>
          {running ? 'Đang đồng bộ...' : 'Bắt đầu đồng bộ'}
        </Button>
      </Space>
    } width={500}>
      <Steps direction="vertical" current={step} style={{ marginTop: 8 }}
        items={BRAVO_STEPS.map((s, i) => ({
          title: s.title,
          description: s.description,
          status: i < step ? 'finish' : i === step && running ? 'process' : 'wait',
        }))}
      />
    </Modal>
  );
};

// ── Main Page ─────────────────────────────────────────────────────────────────
const OrderManagementPage: React.FC = () => {
  const [orders, setOrders] = useState<MockOrder[]>(MOCK_ORDERS);
  const [selectedOrder, setSelectedOrder] = useState<MockOrder | null>(null);
  const [executeOrder, setExecuteOrder] = useState<MockOrder | null>(null);
  const [bravoOrderId, setBravoOrderId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [filterFund, setFilterFund]     = useState('ALL');
  const [searchText, setSearchText]     = useState('');
  const [dateRange, setDateRange]       = useState<any[] | null>(null);

  const displayOrders = useMemo(() => orders.filter(o => {
    if (filterStatus !== 'ALL' && o.status !== filterStatus) return false;
    if (filterFund   !== 'ALL' && o.fundId   !== filterFund)   return false;
    if (searchText) {
      const q = searchText.toLowerCase();
      if (!o.orderNo.toLowerCase().includes(q) &&
          !o.assetCode.toLowerCase().includes(q) &&
          !o.assetName.toLowerCase().includes(q)) return false;
    }
    if (dateRange?.[0] && dateRange?.[1]) {
      const d = new Date(o.createdAt).getTime();
      if (d < (dateRange[0] as any).valueOf() || d > (dateRange[1] as any).valueOf() + 86400000) return false;
    }
    return true;
  }), [orders, filterStatus, filterFund, searchText, dateRange]);

  const handleExecuteConfirm = (id: string, data: { executedQty: number; executedPrice: number; confirmNo: string; settlementDate: string }) => {
    setOrders(prev => prev.map(o => o.id === id ? {
      ...o,
      executedQty: data.executedQty, executedPrice: data.executedPrice,
      executedValue: data.executedQty * data.executedPrice,
      confirmNo: data.confirmNo, settlementDate: data.settlementDate,
      executedAt: new Date().toISOString(),
      status: (data.executedQty >= o.orderedQty ? 'EXECUTED' : 'PARTIALLY_EXECUTED') as OrderStatus,
      bravoStatus: 'PENDING',
    } : o));
    setExecuteOrder(null);
    setSelectedOrder(null);
    message.success('Đã ghi nhận kết quả thực hiện lệnh');
  };

  const handleBravoDone = (id: string) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, bravoStatus: 'SYNCED', bravoRef: `BRV-${Date.now()}` } : o));
    message.success('Đồng bộ Bravo thành công!');
  };

  // Stats
  const pending = orders.filter(o => o.status === 'CONFIRMED' || o.status === 'SENT_OMS').length;
  const executed = orders.filter(o => o.status === 'EXECUTED' || o.status === 'PARTIALLY_EXECUTED').length;
  const settled = orders.filter(o => o.status === 'SETTLED').length;
  const bravoFailed = orders.filter(o => o.bravoStatus === 'FAILED').length;
  const totalPendingValue = orders.filter(o => ['CONFIRMED', 'SENT_OMS', 'EXECUTED', 'PARTIALLY_EXECUTED'].includes(o.status)).reduce((s, o) => s + o.proposedValue, 0);

  const columns: TableColumnsType<MockOrder> = [
    {
      title: 'Số lệnh', dataIndex: 'orderNo', fixed: 'left', width: 180,
      render: (v, r) => (
        <Space direction="vertical" size={0}>
          <Text strong style={{ fontFamily: 'monospace', fontSize: 12 }}>{v}</Text>
          <Text type="secondary" style={{ fontSize: 11 }}>{r.planCode}</Text>
        </Space>
      ),
    },
    { title: 'Quỹ', dataIndex: 'fundId', width: 70, render: v => <Tag color="geekblue">{v}</Tag> },
    {
      title: 'Tài sản / Loại GD', width: 200,
      render: (_, r) => (
        <div>
          <Text strong style={{ fontFamily: 'monospace', fontSize: 12 }}>{r.assetCode}</Text>
          <Space style={{ marginTop: 2 }}>
            <Tag color={r.txType === 'BUY' ? 'blue' : r.txType === 'SELL' ? 'volcano' : 'purple'} style={{ fontSize: 10 }}>{TX_LABEL[r.txType]}</Tag>
            <Tag style={{ fontSize: 10 }}>{r.assetClass}</Tag>
          </Space>
        </div>
      ),
    },
    {
      title: 'KL lệnh / KL khớp', align: 'right', width: 150,
      render: (_, r) => (
        <div>
          <Text>{r.orderedQty.toLocaleString('vi-VN')}</Text>
          {r.executedQty > 0 && (
            <>
              <br />
              <Text style={{ color: r.executedQty >= r.orderedQty ? '#52c41a' : '#fa8c16', fontSize: 12 }}>✓ {r.executedQty.toLocaleString('vi-VN')}</Text>
              <Progress percent={+(r.executedQty / r.orderedQty * 100).toFixed(0)} showInfo={false} size="small" strokeColor={r.executedQty >= r.orderedQty ? '#52c41a' : '#fa8c16'} />
            </>
          )}
        </div>
      ),
    },
    {
      title: 'Giá trị (tỷ)', align: 'right', width: 120,
      sorter: (a, b) => (a.executedValue || a.proposedValue) - (b.executedValue || b.proposedValue),
      render: (_, r) => <Text strong>{fmtTy(r.executedValue > 0 ? r.executedValue : r.proposedValue)}</Text>,
    },
    {
      title: 'Trạng thái', dataIndex: 'status', width: 140,
      filters: Object.entries(ORDER_STATUS_CONFIG).map(([v, c]) => ({ text: c.label, value: v })),
      onFilter: (v, r) => r.status === v,
      render: (v: OrderStatus) => <Tag color={ORDER_STATUS_CONFIG[v].color}>{ORDER_STATUS_CONFIG[v].label}</Tag>,
    },
    {
      title: 'Bravo', dataIndex: 'bravoStatus', width: 120,
      render: (v: BravoSyncStatus) => <Badge status={v === 'SYNCED' ? 'success' : v === 'FAILED' ? 'error' : v === 'PENDING' ? 'warning' : 'default'} text={BRAVO_CONFIG[v].label} />,
    },
    {
      title: 'Checklist', width: 110, align: 'center',
      render: (_, r) => {
        const done = Object.values(r.checklist).filter(Boolean).length;
        const total = Object.keys(r.checklist).length;
        return <Progress type="circle" percent={+(done / total * 100).toFixed(0)} size={36} format={() => `${done}/${total}`} strokeColor={done === total ? '#52c41a' : '#fa8c16'} />;
      },
    },
    { title: 'Ngày tạo', dataIndex: 'createdAt', width: 130, sorter: (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(), defaultSortOrder: 'descend' as const, render: v => <Text style={{ fontSize: 11 }}>{new Date(v).toLocaleDateString('vi-VN')}</Text> },
    {
      title: 'Thao tác', fixed: 'right', width: 130, align: 'center',
      render: (_, r) => (
        <Space>
          <Tooltip title="Xem chi tiết"><Button size="small" icon={<EyeOutlined />} onClick={() => setSelectedOrder(r)} /></Tooltip>
          {(r.status === 'CONFIRMED' || r.status === 'SENT_OMS') && (
            <Tooltip title="Nhập kết quả TH"><Button size="small" type="primary" icon={<PlayCircleOutlined />} onClick={() => setExecuteOrder(r)} /></Tooltip>
          )}
          {(r.bravoStatus === 'FAILED' || r.bravoStatus === 'PENDING') && (
            <Tooltip title="Đồng bộ Bravo"><Button size="small" icon={<SyncOutlined />} onClick={() => setBravoOrderId(r.id)} /></Tooltip>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Row align="middle" justify="space-between" style={{ marginBottom: 16 }}>
        <Col><Title level={4} style={{ margin: 0 }}>Quản lý Lệnh Giao dịch</Title></Col>
        <Col>
          <Space>
            <Button icon={<ReloadOutlined />}>Làm mới</Button>
            <Button icon={<DownloadOutlined />}>Xuất Excel</Button>
          </Space>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={5}><Card size="small"><Statistic title="Đang xử lý" value={pending} valueStyle={{ color: '#193665' }} /></Card></Col>
        <Col span={5}><Card size="small"><Statistic title="Đã thực hiện" value={executed} valueStyle={{ color: '#52c41a' }} /></Card></Col>
        <Col span={5}><Card size="small"><Statistic title="Đã thanh toán" value={settled} /></Card></Col>
        <Col span={5}><Card size="small"><Statistic title="Bravo lỗi sync" value={bravoFailed} valueStyle={{ color: bravoFailed > 0 ? '#ff4d4f' : '#52c41a' }} /></Card></Col>
        <Col span={4}><Card size="small"><Statistic title="GT đang xử lý (tỷ)" value={fmtTy(totalPendingValue)} /></Card></Col>
      </Row>

      {bravoFailed > 0 && (
        <Alert type="error" showIcon style={{ marginBottom: 12 }}
          message={`${bravoFailed} lệnh lỗi đồng bộ Bravo. Vui lòng kiểm tra và đồng bộ lại.`}
          action={<Button size="small" danger>Đồng bộ tất cả</Button>}
        />
      )}

      <Row gutter={8} align="middle" style={{ marginBottom: 12 }}>
        <Col><Input.Search placeholder="Tìm số lệnh, mã tài sản..." style={{ width: 230 }} allowClear value={searchText} onChange={e => setSearchText(e.target.value)} onSearch={setSearchText} /></Col>
        <Col>
          <Select value={filterStatus} onChange={setFilterStatus} style={{ width: 170 }}
            options={[{ value: 'ALL', label: 'Tất cả trạng thái' }, ...Object.entries(ORDER_STATUS_CONFIG).map(([v, c]) => ({ value: v, label: c.label }))]} />
        </Col>
        <Col>
          <Select value={filterFund} onChange={setFilterFund} style={{ width: 120 }}
            options={[{ value: 'ALL', label: 'Tất cả quỹ' }, ...['PIF','POF','GTF','BAF'].map(f => ({ value: f, label: f }))]} />
        </Col>
        <Col><RangePicker format="DD/MM/YYYY" value={dateRange as any} onChange={v => setDateRange(v as any)} /></Col>
      </Row>

      <Table
        columns={columns}
        dataSource={displayOrders}
        rowKey="id"
        size="small"
        scroll={{ x: 1400, y: 460 }}
        pagination={{ pageSize: 15, showSizeChanger: true, pageSizeOptions: ['10', '15', '25', '50'], showTotal: (t, r) => `${r[0]}–${r[1]} / ${t} lệnh` }}
        rowClassName={r => r.bravoStatus === 'FAILED' ? 'ant-table-row-error' : r.status === 'PARTIALLY_EXECUTED' ? 'ant-table-row-warning' : ''}
      />

      <OrderDetailDrawer
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onExecute={(o) => { setExecuteOrder(o); setSelectedOrder(null); }}
        onBravoSync={(id) => { setBravoOrderId(id); setSelectedOrder(null); }}
      />
      <ExecuteOrderModal order={executeOrder} onClose={() => setExecuteOrder(null)} onConfirm={handleExecuteConfirm} />
      <BravoSyncModal orderId={bravoOrderId} onClose={() => setBravoOrderId(null)} onDone={handleBravoDone} />
    </div>
  );
};

export default OrderManagementPage;
