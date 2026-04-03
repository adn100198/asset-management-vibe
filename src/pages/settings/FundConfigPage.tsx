import React, { useState } from 'react';
import {
  Card, Row, Col, Table, Button, Typography, Space, Tag, Input,
  Select, InputNumber, Switch, Tabs, Form, Descriptions, Divider,
  Statistic, message, Badge,
} from 'antd';
import type { TableColumnsType } from 'antd';
import { EditOutlined, SaveOutlined, CloseOutlined, PlusOutlined, SettingOutlined } from '@ant-design/icons';
import PermissionGate from '../../components/auth/PermissionGate';

const { Text, Title } = Typography;

interface FundConfig {
  id: string;
  name: string;
  type: 'BOND' | 'BALANCED' | 'EQUITY' | 'MONEY_MARKET';
  inception: string;
  aum: number;
  benchmark: string;
  mgmtFeeRate: number;
  custodyFeeRate: number;
  auditFeeFixed: number;
  maxSingleIssuerPct: number;
  maxEquityPct: number;
  maxBondPct: number;
  minCashPct: number;
  custodian: string;
  fundAdmin: string;
  active: boolean;
}

const FUND_TYPE_CONFIG = {
  BOND: { color: 'blue', label: 'Trái phiếu' },
  BALANCED: { color: 'purple', label: 'Cân bằng' },
  EQUITY: { color: 'green', label: 'Cổ phiếu' },
  MONEY_MARKET: { color: 'cyan', label: 'Thị trường tiền tệ' },
};

const INITIAL_FUNDS: FundConfig[] = [
  { id: 'PIF', name: 'PVI Income Fund', type: 'BOND', inception: '2020-01-15', aum: 5_400_000_000_000, benchmark: 'VN-Index Trái phiếu 1–3 năm', mgmtFeeRate: 0.0075, custodyFeeRate: 0.0010, auditFeeFixed: 350_000_000, maxSingleIssuerPct: 25, maxEquityPct: 0, maxBondPct: 100, minCashPct: 5, custodian: 'Ngân hàng TMCP Ngoại thương Việt Nam (VCB)', fundAdmin: 'PVI Asset Management', active: true },
  { id: 'POF', name: 'PVI Opportunities Fund', type: 'BALANCED', inception: '2021-06-01', aum: 2_100_000_000_000, benchmark: 'Blend: 60% VN-Index + 40% HNX-Index Bond', mgmtFeeRate: 0.012, custodyFeeRate: 0.0012, auditFeeFixed: 280_000_000, maxSingleIssuerPct: 20, maxEquityPct: 60, maxBondPct: 80, minCashPct: 5, custodian: 'Ngân hàng TMCP Đầu tư và Phát triển VN (BIDV)', fundAdmin: 'PVI Asset Management', active: true },
  { id: 'GTF', name: 'PVI Growth Fund', type: 'EQUITY', inception: '2022-03-10', aum: 870_000_000_000, benchmark: 'VN-Index', mgmtFeeRate: 0.015, custodyFeeRate: 0.0015, auditFeeFixed: 200_000_000, maxSingleIssuerPct: 15, maxEquityPct: 100, maxBondPct: 30, minCashPct: 3, custodian: 'Ngân hàng TMCP Quân đội (MB)', fundAdmin: 'PVI Asset Management', active: true },
  { id: 'BAF', name: 'PVI Balanced Advantage Fund', type: 'BALANCED', inception: '2023-07-20', aum: 450_000_000_000, benchmark: 'Blend: 50% VN30 + 50% TP Chính phủ 5 năm', mgmtFeeRate: 0.010, custodyFeeRate: 0.0010, auditFeeFixed: 150_000_000, maxSingleIssuerPct: 20, maxEquityPct: 50, maxBondPct: 70, minCashPct: 5, custodian: 'Ngân hàng TMCP Ngoại thương Việt Nam (VCB)', fundAdmin: 'PVI Asset Management', active: true },
];

const FundConfigPage: React.FC = () => {
  const [funds, setFunds] = useState<FundConfig[]>(INITIAL_FUNDS);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<FundConfig>>({});
  const [selectedFund, setSelectedFund] = useState<FundConfig>(INITIAL_FUNDS[0]);

  const startEdit = (fund: FundConfig) => {
    setEditingId(fund.id);
    setEditForm({ ...fund });
    setSelectedFund(fund);
  };

  const saveEdit = () => {
    setFunds(prev => prev.map(f => f.id === editingId ? { ...f, ...editForm } : f));
    const updated = funds.find(f => f.id === editingId);
    if (updated) setSelectedFund({ ...updated, ...editForm });
    setEditingId(null);
    message.success('Đã lưu cấu hình quỹ (mock)');
  };

  const cancelEdit = () => { setEditingId(null); setEditForm({}); };

  const fmtTy = (v: number) => `${(v / 1e9).toFixed(0)} tỷ ₫`;
  const fmtPct = (v: number) => `${(v * 100).toFixed(3)}%`;
  const fmtPctNum = (v: number) => `${v.toFixed(0)}%`;

  const fundColumns: TableColumnsType<FundConfig> = [
    { title: 'Quỹ', dataIndex: 'id', width: 70, render: v => <Tag color="blue" style={{ fontWeight: 600 }}>{v}</Tag> },
    { title: 'Tên quỹ', dataIndex: 'name', ellipsis: true },
    { title: 'Loại', dataIndex: 'type', width: 120, render: (v: keyof typeof FUND_TYPE_CONFIG) => <Tag color={FUND_TYPE_CONFIG[v].color}>{FUND_TYPE_CONFIG[v].label}</Tag> },
    { title: 'AUM', dataIndex: 'aum', align: 'right', width: 130, render: v => fmtTy(v) },
    { title: 'Phí QL (%/năm)', dataIndex: 'mgmtFeeRate', align: 'right', width: 130, render: v => fmtPct(v) },
    { title: 'Hoạt động', dataIndex: 'active', width: 90, render: v => <Badge status={v ? 'success' : 'default'} text={v ? 'Active' : 'Inactive'} /> },
    {
      title: 'Thao tác', width: 110, fixed: 'right', align: 'center',
      render: (_, r) => (
        editingId === r.id ? (
          <Space>
            <Button size="small" type="primary" icon={<SaveOutlined />} onClick={saveEdit}>Lưu</Button>
            <Button size="small" icon={<CloseOutlined />} onClick={cancelEdit} />
          </Space>
        ) : (
          <PermissionGate action="manage_fund_config" fallback={<Button size="small" disabled icon={<EditOutlined />}>Sửa</Button>}>
            <Button size="small" icon={<EditOutlined />} onClick={() => startEdit(r)}>Sửa</Button>
          </PermissionGate>
        )
      ),
    },
  ];

  const DetailView: React.FC<{ fund: FundConfig }> = ({ fund }) => {
    const isEditing = editingId === fund.id;
    const data = isEditing ? { ...fund, ...editForm } : fund;
    return (
      <Card title={<><SettingOutlined style={{ marginRight: 6 }} />{data.name} — Chi tiết cấu hình</>}
        extra={
          <Space>
            {!isEditing && (
              <PermissionGate action="manage_fund_config">
                <Button icon={<EditOutlined />} onClick={() => startEdit(fund)}>Chỉnh sửa</Button>
              </PermissionGate>
            )}
            {isEditing && <><Button type="primary" icon={<SaveOutlined />} onClick={saveEdit}>Lưu</Button><Button icon={<CloseOutlined />} onClick={cancelEdit}>Hủy</Button></>}
          </Space>
        }
      >
        <Row gutter={24}>
          <Col span={12}>
            <Title level={5}>Thông tin cơ bản</Title>
            <Descriptions column={1} size="small" bordered>
              <Descriptions.Item label="Mã quỹ">{data.id}</Descriptions.Item>
              <Descriptions.Item label="Tên quỹ">
                {isEditing ? <Input value={editForm.name} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))} /> : data.name}
              </Descriptions.Item>
              <Descriptions.Item label="Loại quỹ">
                {isEditing ? (
                  <Select value={editForm.type} onChange={v => setEditForm(f => ({ ...f, type: v }))} style={{ width: '100%' }}
                    options={Object.entries(FUND_TYPE_CONFIG).map(([v, c]) => ({ value: v, label: c.label }))} />
                ) : <Tag color={FUND_TYPE_CONFIG[data.type].color}>{FUND_TYPE_CONFIG[data.type].label}</Tag>}
              </Descriptions.Item>
              <Descriptions.Item label="Ngày thành lập">{data.inception}</Descriptions.Item>
              <Descriptions.Item label="AUM hiện tại">{fmtTy(data.aum)}</Descriptions.Item>
              <Descriptions.Item label="Benchmark">
                {isEditing ? <Input value={editForm.benchmark} onChange={e => setEditForm(f => ({ ...f, benchmark: e.target.value }))} /> : data.benchmark}
              </Descriptions.Item>
              <Descriptions.Item label="Ngân hàng lưu ký">{data.custodian}</Descriptions.Item>
              <Descriptions.Item label="Công ty QL">{data.fundAdmin}</Descriptions.Item>
              <Descriptions.Item label="Trạng thái">
                {isEditing ? (
                  <Switch checked={editForm.active} onChange={v => setEditForm(f => ({ ...f, active: v }))} checkedChildren="Active" unCheckedChildren="Inactive" />
                ) : <Badge status={data.active ? 'success' : 'default'} text={data.active ? 'Đang hoạt động' : 'Ngừng hoạt động'} />}
              </Descriptions.Item>
            </Descriptions>
          </Col>

          <Col span={12}>
            <Title level={5}>Cấu trúc phí (%/năm)</Title>
            <Descriptions column={1} size="small" bordered style={{ marginBottom: 24 }}>
              <Descriptions.Item label="Phí quản lý">
                {isEditing ? (
                  <InputNumber value={(editForm.mgmtFeeRate ?? data.mgmtFeeRate) * 100} onChange={v => setEditForm(f => ({ ...f, mgmtFeeRate: (v ?? 0) / 100 }))}
                    min={0} max={5} step={0.01} precision={3} suffix="%" style={{ width: 120 }} />
                ) : fmtPct(data.mgmtFeeRate)}
              </Descriptions.Item>
              <Descriptions.Item label="Phí lưu ký">
                {isEditing ? (
                  <InputNumber value={(editForm.custodyFeeRate ?? data.custodyFeeRate) * 100} onChange={v => setEditForm(f => ({ ...f, custodyFeeRate: (v ?? 0) / 100 }))}
                    min={0} max={1} step={0.005} precision={3} suffix="%" style={{ width: 120 }} />
                ) : fmtPct(data.custodyFeeRate)}
              </Descriptions.Item>
              <Descriptions.Item label="Phí kiểm toán (cố định)">
                {isEditing ? (
                  <InputNumber value={(editForm.auditFeeFixed ?? data.auditFeeFixed) / 1_000_000} onChange={v => setEditForm(f => ({ ...f, auditFeeFixed: (v ?? 0) * 1_000_000 }))}
                    min={0} max={2000} step={10} suffix="triệu ₫" style={{ width: 150 }} />
                ) : `${(data.auditFeeFixed / 1_000_000).toFixed(0)} triệu ₫`}
              </Descriptions.Item>
            </Descriptions>

            <Title level={5}>Giới hạn đầu tư</Title>
            <Descriptions column={1} size="small" bordered>
              <Descriptions.Item label="Tối đa 1 tổ chức phát hành">
                {isEditing ? (
                  <InputNumber value={editForm.maxSingleIssuerPct ?? data.maxSingleIssuerPct} onChange={v => setEditForm(f => ({ ...f, maxSingleIssuerPct: v ?? 25 }))}
                    min={5} max={50} step={1} suffix="%" style={{ width: 110 }} />
                ) : fmtPctNum(data.maxSingleIssuerPct)}
              </Descriptions.Item>
              <Descriptions.Item label="Tối đa cổ phiếu">
                {isEditing ? (
                  <InputNumber value={editForm.maxEquityPct ?? data.maxEquityPct} onChange={v => setEditForm(f => ({ ...f, maxEquityPct: v ?? 0 }))}
                    min={0} max={100} step={5} suffix="%" style={{ width: 110 }} />
                ) : fmtPctNum(data.maxEquityPct)}
              </Descriptions.Item>
              <Descriptions.Item label="Tối đa trái phiếu">
                {isEditing ? (
                  <InputNumber value={editForm.maxBondPct ?? data.maxBondPct} onChange={v => setEditForm(f => ({ ...f, maxBondPct: v ?? 100 }))}
                    min={0} max={100} step={5} suffix="%" style={{ width: 110 }} />
                ) : fmtPctNum(data.maxBondPct)}
              </Descriptions.Item>
              <Descriptions.Item label="Tối thiểu tiền mặt">
                {isEditing ? (
                  <InputNumber value={editForm.minCashPct ?? data.minCashPct} onChange={v => setEditForm(f => ({ ...f, minCashPct: v ?? 3 }))}
                    min={0} max={30} step={1} suffix="%" style={{ width: 110 }} />
                ) : fmtPctNum(data.minCashPct)}
              </Descriptions.Item>
            </Descriptions>
          </Col>
        </Row>
      </Card>
    );
  };

  return (
    <div>
      <Title level={3} style={{ marginBottom: 20 }}>Cấu hình Quỹ</Title>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        {funds.map(f => (
          <Col span={6} key={f.id}>
            <Card size="small" hoverable onClick={() => setSelectedFund(f)} style={{ border: selectedFund?.id === f.id ? '2px solid #193665' : undefined }}>
              <Statistic title={<Space><Tag color="blue">{f.id}</Tag><Tag color={FUND_TYPE_CONFIG[f.type]?.color}>{FUND_TYPE_CONFIG[f.type]?.label}</Tag></Space>}
                value={`${(f.aum / 1e9).toFixed(0)} tỷ`} />
            </Card>
          </Col>
        ))}
      </Row>

      <Card title="Danh sách quỹ" style={{ marginBottom: 16 }}>
        <Table columns={fundColumns} dataSource={funds} rowKey="id" size="small" pagination={false}
          onRow={r => ({ onClick: () => setSelectedFund(r) })} rowClassName={r => r.id === selectedFund?.id ? 'ant-table-row-selected' : ''} />
      </Card>

      {selectedFund && <DetailView fund={selectedFund} />}
    </div>
  );
};

export default FundConfigPage;
