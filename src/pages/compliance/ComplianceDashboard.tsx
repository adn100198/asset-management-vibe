import React, { useState } from 'react';
import {
  Row, Col, Card, Statistic, Tabs, Table, Tag, Button, Space, Typography,
  Drawer, Badge, Progress, Divider, Timeline, Alert, Modal, Input, Select,
  Descriptions, Switch, Tooltip, message,
} from 'antd';
import type { TableColumnsType } from 'antd';
import {
  BellOutlined, CheckCircleOutlined, CloseCircleOutlined, WarningOutlined,
  EyeOutlined, EditOutlined, ReloadOutlined, DownloadOutlined, SafetyCertificateOutlined,
  InfoCircleOutlined, CalendarOutlined, FileTextOutlined, SearchOutlined,
} from '@ant-design/icons';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip,
  ResponsiveContainer, ReferenceLine,
} from 'recharts';
import {
  MOCK_COMPLIANCE_ALERTS, MOCK_COMPLIANCE_RULES, MOCK_LEGAL_DOCS,
  EARLY_WARNING_RULES, MockComplianceAlert, AlertSeverity, AlertStatus, RuleGroup,
} from './mock/compliance.mock';

const { Text, Title, Paragraph } = Typography;
const { TextArea } = Input;

const SEVERITY_CONFIG: Record<AlertSeverity, { color: string; icon: React.ReactNode; label: string }> = {
  BLOCK: { color: 'error', icon: <CloseCircleOutlined />, label: 'BLOCK' },
  WARNING: { color: 'warning', icon: <WarningOutlined />, label: 'CẢNH BÁO' },
  INFO: { color: 'default', icon: <InfoCircleOutlined />, label: 'Thông tin' },
};

const STATUS_CONFIG: Record<AlertStatus, { color: string; label: string }> = {
  OPEN: { color: 'error', label: 'Mở' },
  ACKNOWLEDGED: { color: 'warning', label: 'Đã biết' },
  RESOLVED: { color: 'success', label: 'Đã xử lý' },
};

const GROUP_LABEL: Record<RuleGroup, string> = {
  TT98_136: 'TT98/TT136',
  INTERNAL: 'Nội bộ',
  GHRR: 'GHRR',
  SYSTEM: 'Hệ thống',
};

// ── Alert Detail Drawer ───────────────────────────────────────────────────────
const AlertDetailDrawer: React.FC<{
  alert: MockComplianceAlert | null;
  onClose: () => void;
  onAcknowledge: (id: string, comment: string) => void;
}> = ({ alert, onClose, onAcknowledge }) => {
  const [comment, setComment] = useState('');
  if (!alert) return null;
  const sev = SEVERITY_CONFIG[alert.severity];
  const pct = (alert.currentValue / alert.limitValue) * 100;

  return (
    <Drawer open={!!alert} onClose={onClose} title={
      <Space>
        <SafetyCertificateOutlined />
        <span>Chi tiết vi phạm</span>
        <Tag color={sev.color}>{sev.label}</Tag>
      </Space>
    } width={680}>
      <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
        <Col span={12}><Card size="small"><Statistic title="Giá trị hiện tại" value={`${alert.currentValue}${alert.unit}`} valueStyle={{ color: '#ff4d4f', fontWeight: 700 }} /></Card></Col>
        <Col span={12}><Card size="small"><Statistic title="Hạn mức" value={`${alert.limitValue}${alert.unit}`} /></Card></Col>
      </Row>

      <div style={{ marginBottom: 16 }}>
        <Text strong>Mức độ vi phạm:</Text>
        <Progress
          percent={+Math.min(pct, 120).toFixed(1)}
          strokeColor={pct >= 110 ? '#ff4d4f' : pct >= 100 ? '#fa8c16' : '#52c41a'}
          format={() => `${pct.toFixed(1)}%`}
          style={{ marginTop: 6 }}
        />
      </div>

      <Descriptions column={2} bordered size="small" style={{ marginBottom: 16 }}>
        <Descriptions.Item label="Mã quy tắc" span={2}><Text strong style={{ fontFamily: 'monospace' }}>{alert.ruleCode}</Text></Descriptions.Item>
        <Descriptions.Item label="Tên quy tắc" span={2}>{alert.ruleName}</Descriptions.Item>
        <Descriptions.Item label="Nhóm"><Tag>{GROUP_LABEL[alert.ruleGroup]}</Tag></Descriptions.Item>
        <Descriptions.Item label="Quỹ"><Tag color="geekblue">{alert.fundId}</Tag></Descriptions.Item>
        <Descriptions.Item label="Tham chiếu pháp lý" span={2}><Text style={{ fontFamily: 'monospace', fontSize: 12 }}>{alert.legalRef}</Text></Descriptions.Item>
        <Descriptions.Item label="Kích hoạt lúc" span={2}>{new Date(alert.triggeredAt).toLocaleString('vi-VN')}</Descriptions.Item>
        {alert.acknowledgedBy && (
          <>
            <Descriptions.Item label="Xác nhận bởi">{alert.acknowledgedBy}</Descriptions.Item>
            <Descriptions.Item label="Xác nhận lúc">{new Date(alert.acknowledgedAt!).toLocaleString('vi-VN')}</Descriptions.Item>
          </>
        )}
      </Descriptions>

      <Paragraph style={{ background: '#fff7e6', padding: 10, borderRadius: 6, borderLeft: '3px solid #fa8c16' }}>
        <Text strong>Mô tả: </Text>{alert.description}
      </Paragraph>

      {/* 30-day trend chart */}
      <Card title={`Xu hướng 30 ngày — ${alert.ruleCode}`} size="small" style={{ margin: '12px 0' }}>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={alert.history}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tick={{ fontSize: 10 }} interval={4} />
            <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10 }} />
            <ReTooltip formatter={(v: number) => [`${v.toFixed(2)}${alert.unit}`, 'Giá trị']} />
            <ReferenceLine y={alert.limitValue} stroke="#ff4d4f" strokeDasharray="4 4" label={{ value: 'Hạn mức', fill: '#ff4d4f', fontSize: 10 }} />
            <Area type="monotone" dataKey="value" stroke="#193665" fill="#e6f4ff" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      {/* Acknowledge */}
      {alert.status === 'OPEN' && (
        <>
          <Divider style={{ margin: '12px 0' }} />
          <div>
            <Text strong>Xác nhận đã biết (và ghi chú biện pháp xử lý):</Text>
            <TextArea rows={2} value={comment} onChange={e => setComment(e.target.value)} placeholder="Mô tả biện pháp xử lý..." style={{ margin: '8px 0' }} />
            <Button type="primary" onClick={() => { onAcknowledge(alert.id, comment); setComment(''); }}>Xác nhận đã biết</Button>
          </div>
        </>
      )}
    </Drawer>
  );
};

// ── Alerts Tab ────────────────────────────────────────────────────────────────
const AlertsTab: React.FC = () => {
  const [alerts, setAlerts] = useState<MockComplianceAlert[]>(MOCK_COMPLIANCE_ALERTS);
  const [selectedAlert, setSelectedAlert] = useState<MockComplianceAlert | null>(null);
  const [filterGroup, setFilterGroup] = useState<RuleGroup | 'ALL'>('ALL');
  const [filterSeverity, setFilterSeverity] = useState<AlertSeverity | 'ALL'>('ALL');
  const [filterStatus, setFilterStatus] = useState<AlertStatus | 'ALL'>('OPEN');

  const handleAcknowledge = (id: string, comment: string) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, status: 'ACKNOWLEDGED', acknowledgedBy: 'Bạn', acknowledgedAt: new Date().toISOString() } : a));
    setSelectedAlert(null);
    message.success(`Đã xác nhận vi phạm ${id}`);
    void comment;
  };

  const displayed = alerts.filter(a =>
    (filterGroup === 'ALL' || a.ruleGroup === filterGroup) &&
    (filterSeverity === 'ALL' || a.severity === filterSeverity) &&
    (filterStatus === 'ALL' || a.status === filterStatus)
  );

  const columns: TableColumnsType<MockComplianceAlert> = [
    {
      title: 'MQ / Tên quy tắc', width: 280,
      render: (_, r) => (
        <Space direction="vertical" size={0}>
          <Text strong style={{ fontFamily: 'monospace', fontSize: 12 }}>{r.ruleCode}</Text>
          <Text style={{ fontSize: 12 }}>{r.ruleName}</Text>
        </Space>
      ),
    },
    { title: 'Nhóm', dataIndex: 'ruleGroup', width: 100, render: (v: RuleGroup) => <Tag>{GROUP_LABEL[v]}</Tag> },
    { title: 'Quỹ', dataIndex: 'fundId', width: 70, render: v => <Tag color="geekblue">{v}</Tag> },
    {
      title: 'Mức độ', dataIndex: 'severity', width: 100,
      render: (v: AlertSeverity) => <Tag color={SEVERITY_CONFIG[v].color} icon={SEVERITY_CONFIG[v].icon}>{SEVERITY_CONFIG[v].label}</Tag>,
    },
    {
      title: 'Giá trị / Hạn mức', width: 150, align: 'right',
      render: (_, r) => (
        <Space>
          <Text strong style={{ color: '#ff4d4f' }}>{r.currentValue}{r.unit}</Text>
          <Text type="secondary">/</Text>
          <Text>{r.limitValue}{r.unit}</Text>
        </Space>
      ),
    },
    {
      title: 'Vi phạm', width: 110, align: 'center',
      render: (_, r) => {
        const pct = (r.currentValue / r.limitValue) * 100;
        return <Progress percent={+Math.min(pct, 100).toFixed(0)} size="small" strokeColor={pct >= 100 ? '#ff4d4f' : '#fa8c16'} format={() => `${pct.toFixed(0)}%`} />;
      },
    },
    {
      title: 'Trạng thái', dataIndex: 'status', width: 110,
      render: (v: AlertStatus) => <Tag color={STATUS_CONFIG[v].color}>{STATUS_CONFIG[v].label}</Tag>,
    },
    { title: 'Kích hoạt lúc', dataIndex: 'triggeredAt', width: 130, render: v => <Text style={{ fontSize: 11 }}>{new Date(v).toLocaleDateString('vi-VN')}</Text> },
    {
      title: 'Thao tác', fixed: 'right', width: 100, align: 'center',
      render: (_, r) => (
        <Space>
          <Button size="small" icon={<EyeOutlined />} onClick={() => setSelectedAlert(r)}>Chi tiết</Button>
        </Space>
      ),
    },
  ];

  return (
    <>
      <Row gutter={8} style={{ marginBottom: 12 }}>
        <Col>
          <Select value={filterGroup} onChange={v => setFilterGroup(v as RuleGroup | 'ALL')} style={{ width: 140 }}
            options={[{ value: 'ALL', label: 'Tất cả nhóm' }, ...Object.entries(GROUP_LABEL).map(([v, label]) => ({ value: v, label }))]} />
        </Col>
        <Col>
          <Select value={filterSeverity} onChange={v => setFilterSeverity(v as AlertSeverity | 'ALL')} style={{ width: 140 }}
            options={[{ value: 'ALL', label: 'Tất cả mức độ' }, { value: 'BLOCK', label: 'BLOCK' }, { value: 'WARNING', label: 'Cảnh báo' }]} />
        </Col>
        <Col>
          <Select value={filterStatus} onChange={v => setFilterStatus(v as AlertStatus | 'ALL')} style={{ width: 140 }}
            options={[{ value: 'ALL', label: 'Tất cả TT' }, { value: 'OPEN', label: 'Mở' }, { value: 'ACKNOWLEDGED', label: 'Đã biết' }, { value: 'RESOLVED', label: 'Đã xử lý' }]} />
        </Col>
        <Col flex="auto" />
        <Col><Button icon={<ReloadOutlined />}>Làm mới</Button></Col>
        <Col><Button icon={<DownloadOutlined />}>Xuất báo cáo</Button></Col>
      </Row>

      <Table
        columns={columns}
        dataSource={displayed}
        rowKey="id"
        size="small"
        scroll={{ x: 1200 }}
        pagination={{ pageSize: 15 }}
        rowClassName={r => r.severity === 'BLOCK' ? 'ant-table-row-error' : r.severity === 'WARNING' ? 'ant-table-row-warning' : ''}
      />

      <AlertDetailDrawer alert={selectedAlert} onClose={() => setSelectedAlert(null)} onAcknowledge={handleAcknowledge} />
    </>
  );
};

// ── Early Warning Tab ─────────────────────────────────────────────────────────
const EarlyWarningTab: React.FC = () => (
  <Row gutter={16}>
    {EARLY_WARNING_RULES.map(rule => {
      const isOver = rule.limitType === 'MAX' ? rule.currentValue > rule.limitValue : rule.currentValue < rule.limitValue;
      const pct = rule.limitType === 'MAX' ? (rule.currentValue / rule.limitValue) * 100 : (rule.limitValue / rule.currentValue) * 100;
      const color = isOver ? '#ff4d4f' : pct >= 90 ? '#fa8c16' : '#52c41a';
      return (
        <Col span={12} key={rule.code} style={{ marginBottom: 16 }}>
          <Card size="small" style={{ borderLeft: `4px solid ${color}` }}>
            <Row justify="space-between" align="middle">
              <Col>
                <Space>
                  <Text strong style={{ fontFamily: 'monospace', fontSize: 12 }}>{rule.code}</Text>
                  <Tag color={isOver ? 'error' : pct >= 90 ? 'warning' : 'success'} style={{ fontSize: 10 }}>
                    {isOver ? 'VI PHẠM' : pct >= 90 ? 'TIẾP CẬN' : 'AN TOÀN'}
                  </Tag>
                </Space>
              </Col>
              <Col><Text type="secondary" style={{ fontSize: 11 }}>{GROUP_LABEL[rule.group]}</Text></Col>
            </Row>
            <Text style={{ fontSize: 12, display: 'block', margin: '4px 0' }}>{rule.name}</Text>
            <Row align="middle" gutter={8}>
              <Col flex="auto">
                <Progress
                  percent={+Math.min(pct, 100).toFixed(0)}
                  strokeColor={color}
                  trailColor="#f0f0f0"
                  showInfo={false}
                />
              </Col>
              <Col style={{ minWidth: 90 }}>
                <Space>
                  <Text style={{ color, fontWeight: 600 }}>{rule.currentValue}{rule.unit}</Text>
                  <Text type="secondary">/ {rule.limitValue}{rule.unit}</Text>
                </Space>
              </Col>
            </Row>
          </Card>
        </Col>
      );
    })}
  </Row>
);

// ── Rules Table Tab ───────────────────────────────────────────────────────────
const RulesTab: React.FC = () => {
  const [rules, setRules] = useState(MOCK_COMPLIANCE_RULES);

  const ruleColumns: TableColumnsType<(typeof MOCK_COMPLIANCE_RULES)[0]> = [
    { title: 'Mã quy tắc', dataIndex: 'code', width: 140, render: v => <Text strong style={{ fontFamily: 'monospace', fontSize: 12 }}>{v}</Text> },
    { title: 'Tên quy tắc', dataIndex: 'name', width: 220 },
    { title: 'Nhóm', dataIndex: 'group', width: 110, render: (v: RuleGroup) => <Tag>{GROUP_LABEL[v]}</Tag> },
    {
      title: 'Loại / Hạn mức', width: 130, align: 'right',
      render: (_, r) => (
        <Space>
          <Tag color={r.limitType === 'MAX' ? 'blue' : 'green'}>{r.limitType === 'MAX' ? 'Tối đa' : 'Tối thiểu'}</Tag>
          <Text strong>{r.limitValue}{r.unit}</Text>
        </Space>
      ),
    },
    { title: 'Tham chiếu pháp lý', dataIndex: 'legalRef', width: 180, ellipsis: true, render: v => <Text style={{ fontFamily: 'monospace', fontSize: 11 }}>{v}</Text> },
    {
      title: 'Tự động kiểm tra', dataIndex: 'autoCheck', width: 120, align: 'center',
      render: (v, r) => <Switch checked={v} size="small" onChange={checked => setRules(prev => prev.map(rule => rule.code === r.code ? { ...rule, autoCheck: checked } : rule))} />,
    },
    {
      title: 'Bật/Tắt', dataIndex: 'enabled', width: 90, align: 'center',
      render: (v, r) => <Switch checked={v} size="small" onChange={checked => setRules(prev => prev.map(rule => rule.code === r.code ? { ...rule, enabled: checked } : rule))} />,
    },
    { title: 'Kích hoạt gần nhất', dataIndex: 'lastTriggered', width: 150, render: v => v ? <Tag color="red">{v}</Tag> : <Tag color="green">Chưa</Tag> },
    {
      title: 'Thao tác', fixed: 'right', width: 80, align: 'center',
      render: () => <Button size="small" icon={<EditOutlined />}>Sửa</Button>,
    },
  ];

  return (
    <Table
      columns={ruleColumns}
      dataSource={rules}
      rowKey="code"
      size="small"
      scroll={{ x: 1200 }}
      pagination={{ pageSize: 15 }}
      rowClassName={r => !r.enabled ? 'ant-table-row-disabled' : ''}
    />
  );
};

// ── Legal Docs Tab ────────────────────────────────────────────────────────────
const LegalDocsTab: React.FC = () => {
  const CATEGORY_LABEL: Record<string, string> = {
    CIRCULAR: 'Thông tư', DECREE: 'Nghị định', DECISION: 'Quyết định',
    INTERNAL_POLICY: 'Chính sách nội bộ', FUND_CHARTER: 'Điều lệ quỹ',
  };

  const docColumns: TableColumnsType<(typeof MOCK_LEGAL_DOCS)[0]> = [
    { title: 'Số văn bản', dataIndex: 'docNo', width: 180, render: v => <Text strong style={{ fontFamily: 'monospace', fontSize: 12 }}>{v}</Text> },
    { title: 'Tên văn bản', dataIndex: 'title', ellipsis: true, width: 280 },
    { title: 'Cơ quan ban hành', dataIndex: 'issuer', width: 160 },
    { title: 'Loại', dataIndex: 'category', width: 130, render: v => <Tag color="geekblue">{CATEGORY_LABEL[v] ?? v}</Tag> },
    { title: 'Hiệu lực từ', dataIndex: 'effectiveDate', width: 110, render: v => new Date(v).toLocaleDateString('vi-VN') },
    { title: 'Trạng thái', dataIndex: 'status', width: 120, render: v => <Tag color={v === 'ACTIVE' ? 'success' : v === 'SUPERSEDED' ? 'default' : 'warning'}>{v === 'ACTIVE' ? 'Hiệu lực' : v === 'SUPERSEDED' ? 'Đã thay thế' : 'Chờ rà soát'}</Tag> },
    {
      title: 'Quy tắc liên quan', dataIndex: 'relatedRules', width: 200,
      render: (rules: string[]) => rules.length > 0 ? rules.map(r => <Tag key={r} style={{ fontSize: 10, marginBottom: 2 }}>{r}</Tag>) : <Text type="secondary">—</Text>,
    },
    {
      title: 'Thao tác', fixed: 'right', width: 100, align: 'center',
      render: () => <Button size="small" icon={<FileTextOutlined />} onClick={() => message.info('Mở văn bản (mock)')}>Xem</Button>,
    },
  ];

  return (
    <>
      <Row gutter={8} style={{ marginBottom: 12 }}>
        <Col><Input.Search placeholder="Tìm văn bản..." style={{ width: 250 }} prefix={<SearchOutlined />} /></Col>
        <Col><Select placeholder="Loại văn bản" allowClear style={{ width: 160 }} options={Object.entries(CATEGORY_LABEL).map(([v, l]) => ({ value: v, label: l }))} /></Col>
        <Col><Select placeholder="Trạng thái" allowClear style={{ width: 140 }} options={[{ value: 'ACTIVE', label: 'Hiệu lực' }, { value: 'SUPERSEDED', label: 'Đã thay thế' }]} /></Col>
        <Col flex="auto" />
        <Col><Button icon={<DownloadOutlined />}>Xuất danh sách</Button></Col>
      </Row>
      <Table columns={docColumns} dataSource={MOCK_LEGAL_DOCS} rowKey="id" size="small" scroll={{ x: 1300 }} pagination={{ pageSize: 15 }} />
    </>
  );
};

// ── Main Compliance Dashboard ─────────────────────────────────────────────────
const ComplianceDashboard: React.FC = () => {
  const blockCount = MOCK_COMPLIANCE_ALERTS.filter(a => a.severity === 'BLOCK' && a.status !== 'RESOLVED').length;
  const warnCount = MOCK_COMPLIANCE_ALERTS.filter(a => a.severity === 'WARNING' && a.status !== 'RESOLVED').length;
  const openCount = MOCK_COMPLIANCE_ALERTS.filter(a => a.status === 'OPEN').length;
  const allClearFunds = ['PIF', 'POF', 'GTF', 'BAF'].filter(f => !MOCK_COMPLIANCE_ALERTS.find(a => a.fundId === f && a.status !== 'RESOLVED')).length;

  return (
    <div>
      <Row align="middle" style={{ marginBottom: 16 }}>
        <Col><Title level={4} style={{ margin: 0 }}>Tuân thủ & Kiểm soát Rủi ro</Title></Col>
      </Row>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card size="small" style={{ borderLeft: '4px solid #ff4d4f' }}>
            <Statistic title="Vi phạm BLOCK" value={blockCount}
              valueStyle={{ color: blockCount > 0 ? '#ff4d4f' : '#52c41a', fontWeight: 700 }}
              prefix={blockCount > 0 ? <CloseCircleOutlined /> : <CheckCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small" style={{ borderLeft: '4px solid #fa8c16' }}>
            <Statistic title="Cảnh báo mở" value={warnCount}
              valueStyle={{ color: warnCount > 0 ? '#fa8c16' : '#52c41a' }}
              prefix={<WarningOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small" style={{ borderLeft: '4px solid #193665' }}>
            <Statistic title="Chờ xử lý" value={openCount}
              valueStyle={{ color: openCount > 0 ? '#193665' : '#52c41a' }}
              prefix={<BellOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small" style={{ borderLeft: '4px solid #52c41a' }}>
            <Statistic title="Quỹ an toàn" value={`${allClearFunds}/4`}
              valueStyle={{ color: allClearFunds === 4 ? '#52c41a' : '#fa8c16' }}
              prefix={<SafetyCertificateOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {blockCount > 0 && (
        <Alert
          type="error" showIcon icon={<CloseCircleOutlined />} style={{ marginBottom: 12 }}
          message={`${blockCount} vi phạm BLOCK đang mở — yêu cầu xử lý ngay`}
          description="Các vi phạm BLOCK có thể ảnh hưởng đến khả năng thực hiện lệnh mới. Vui lòng kiểm tra và xử lý."
          action={<Button size="small" type="primary" danger>Xem chi tiết</Button>}
        />
      )}

      <Tabs
        defaultActiveKey="alerts"
        items={[
          { key: 'alerts', label: <Space><BellOutlined /><span>Cảnh báo vi phạm {openCount > 0 && <Badge count={openCount} />}</span></Space>, children: <AlertsTab /> },
          { key: 'early-warning', label: <Space><WarningOutlined />Cảnh báo sớm</Space>, children: <EarlyWarningTab /> },
          { key: 'rules', label: <Space><SafetyCertificateOutlined />Bộ quy tắc</Space>, children: <RulesTab /> },
          { key: 'legal', label: <Space><FileTextOutlined />Văn bản pháp lý</Space>, children: <LegalDocsTab /> },
        ]}
      />
    </div>
  );
};

export default ComplianceDashboard;
