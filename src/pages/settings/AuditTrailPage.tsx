import React, { useState } from 'react';
import {
  Table, Card, Row, Col, Statistic, Space, Tag, Button, Input, Select,
  DatePicker, Typography, Badge, Drawer, Descriptions, Timeline,
} from 'antd';
import type { TableColumnsType } from 'antd';
import {
  SearchOutlined, DownloadOutlined, EyeOutlined, ClockCircleOutlined,
} from '@ant-design/icons';

const { Text, Title } = Typography;
const { RangePicker } = DatePicker;

type AuditAction = 'CREATE' | 'UPDATE' | 'DELETE' | 'APPROVE' | 'REJECT' | 'EXECUTE' | 'PUBLISH' | 'LOGIN' | 'EXPORT';
type AuditModule = 'Portfolio' | 'Orders' | 'Compliance' | 'FundAccounting' | 'Settings' | 'Auth';

interface AuditEvent {
  id: string;
  timestamp: string;
  user: string;
  role: string;
  action: AuditAction;
  module: AuditModule;
  resource: string;
  detail: string;
  ipAddress: string;
  sessionId: string;
  status: 'success' | 'failure';
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
}

const MOCK_AUDIT_EVENTS: AuditEvent[] = [
  { id: 'AU001', timestamp: '2026-04-14 09:01:20', user: 'nguyen.pm@pvi.am', role: 'pm', action: 'CREATE', module: 'Portfolio', resource: 'KH-2026-007', detail: 'Tạo kế hoạch đầu tư — VCB Bond 2.000 tỷ', ipAddress: '10.10.1.45', sessionId: 'sess-001', status: 'success', before: {}, after: { planId: 'KH-2026-007', status: 'DRAFT' } },
  { id: 'AU002', timestamp: '2026-04-14 09:15:42', user: 'tran.ic@pvi.am', role: 'ic', action: 'APPROVE', module: 'Portfolio', resource: 'KH-2026-006', detail: 'Phê duyệt kế hoạch đầu tư — BID CCTG', ipAddress: '10.10.1.22', sessionId: 'sess-002', status: 'success', before: { status: 'PENDING_APPROVAL' }, after: { status: 'APPROVED' } },
  { id: 'AU003', timestamp: '2026-04-14 09:28:11', user: 'le.ops@pvi.am', role: 'operations', action: 'EXECUTE', module: 'Orders', resource: 'ORD-2026-0045', detail: 'Thực hiện lệnh mua VCB Bond 200 tỷ — giá 102,500', ipAddress: '10.10.1.67', sessionId: 'sess-003', status: 'success', before: { status: 'SENT_OMS', executedQty: 0 }, after: { status: 'EXECUTED', executedQty: 200, executedPrice: 102500 } },
  { id: 'AU004', timestamp: '2026-04-14 09:35:05', user: 'le.ops@pvi.am', role: 'operations', action: 'EXECUTE', module: 'Orders', resource: 'ORD-2026-0046', detail: 'Đồng bộ lệnh sang BRAVO — ORD-2026-0046', ipAddress: '10.10.1.67', sessionId: 'sess-003', status: 'success', before: { bravo: 'PENDING' }, after: { bravo: 'SYNCED' } },
  { id: 'AU005', timestamp: '2026-04-14 09:42:30', user: 'dao.acc@pvi.am', role: 'accounting', action: 'PUBLISH', module: 'FundAccounting', resource: 'NAV-PIF-20260414', detail: 'Công bố NAV quỹ PIF ngày 14/04/2026 — 85,234.56 ₫/đv', ipAddress: '10.10.1.88', sessionId: 'sess-004', status: 'success', before: { status: 'CONFIRMED' }, after: { status: 'PUBLISHED' } },
  { id: 'AU006', timestamp: '2026-04-14 10:01:00', user: 'hoang.risk@pvi.am', role: 'gstt', action: 'UPDATE', module: 'Compliance', resource: 'RULE-TT98-04', detail: 'Bật tự động kiểm tra quy tắc TT98 §4 — giới hạn 25%', ipAddress: '10.10.1.33', sessionId: 'sess-005', status: 'success', before: { autoCheck: false }, after: { autoCheck: true } },
  { id: 'AU007', timestamp: '2026-04-14 10:15:22', user: 'nguyen.pm@pvi.am', role: 'pm', action: 'UPDATE', module: 'Portfolio', resource: 'MBB', detail: 'Cập nhật giá thị trường MBB — 24,300 ₫ → 24,500 ₫', ipAddress: '10.10.1.45', sessionId: 'sess-001', status: 'success', before: { price: 24300 }, after: { price: 24500 } },
  { id: 'AU008', timestamp: '2026-04-14 10:30:44', user: 'tran.ic@pvi.am', role: 'ic', action: 'REJECT', module: 'Portfolio', resource: 'KH-2026-007', detail: 'Từ chối kế hoạch — NVL Bond chưa đủ phân tích rủi ro', ipAddress: '10.10.1.22', sessionId: 'sess-002', status: 'success', before: { status: 'PENDING_APPROVAL' }, after: { status: 'REJECTED', comment: 'Chưa đủ phân tích rủi ro' } },
  { id: 'AU009', timestamp: '2026-04-14 10:45:00', user: 'dao.acc@pvi.am', role: 'accounting', action: 'CREATE', module: 'FundAccounting', resource: 'RECON-20260414', detail: 'Import sao kê ngân hàng — 6 giao dịch', ipAddress: '10.10.1.88', sessionId: 'sess-004', status: 'success', before: {}, after: { matched: 4, unmatched: 2 } },
  { id: 'AU010', timestamp: '2026-04-14 11:02:18', user: 'admin@pvi.am', role: 'admin', action: 'UPDATE', module: 'Settings', resource: 'PIF', detail: 'Cập nhật tham số quỹ PIF — phí quản lý 0.8% → 0.75%', ipAddress: '10.10.0.1', sessionId: 'sess-admin', status: 'success', before: { mgmtFee: 0.008 }, after: { mgmtFee: 0.0075 } },
  { id: 'AU011', timestamp: '2026-04-14 11:15:33', user: 'unknown@attacker.com', role: '—', action: 'LOGIN', module: 'Auth', resource: 'auth/login', detail: 'Đăng nhập thất bại — sai mật khẩu 3 lần liên tiếp', ipAddress: '203.113.44.22', sessionId: 'none', status: 'failure' },
  { id: 'AU012', timestamp: '2026-04-14 11:20:06', user: 'le.ops@pvi.am', role: 'operations', action: 'EXPORT', module: 'Orders', resource: 'orders-export', detail: 'Xuất danh sách lệnh tháng 03/2026 (Excel)', ipAddress: '10.10.1.67', sessionId: 'sess-003', status: 'success' },
  { id: 'AU013', timestamp: '2026-04-14 11:35:50', user: 'dao.acc@pvi.am', role: 'accounting', action: 'UPDATE', module: 'FundAccounting', resource: 'NAV-PIF-20260413', detail: 'Xác nhận NAV quỹ PIF ngày 13/04/2026', ipAddress: '10.10.1.88', sessionId: 'sess-004', status: 'success', before: { status: 'DRAFT' }, after: { status: 'CONFIRMED' } },
  { id: 'AU014', timestamp: '2026-04-14 13:01:12', user: 'nguyen.pm@pvi.am', role: 'pm', action: 'CREATE', module: 'Portfolio', resource: 'KH-2026-008', detail: 'Tạo kế hoạch bán VIC — 50 tỷ', ipAddress: '10.10.1.45', sessionId: 'sess-006', status: 'success' },
  { id: 'AU015', timestamp: '2026-04-14 13:22:40', user: 'hoang.risk@pvi.am', role: 'gstt', action: 'APPROVE', module: 'Portfolio', resource: 'KH-2026-008', detail: 'GSTT phê duyệt kế hoạch bán VIC', ipAddress: '10.10.1.33', sessionId: 'sess-007', status: 'success' },
  { id: 'AU016', timestamp: '2026-04-14 13:45:00', user: 'le.ops@pvi.am', role: 'operations', action: 'EXECUTE', module: 'Orders', resource: 'ORD-2026-0050', detail: 'Thực hiện lệnh bán VIC 5,000 cp', ipAddress: '10.10.1.67', sessionId: 'sess-008', status: 'success' },
  { id: 'AU017', timestamp: '2026-04-14 14:00:00', user: 'admin@pvi.am', role: 'admin', action: 'UPDATE', module: 'Settings', resource: 'RBAC', detail: 'Đổi role của pham.new@pvi.am từ viewer → pm', ipAddress: '10.10.0.1', sessionId: 'sess-admin', status: 'success' },
  { id: 'AU018', timestamp: '2026-04-14 14:15:05', user: 'nguyen.pm@pvi.am', role: 'pm', action: 'EXPORT', module: 'Portfolio', resource: 'portfolio-export', detail: 'Xuất báo cáo danh mục Q1/2026 (PDF)', ipAddress: '10.10.1.45', sessionId: 'sess-006', status: 'success' },
  { id: 'AU019', timestamp: '2026-04-14 14:30:20', user: 'dao.acc@pvi.am', role: 'accounting', action: 'CREATE', module: 'FundAccounting', resource: 'FEE-2026-04', detail: 'Hạch toán phí quản lý tháng 04/2026 — 4 quỹ', ipAddress: '10.10.1.88', sessionId: 'sess-009', status: 'success' },
  { id: 'AU020', timestamp: '2026-04-14 14:48:11', user: 'tran.ic@pvi.am', role: 'ic', action: 'APPROVE', module: 'Portfolio', resource: 'KH-2026-005', detail: 'IC phê duyệt kế hoạch — CTG Bond 500 tỷ', ipAddress: '10.10.1.22', sessionId: 'sess-010', status: 'success' },
  { id: 'AU021', timestamp: '2026-04-14 15:00:00', user: 'hoang.risk@pvi.am', role: 'gstt', action: 'REJECT', module: 'Compliance', resource: 'ALERT-TT98-001', detail: 'Từ chối ghi nhận cảnh báo — lỗi dữ liệu giá', ipAddress: '10.10.1.33', sessionId: 'sess-011', status: 'success' },
  { id: 'AU022', timestamp: '2026-04-14 15:20:30', user: 'admin@pvi.am', role: 'admin', action: 'DELETE', module: 'Compliance', resource: 'DOC-OLD-003', detail: 'Xóa văn bản pháp lý hết hiệu lực — TT23/2008', ipAddress: '10.10.0.1', sessionId: 'sess-admin', status: 'success' },
  { id: 'AU023', timestamp: '2026-04-14 15:35:44', user: 'le.ops@pvi.am', role: 'operations', action: 'UPDATE', module: 'Orders', resource: 'ORD-2026-0040', detail: 'Cập nhật số tham chiếu BRAVO — BRAVO-2026-00198', ipAddress: '10.10.1.67', sessionId: 'sess-012', status: 'success' },
  { id: 'AU024', timestamp: '2026-04-14 15:55:00', user: 'admin@pvi.am', role: 'admin', action: 'EXPORT', module: 'Settings', resource: 'audit-export', detail: 'Xuất audit log toàn bộ Q1/2026', ipAddress: '10.10.0.1', sessionId: 'sess-admin', status: 'success' },
  { id: 'AU025', timestamp: '2026-04-14 16:05:15', user: 'dao.acc@pvi.am', role: 'accounting', action: 'UPDATE', module: 'FundAccounting', resource: 'FEE-PIF-CUSTODY', detail: 'Xác nhận thanh toán phí lưu ký PIF — 456 triệu', ipAddress: '10.10.1.88', sessionId: 'sess-013', status: 'success', before: { status: 'INVOICED' }, after: { status: 'PAID' } },
];

const ACTION_CONFIG: Record<AuditAction, { color: string; label: string }> = {
  CREATE: { color: 'success', label: 'Tạo mới' },
  UPDATE: { color: 'processing', label: 'Cập nhật' },
  DELETE: { color: 'error', label: 'Xóa' },
  APPROVE: { color: 'success', label: 'Phê duyệt' },
  REJECT: { color: 'orange', label: 'Từ chối' },
  EXECUTE: { color: 'purple', label: 'Thực hiện' },
  PUBLISH: { color: 'cyan', label: 'Công bố' },
  LOGIN: { color: 'default', label: 'Đăng nhập' },
  EXPORT: { color: 'geekblue', label: 'Xuất dữ liệu' },
};

const MODULE_CONFIG: Record<AuditModule, { color: string }> = {
  Portfolio: { color: 'blue' },
  Orders: { color: 'purple' },
  Compliance: { color: 'orange' },
  FundAccounting: { color: 'cyan' },
  Settings: { color: 'geekblue' },
  Auth: { color: 'red' },
};

const AuditTrailPage: React.FC = () => {
  const [searchUser, setSearchUser] = useState('');
  const [filterAction, setFilterAction] = useState<AuditAction | 'ALL'>('ALL');
  const [filterModule, setFilterModule] = useState<AuditModule | 'ALL'>('ALL');
  const [detailRecord, setDetailRecord] = useState<AuditEvent | null>(null);

  const displayed = MOCK_AUDIT_EVENTS
    .filter(e => !searchUser || e.user.toLowerCase().includes(searchUser.toLowerCase()))
    .filter(e => filterAction === 'ALL' || e.action === filterAction)
    .filter(e => filterModule === 'ALL' || e.module === filterModule);

  const failureCount = MOCK_AUDIT_EVENTS.filter(e => e.status === 'failure').length;
  const uniqueUsers = new Set(MOCK_AUDIT_EVENTS.map(e => e.user)).size;

  const columns: TableColumnsType<AuditEvent> = [
    { title: 'Thời gian', dataIndex: 'timestamp', width: 160, sorter: (a, b) => a.timestamp.localeCompare(b.timestamp), defaultSortOrder: 'descend' },
    { title: 'Người dùng', dataIndex: 'user', width: 190, ellipsis: true, render: (v, r) => (
      <Space direction="vertical" size={0}>
        <Text style={{ fontSize: 12 }}>{v}</Text>
        <Tag style={{ fontSize: 10, padding: '0 4px', margin: 0 }} color="default">{r.role}</Tag>
      </Space>
    )},
    { title: 'Hành động', dataIndex: 'action', width: 110, render: (v: AuditAction) => <Tag color={ACTION_CONFIG[v].color}>{ACTION_CONFIG[v].label}</Tag> },
    { title: 'Module', dataIndex: 'module', width: 120, render: (v: AuditModule) => <Tag color={MODULE_CONFIG[v].color}>{v}</Tag> },
    { title: 'Đối tượng', dataIndex: 'resource', width: 160, render: v => <Text code style={{ fontSize: 11 }}>{v}</Text> },
    { title: 'Chi tiết', dataIndex: 'detail', ellipsis: true },
    { title: 'IP', dataIndex: 'ipAddress', width: 130, render: v => <Text style={{ fontFamily: 'monospace', fontSize: 11 }}>{v}</Text> },
    { title: 'KQ', dataIndex: 'status', width: 80, align: 'center', render: v => v === 'success' ? <Badge status="success" /> : <Badge status="error" /> },
    { title: '', width: 50, align: 'center', render: (_, r) => <Button size="small" icon={<EyeOutlined />} onClick={() => setDetailRecord(r)} /> },
  ];

  return (
    <div>
      <Title level={3} style={{ marginBottom: 20 }}>Nhật ký kiểm toán</Title>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}><Card size="small"><Statistic title="Tổng sự kiện" value={MOCK_AUDIT_EVENTS.length} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Hôm nay" value={MOCK_AUDIT_EVENTS.length} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Người dùng hoạt động" value={uniqueUsers} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="Sự kiện thất bại" value={failureCount} valueStyle={{ color: failureCount > 0 ? '#ff4d4f' : '#52c41a' }} /></Card></Col>
      </Row>

      <Row gutter={8} style={{ marginBottom: 12 }}>
        <Col>
          <Input prefix={<SearchOutlined />} placeholder="Tìm người dùng..." value={searchUser} onChange={e => setSearchUser(e.target.value)} style={{ width: 200 }} allowClear />
        </Col>
        <Col>
          <Select value={filterAction} onChange={v => setFilterAction(v as AuditAction | 'ALL')} style={{ width: 140 }}
            options={[{ value: 'ALL', label: 'Tất cả hành động' }, ...Object.entries(ACTION_CONFIG).map(([v, c]) => ({ value: v, label: c.label }))]} />
        </Col>
        <Col>
          <Select value={filterModule} onChange={v => setFilterModule(v as AuditModule | 'ALL')} style={{ width: 150 }}
            options={[{ value: 'ALL', label: 'Tất cả module' }, ...Object.keys(MODULE_CONFIG).map(v => ({ value: v, label: v }))]} />
        </Col>
        <Col>
          <RangePicker format="DD/MM/YYYY" />
        </Col>
        <Col flex="auto" />
        <Col><Button icon={<DownloadOutlined />}>Xuất log</Button></Col>
      </Row>

      <Table columns={columns} dataSource={displayed} rowKey="id" size="small" scroll={{ x: 1100 }} pagination={{ pageSize: 20 }}
        rowClassName={r => r.status === 'failure' ? 'ant-table-row-danger' : ''}
      />

      <Drawer title="Chi tiết sự kiện" open={!!detailRecord} onClose={() => setDetailRecord(null)} width={560}>
        {detailRecord && (
          <>
            <Descriptions column={1} size="small" bordered>
              <Descriptions.Item label="ID">{detailRecord.id}</Descriptions.Item>
              <Descriptions.Item label="Thời gian">{detailRecord.timestamp}</Descriptions.Item>
              <Descriptions.Item label="Người dùng">{detailRecord.user}</Descriptions.Item>
              <Descriptions.Item label="Vai trò">{detailRecord.role}</Descriptions.Item>
              <Descriptions.Item label="Hành động"><Tag color={ACTION_CONFIG[detailRecord.action].color}>{ACTION_CONFIG[detailRecord.action].label}</Tag></Descriptions.Item>
              <Descriptions.Item label="Module"><Tag color={MODULE_CONFIG[detailRecord.module as AuditModule].color}>{detailRecord.module}</Tag></Descriptions.Item>
              <Descriptions.Item label="Đối tượng"><Text code>{detailRecord.resource}</Text></Descriptions.Item>
              <Descriptions.Item label="Chi tiết">{detailRecord.detail}</Descriptions.Item>
              <Descriptions.Item label="IP">{detailRecord.ipAddress}</Descriptions.Item>
              <Descriptions.Item label="Session ID"><Text code style={{ fontSize: 11 }}>{detailRecord.sessionId}</Text></Descriptions.Item>
              <Descriptions.Item label="Kết quả"><Badge status={detailRecord.status === 'success' ? 'success' : 'error'} text={detailRecord.status === 'success' ? 'Thành công' : 'Thất bại'} /></Descriptions.Item>
            </Descriptions>

            {(detailRecord.before || detailRecord.after) && (
              <>
                <Title level={5} style={{ marginTop: 20, marginBottom: 8 }}>Thay đổi dữ liệu</Title>
                <Timeline
                  items={[
                    ...(detailRecord.before && Object.keys(detailRecord.before).length > 0 ? [{
                      color: 'red',
                      dot: <ClockCircleOutlined />,
                      children: <><Text type="secondary">Trước:</Text><pre style={{ margin: 0, fontSize: 11, background: '#fff2f0', padding: 8, borderRadius: 4 }}>{JSON.stringify(detailRecord.before, null, 2)}</pre></>,
                    }] : []),
                    ...(detailRecord.after && Object.keys(detailRecord.after).length > 0 ? [{
                      color: 'green',
                      children: <><Text type="secondary">Sau:</Text><pre style={{ margin: 0, fontSize: 11, background: '#f6ffed', padding: 8, borderRadius: 4 }}>{JSON.stringify(detailRecord.after, null, 2)}</pre></>,
                    }] : []),
                  ]}
                />
              </>
            )}
          </>
        )}
      </Drawer>
    </div>
  );
};

export default AuditTrailPage;
