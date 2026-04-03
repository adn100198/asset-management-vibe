import React, { useState } from 'react';
import {
  Table, Button, Tag, Space, Badge, Select, Input, DatePicker, Row, Col,
  Tooltip, Popconfirm, Drawer, Timeline, Typography, Divider, message,
  Card, Statistic, Progress, Modal, Form, Alert,
} from 'antd';
import type { TableColumnsType } from 'antd';
import {
  PlusOutlined, EyeOutlined, EditOutlined, SendOutlined, CheckOutlined, CloseOutlined,
  SwapOutlined, SearchOutlined, FilterOutlined, PaperClipOutlined, FileDoneOutlined,
  CheckCircleOutlined, CloseCircleOutlined, ExclamationCircleOutlined, WarningOutlined,
} from '@ant-design/icons';
import {
  MOCK_INVESTMENT_PLANS, MockInvestmentPlan, PlanStatus, AssetClassKey,
} from './mock/portfolio.mock';
import { MOCK_FUNDS } from '../dashboard/mock/dashboard.mock';
import { usePermission } from '@/hooks/usePermission';
import PermissionGate from '@/components/auth/PermissionGate';
import InvestmentPlanForm from './InvestmentPlanForm';

const { Text, Title } = Typography;
const { RangePicker } = DatePicker;

const STATUS_CONFIG: Record<PlanStatus, { color: string; label: string }> = {
  DRAFT: { color: 'default', label: 'Nháp' },
  PENDING_IC: { color: 'processing', label: 'Chờ IC duyệt' },
  PENDING_GSTT: { color: 'warning', label: 'Chờ GSTT duyệt' },
  APPROVED: { color: 'success', label: 'Đã duyệt' },
  REJECTED: { color: 'error', label: 'Từ chối' },
  TRANSFERRED: { color: 'purple', label: 'Đã chuyển OMS' },
};

const TX_LABELS: Record<string, string> = {
  BUY: 'Mua', SELL: 'Bán', REPO_BUY: 'Repo Mua', REPO_SELL: 'Repo Bán', BUYBACK: 'Thanh toán',
};

const ASSET_LABELS: Record<AssetClassKey, string> = {
  BOND: 'Trái phiếu', CCTG: 'CCTG', STOCK: 'Cổ phiếu',
};

const fmtTy = (v: number) => `${(v / 1_000_000_000).toFixed(1)} tỷ`;

const ComplianceBadge: React.FC<{ passed: boolean | null; blocks: number; warns: number }> = ({ passed, blocks, warns }) => {
  if (passed === null) return <Tag color="default">Chưa kiểm tra</Tag>;
  if (blocks > 0) return <Tag color="error" icon={<CloseCircleOutlined />}>BLOCK ({blocks})</Tag>;
  if (warns > 0) return <Tag color="warning" icon={<WarningOutlined />}>WARN ({warns})</Tag>;
  return <Tag color="success" icon={<CheckCircleOutlined />}>PASS</Tag>;
};

// ── Detail Drawer ─────────────────────────────────────────────────────────────
const PlanDetailDrawer: React.FC<{
  plan: MockInvestmentPlan | null;
  onClose: () => void;
  onApprove: (id: string, comment: string) => void;
  onReject: (id: string, comment: string) => void;
}> = ({ plan, onClose, onApprove, onReject }) => {
  const { can, currentRole } = usePermission();
  const [rejectModal, setRejectModal] = useState(false);
  const [comment, setComment] = useState('');

  if (!plan) return null;

  const canApprove = can('approve_investment_plan') &&
    (plan.status === 'PENDING_IC' || plan.status === 'PENDING_GSTT');

  const timelineItems = plan.approvalHistory.map((step) => ({
    color: step.action === 'APPROVE' ? 'green' : step.action === 'REJECT' ? 'red' : step.action === 'PENDING' ? 'gray' : 'blue',
    children: (
      <div>
        <div style={{ fontWeight: 600 }}>{step.role}</div>
        <div style={{ color: '#595959' }}>{step.approverName}</div>
        {step.action !== 'PENDING' && (
          <>
            <Tag color={step.action === 'APPROVE' ? 'success' : step.action === 'REJECT' ? 'error' : 'warning'} style={{ marginTop: 4 }}>
              {step.action === 'APPROVE' ? 'Phê duyệt' : step.action === 'REJECT' ? 'Từ chối' : 'Chờ xử lý'}
            </Tag>
            {step.comment && <div style={{ marginTop: 4, fontStyle: 'italic', color: '#595959', fontSize: 12 }}>"{step.comment}"</div>}
            {step.timestamp && <div style={{ fontSize: 11, color: '#8c8c8c', marginTop: 2 }}>{new Date(step.timestamp).toLocaleString('vi-VN')}</div>}
          </>
        )}
        {step.action === 'PENDING' && <Tag color="default">Chờ xử lý</Tag>}
      </div>
    ),
  }));

  return (
    <>
      <Drawer
        open={!!plan}
        onClose={onClose}
        title={
          <Space>
            <FileDoneOutlined />
            <span>Chi tiết kế hoạch</span>
            <Tag>{plan.code}</Tag>
          </Space>
        }
        width={640}
      >
        {/* Basic info */}
        <Row gutter={[16, 8]}>
          <Col span={12}><Text type="secondary">Quỹ:</Text> <Text strong>{plan.fundName}</Text></Col>
          <Col span={12}><Text type="secondary">Loại:</Text> <Text strong>{TX_LABELS[plan.txType]} {ASSET_LABELS[plan.assetClass]}</Text></Col>
          <Col span={12}><Text type="secondary">Tài sản:</Text> <Text strong>{plan.assetCode}</Text></Col>
          <Col span={12}><Text type="secondary">Số lượng:</Text> <Text strong>{plan.quantity.toLocaleString('vi-VN')}</Text></Col>
          <Col span={12}><Text type="secondary">Giá đề xuất:</Text> <Text strong>{plan.proposedPrice.toLocaleString('vi-VN')} ₫</Text></Col>
          <Col span={12}><Text type="secondary">Tổng giá trị:</Text> <Text strong>{fmtTy(plan.totalValue)}</Text></Col>
        </Row>

        <Divider style={{ margin: '12px 0' }} />
        <Text type="secondary">Lý do đầu tư:</Text>
        <div style={{ background: '#fafafa', border: '1px solid #f0f0f0', padding: 10, borderRadius: 6, margin: '8px 0 12px' }}>
          {plan.rationale}
        </div>

        {/* Compliance */}
        <div style={{ marginBottom: 12 }}>
          <Text strong>Kết quả tuân thủ: </Text>
          <ComplianceBadge passed={plan.compliancePassed} blocks={plan.complianceBlockCount} warns={plan.complianceWarnCount} />
        </div>

        {/* Attachments */}
        {plan.attachments.length > 0 && (
          <>
            <Text strong>Tài liệu đính kèm ({plan.attachments.length})</Text>
            {plan.attachments.map(att => (
              <div key={att.id} style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
                <PaperClipOutlined />
                <Text style={{ flex: 1 }}>{att.fileName}</Text>
                <Button size="small" type="link">Tải xuống</Button>
              </div>
            ))}
            <Divider style={{ margin: '12px 0' }} />
          </>
        )}

        {/* Approval timeline */}
        <Title level={5} style={{ marginBottom: 12 }}>Lịch sử phê duyệt</Title>
        <Timeline items={timelineItems} />

        {/* Approve/Reject buttons */}
        {canApprove && (
          <Space style={{ marginTop: 16 }}>
            <Popconfirm
              title="Xác nhận phê duyệt kế hoạch này?"
              onConfirm={() => onApprove(plan.id, 'Đã kiểm tra và phê duyệt.')}
              okText="Phê duyệt" cancelText="Hủy"
            >
              <Button type="primary" icon={<CheckOutlined />}>Phê duyệt</Button>
            </Popconfirm>
            <Button danger icon={<CloseOutlined />} onClick={() => setRejectModal(true)}>
              Từ chối
            </Button>
          </Space>
        )}

        {/* Transfer to OMS */}
        {plan.status === 'APPROVED' && (
          <PermissionGate action="transfer_to_oms">
            <Popconfirm
              title={`Chuyển kế hoạch ${plan.code} sang OMS?`}
              description="Hành động này sẽ tạo lệnh giao dịch trong hệ thống."
              onConfirm={() => message.success(`Đã tạo lệnh giao dịch từ ${plan.code}`)}
              okText="Xác nhận" cancelText="Hủy"
            >
              <Button type="primary" icon={<SwapOutlined />} style={{ marginTop: 16, background: '#722ed1', borderColor: '#722ed1' }}>
                Chuyển sang Giao dịch
              </Button>
            </Popconfirm>
          </PermissionGate>
        )}
      </Drawer>

      {/* Reject comment modal */}
      <Modal
        open={rejectModal}
        title="Từ chối kế hoạch đầu tư"
        onOk={() => {
          if (!comment.trim()) { message.error('Vui lòng nhập lý do từ chối'); return; }
          onReject(plan.id, comment);
          setRejectModal(false);
          setComment('');
        }}
        onCancel={() => setRejectModal(false)}
        okText="Xác nhận từ chối" okButtonProps={{ danger: true }}
        cancelText="Hủy"
      >
        <Form.Item label="Lý do từ chối" required>
          <Input.TextArea
            rows={4}
            placeholder="Nhập lý do từ chối..."
            value={comment}
            onChange={e => setComment(e.target.value)}
          />
        </Form.Item>
      </Modal>
    </>
  );
};

// ── Main Page ─────────────────────────────────────────────────────────────────
const InvestmentPlansPage: React.FC = () => {
  const [plans, setPlans] = useState(MOCK_INVESTMENT_PLANS);
  const [selectedFund, setSelectedFund] = useState<string | undefined>(undefined);
  const [selectedStatus, setSelectedStatus] = useState<PlanStatus | undefined>(undefined);
  const [selectedAsset, setSelectedAsset] = useState<AssetClassKey | undefined>(undefined);
  const [searchText, setSearchText] = useState('');
  const [detailPlan, setDetailPlan] = useState<MockInvestmentPlan | null>(null);
  const [formVisible, setFormVisible] = useState(false);
  const [editPlan, setEditPlan] = useState<MockInvestmentPlan | undefined>(undefined);

  const filtered = plans.filter(p => {
    if (selectedFund && p.fundId !== selectedFund) return false;
    if (selectedStatus && p.status !== selectedStatus) return false;
    if (selectedAsset && p.assetClass !== selectedAsset) return false;
    if (searchText && !p.code.toLowerCase().includes(searchText.toLowerCase()) &&
        !p.assetCode.toLowerCase().includes(searchText.toLowerCase())) return false;
    return true;
  });

  const handleApprove = (id: string, comment: string) => {
    setPlans(prev => prev.map(p => p.id !== id ? p : {
      ...p,
      status: (p.status === 'PENDING_IC' ? 'PENDING_GSTT' : 'APPROVED') as PlanStatus,
      approvalHistory: [...p.approvalHistory.slice(0, -1), {
        ...p.approvalHistory[p.approvalHistory.length - 1], action: 'APPROVE' as const, comment, timestamp: new Date().toISOString(),
      }],
    }));
    setDetailPlan(null);
    message.success('Đã phê duyệt kế hoạch');
  };

  const handleReject = (id: string, comment: string) => {
    setPlans(prev => prev.map(p => p.id !== id ? p : { ...p, status: 'REJECTED' as PlanStatus }));
    setDetailPlan(null);
    message.error('Đã từ chối kế hoạch');
  };

  const columns: TableColumnsType<MockInvestmentPlan> = [
    {
      title: 'Mã KH', dataIndex: 'code', fixed: 'left', width: 165,
      render: (v) => <Text style={{ fontSize: 12, fontFamily: 'monospace' }}>{v}</Text>,
    },
    { title: 'Quỹ', dataIndex: 'fundId', width: 60, render: (v) => <Tag color="blue">{v}</Tag> },
    {
      title: 'Tài sản', dataIndex: 'assetCode', width: 145,
      render: (v, r) => (
        <Space direction="vertical" size={0}>
          <Text strong style={{ fontSize: 12 }}>{v}</Text>
          <Text type="secondary" style={{ fontSize: 11 }}>{ASSET_LABELS[r.assetClass]}</Text>
        </Space>
      ),
    },
    {
      title: 'Loại GD', dataIndex: 'txType', width: 100,
      render: (v) => <Tag color={v === 'BUY' || v === 'REPO_BUY' ? 'green' : 'volcano'}>{TX_LABELS[v]}</Tag>,
    },
    {
      title: 'Số lượng', dataIndex: 'quantity', align: 'right', width: 100,
      render: (v) => v.toLocaleString('vi-VN'),
      sorter: (a, b) => a.quantity - b.quantity,
    },
    {
      title: 'Giá đề xuất', dataIndex: 'proposedPrice', align: 'right', width: 110,
      render: (v) => v.toLocaleString('vi-VN'),
    },
    {
      title: 'Tổng GT (tỷ)', dataIndex: 'totalValue', align: 'right', width: 110,
      render: (v) => <Text strong>{fmtTy(v)}</Text>,
      sorter: (a, b) => a.totalValue - b.totalValue,
    },
    {
      title: 'Trạng thái', dataIndex: 'status', width: 130,
      render: (v: PlanStatus) => <Badge status={STATUS_CONFIG[v].color as 'default' | 'processing' | 'success' | 'error' | 'warning'} text={STATUS_CONFIG[v].label} />,
      filters: Object.entries(STATUS_CONFIG).map(([k, v]) => ({ text: v.label, value: k })),
      onFilter: (value, record) => record.status === value,
    },
    {
      title: 'Tuân thủ', width: 120,
      render: (_, r) => <ComplianceBadge passed={r.compliancePassed} blocks={r.complianceBlockCount} warns={r.complianceWarnCount} />,
    },
    {
      title: 'Thao tác', fixed: 'right', width: 140,
      render: (_, record) => (
        <Space size={4}>
          <Tooltip title="Xem chi tiết">
            <Button size="small" icon={<EyeOutlined />} onClick={() => setDetailPlan(record)} />
          </Tooltip>
          {record.status === 'DRAFT' && (
            <PermissionGate action="submit_investment_plan">
              <Tooltip title="Sửa">
                <Button size="small" icon={<EditOutlined />} onClick={() => { setEditPlan(record); setFormVisible(true); }} />
              </Tooltip>
              <Tooltip title="Nộp phê duyệt">
                <Button size="small" type="primary" icon={<SendOutlined />}
                  onClick={() => {
                    setPlans(prev => prev.map(p => p.id === record.id ? { ...p, status: 'PENDING_IC' as PlanStatus } : p));
                    message.success('Đã nộp kế hoạch để phê duyệt');
                  }}
                />
              </Tooltip>
            </PermissionGate>
          )}
        </Space>
      ),
    },
  ];

  const stats = {
    draft: plans.filter(p => p.status === 'DRAFT').length,
    pending: plans.filter(p => p.status === 'PENDING_IC' || p.status === 'PENDING_GSTT').length,
    approved: plans.filter(p => p.status === 'APPROVED').length,
    rejected: plans.filter(p => p.status === 'REJECTED').length,
  };

  return (
    <div style={{ padding: '0 0 24px' }}>
      {/* Stats */}
      <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
        {[
          { label: 'Nháp', value: stats.draft, color: '#8c8c8c' },
          { label: 'Chờ duyệt', value: stats.pending, color: '#193665' },
          { label: 'Đã duyệt', value: stats.approved, color: '#52c41a' },
          { label: 'Từ chối', value: stats.rejected, color: '#ff4d4f' },
        ].map(s => (
          <Col xs={12} sm={6} key={s.label}>
            <Card size="small">
              <Statistic title={s.label} value={s.value} valueStyle={{ color: s.color, fontSize: 20 }} />
            </Card>
          </Col>
        ))}
      </Row>

      {/* Filters */}
      <Card size="small" style={{ marginBottom: 12 }}>
        <Row gutter={[8, 8]} align="middle">
          <Col><Input prefix={<SearchOutlined />} placeholder="Mã KH, mã tài sản..." value={searchText} onChange={e => setSearchText(e.target.value)} style={{ width: 200 }} allowClear /></Col>
          <Col><Select placeholder="Quỹ" allowClear style={{ width: 140 }} value={selectedFund} onChange={setSelectedFund} options={MOCK_FUNDS.map(f => ({ value: f.id, label: f.id }))} /></Col>
          <Col><Select placeholder="Trạng thái" allowClear style={{ width: 160 }} value={selectedStatus} onChange={setSelectedStatus} options={Object.entries(STATUS_CONFIG).map(([k, v]) => ({ value: k, label: v.label }))} /></Col>
          <Col><Select placeholder="Loại tài sản" allowClear style={{ width: 130 }} value={selectedAsset} onChange={setSelectedAsset} options={[{ value: 'BOND', label: 'Trái phiếu' }, { value: 'CCTG', label: 'CCTG' }, { value: 'STOCK', label: 'Cổ phiếu' }]} /></Col>
          <Col flex="auto" style={{ textAlign: 'right' }}>
            <PermissionGate action="create_investment_plan">
              <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditPlan(undefined); setFormVisible(true); }}>
                Tạo kế hoạch
              </Button>
            </PermissionGate>
          </Col>
        </Row>
      </Card>

      {/* Table */}
      <Table
        columns={columns}
        dataSource={filtered}
        rowKey="id"
        size="small"
        scroll={{ x: 1200, y: 500 }}
        pagination={{ pageSize: 15, showTotal: (t) => `${t} kế hoạch` }}
        rowClassName={(r) => r.status === 'REJECTED' ? 'ant-table-row-danger' : ''}
      />

      {/* Detail drawer */}
      <PlanDetailDrawer plan={detailPlan} onClose={() => setDetailPlan(null)} onApprove={handleApprove} onReject={handleReject} />

      {/* Create/edit form modal */}
      <InvestmentPlanForm
        open={formVisible}
        initialValues={editPlan}
        onClose={() => setFormVisible(false)}
        onSubmit={(values) => {
          message.success('Đã lưu kế hoạch đầu tư');
          setFormVisible(false);
        }}
      />
    </div>
  );
};

export default InvestmentPlansPage;
