import React, { useState } from 'react';
import {
  Modal, Steps, Form, Select, Radio, InputNumber, DatePicker, Input,
  Button, Space, Table, Tag, Upload, Typography, Alert, Spin, Row, Col, Divider,
  message,
} from 'antd';
import type { TableColumnsType, UploadFile } from 'antd';
import {
  CheckCircleOutlined, CloseCircleOutlined, WarningOutlined, InboxOutlined,
  DeleteOutlined, DownloadOutlined, SafetyCertificateOutlined,
} from '@ant-design/icons';
import {
  MOCK_FUNDS, MOCK_KPI,
} from '../dashboard/mock/dashboard.mock';
import {
  ASSET_OPTIONS, MOCK_COMPLIANCE_CHECK_RESULTS, MockInvestmentPlan, AssetClassKey, TxType,
} from './mock/portfolio.mock';

const { Text, Title } = Typography;
const { TextArea } = Input;

interface Props {
  open: boolean;
  initialValues?: Partial<MockInvestmentPlan>;
  onClose: () => void;
  onSubmit: (values: Record<string, unknown>) => void;
}

const TX_OPTIONS: Record<AssetClassKey, { value: TxType; label: string }[]> = {
  BOND: [
    { value: 'BUY', label: 'Mua' },
    { value: 'SELL', label: 'Bán' },
    { value: 'REPO_BUY', label: 'Repo Mua' },
    { value: 'REPO_SELL', label: 'Repo Bán' },
    { value: 'BUYBACK', label: 'Thanh toán (Buyback)' },
  ],
  CCTG: [
    { value: 'BUY', label: 'Gửi tiền' },
    { value: 'SELL', label: 'Tất toán trước hạn' },
  ],
  STOCK: [
    { value: 'BUY', label: 'Mua' },
    { value: 'SELL', label: 'Bán' },
  ],
};

const DOC_TYPE_OPTIONS = [
  { value: 'PA', label: 'Phương án đầu tư' },
  { value: 'CONTRACT', label: 'Hợp đồng' },
  { value: 'QUOTE', label: 'Báo giá' },
  { value: 'OTHER', label: 'Khác' },
];

const fmtBillion = (v: number) => `${(v / 1_000_000_000).toFixed(2)} tỷ ₫`;

const InvestmentPlanForm: React.FC<Props> = ({ open, initialValues, onClose, onSubmit }) => {
  const [form] = Form.useForm();
  const [currentStep, setCurrentStep] = useState(0);
  const [assetClass, setAssetClass] = useState<AssetClassKey>(initialValues?.assetClass ?? 'BOND');
  const [selectedAssetCode, setSelectedAssetCode] = useState<string | null>(null);
  const [quantity, setQuantity] = useState<number>(0);
  const [proposedPrice, setProposedPrice] = useState<number>(0);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [docTypes, setDocTypes] = useState<Record<string, string>>({});
  const [complianceLoading, setComplianceLoading] = useState(false);
  const [complianceRan, setComplianceRan] = useState(false);
  const [showPassRules, setShowPassRules] = useState(false);

  const totalValue = quantity * proposedPrice;
  const selectedAsset = assetClass ? ASSET_OPTIONS[assetClass].find(a => a.code === selectedAssetCode) : null;
  const hasBlock = MOCK_COMPLIANCE_CHECK_RESULTS.some(r => r.result === 'BLOCK');

  const handleClose = () => {
    form.resetFields();
    setCurrentStep(0);
    setFileList([]);
    setComplianceRan(false);
    onClose();
  };

  const handleNext = async () => {
    if (currentStep === 0) {
      try { await form.validateFields(); } catch { return; }
    }
    setCurrentStep(s => s + 1);
  };

  const handleRunCompliance = () => {
    setComplianceLoading(true);
    setTimeout(() => {
      setComplianceLoading(false);
      setComplianceRan(true);
    }, 2000);
  };

  const handleSubmit = async () => {
    if (hasBlock) { message.error('Không thể nộp: còn vi phạm BLOCK'); return; }
    const values = await form.validateFields();
    onSubmit({ ...values, fileList });
    handleClose();
  };

  // ── Step 1: basic info ────────────────────────────────────────────────────────
  const step1 = (
    <Form form={form} layout="vertical" initialValues={{ assetClass: initialValues?.assetClass ?? 'BOND' }}>
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item label="Quỹ" name="fundId" rules={[{ required: true }]}>
            <Select
              placeholder="Chọn quỹ"
              options={MOCK_FUNDS.map(f => ({
                value: f.id,
                label: (
                  <Space>
                    <span>{f.name}</span>
                    {MOCK_KPI[f.id] && (
                      <Text type="secondary" style={{ fontSize: 11 }}>
                        NAV: {(MOCK_KPI[f.id].navToday / 1e12).toFixed(2)} nghìn tỷ
                      </Text>
                    )}
                  </Space>
                ),
              }))}
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="Nhóm tài sản" name="assetClass" rules={[{ required: true }]}>
            <Radio.Group
              optionType="button"
              buttonStyle="solid"
              onChange={e => { setAssetClass(e.target.value); setSelectedAssetCode(null); form.setFieldValue('assetCode', undefined); form.setFieldValue('txType', undefined); }}
              options={[
                { value: 'BOND', label: 'Trái phiếu' },
                { value: 'CCTG', label: 'CCTG' },
                { value: 'STOCK', label: 'Cổ phiếu' },
              ]}
            />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item label="Loại giao dịch" name="txType" rules={[{ required: true }]}>
            <Select placeholder="Chọn loại GD" options={TX_OPTIONS[assetClass] ?? []} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="Tài sản" name="assetCode" rules={[{ required: true }]}>
            <Select
              showSearch
              placeholder="Tìm tài sản..."
              onChange={(v) => {
                setSelectedAssetCode(v);
                const asset = ASSET_OPTIONS[assetClass]?.find(a => a.code === v);
                if (asset) { setProposedPrice(asset.currentPrice); form.setFieldValue('proposedPrice', asset.currentPrice); }
              }}
              options={ASSET_OPTIONS[assetClass]?.map(a => ({
                value: a.code,
                label: (
                  <Space>
                    <Text strong>{a.code}</Text>
                    <Text type="secondary" style={{ fontSize: 11 }}>{a.name}</Text>
                    <Tag color="geekblue" style={{ fontSize: 10 }}>{a.currentPrice.toLocaleString('vi-VN')}</Tag>
                  </Space>
                ),
              }))}
            />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={8}>
          <Form.Item label="Số lượng" name="quantity" rules={[{ required: true, type: 'number', min: 1 }]}>
            <InputNumber style={{ width: '100%' }} min={1} formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              onChange={(v) => setQuantity(Number(v) || 0)} />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item
            label={<Space>Giá đề xuất {selectedAsset && <Text type="secondary" style={{ fontSize: 11 }}>TT: {selectedAsset.currentPrice.toLocaleString('vi-VN')}</Text>}</Space>}
            name="proposedPrice" rules={[{ required: true, type: 'number', min: 1 }]}
          >
            <InputNumber style={{ width: '100%' }} min={1} formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              onChange={(v) => setProposedPrice(Number(v) || 0)} />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item label="Tổng giá trị ước tính">
            <Text strong style={{ color: '#193665', fontSize: 16 }}>{totalValue > 0 ? fmtBillion(totalValue) : '—'}</Text>
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item label="Ngày thanh toán dự kiến" name="settlementDate" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
        </Col>
        <Col span={12} />
      </Row>

      <Form.Item label="Lý do đầu tư" name="rationale" rules={[{ required: true, min: 20, message: 'Vui lòng nhập ít nhất 20 ký tự' }]}>
        <TextArea rows={4} placeholder="Nêu rõ lý do, cơ sở ra quyết định đầu tư..." maxLength={2000} showCount />
      </Form.Item>
    </Form>
  );

  // ── Step 2: documents ─────────────────────────────────────────────────────────
  const step2 = (
    <div>
      <Upload.Dragger
        multiple
        accept=".pdf,.xlsx,.xls,.docx,.doc"
        fileList={fileList}
        beforeUpload={() => false}
        onChange={({ fileList: fl }) => setFileList(fl)}
        onRemove={(f) => setFileList(prev => prev.filter(x => x.uid !== f.uid))}
      >
        <p className="ant-upload-drag-icon"><InboxOutlined style={{ fontSize: 32, color: '#193665' }} /></p>
        <p className="ant-upload-text">Click hoặc kéo thả file vào đây để tải lên</p>
        <p className="ant-upload-hint">Hỗ trợ: PDF, Excel (xlsx/xls), Word (docx/doc) · Tối đa 10MB/file</p>
      </Upload.Dragger>

      {fileList.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <Title level={5}>Danh sách tài liệu ({fileList.length})</Title>
          {fileList.map(f => (
            <Row key={f.uid} gutter={8} align="middle" style={{ marginTop: 8 }}>
              <Col flex="auto">
                <Text style={{ fontSize: 13 }}>{f.name}</Text>
                <Text type="secondary" style={{ fontSize: 11, marginLeft: 8 }}>
                  {f.size ? `${(f.size / 1024).toFixed(0)} KB` : ''}
                </Text>
              </Col>
              <Col>
                <Select
                  placeholder="Loại tài liệu"
                  style={{ width: 180 }}
                  options={DOC_TYPE_OPTIONS}
                  value={docTypes[f.uid]}
                  onChange={v => setDocTypes(prev => ({ ...prev, [f.uid]: v }))}
                />
              </Col>
              <Col>
                <Button danger size="small" icon={<DeleteOutlined />}
                  onClick={() => setFileList(prev => prev.filter(x => x.uid !== f.uid))} />
              </Col>
            </Row>
          ))}
        </div>
      )}
    </div>
  );

  // ── Step 3: compliance check ──────────────────────────────────────────────────
  const complianceColumns: TableColumnsType<typeof MOCK_COMPLIANCE_CHECK_RESULTS[0]> = [
    { title: 'Mã quy tắc', dataIndex: 'ruleCode', width: 100, render: v => <Text style={{ fontFamily: 'monospace', fontSize: 11 }}>{v}</Text> },
    { title: 'Tên quy tắc', dataIndex: 'ruleName', ellipsis: true },
    { title: 'Nhóm', dataIndex: 'group', width: 100, render: v => <Tag>{v}</Tag> },
    { title: 'Hiện tại', dataIndex: 'currentValue', align: 'right', width: 80, render: (v, r) => <Text>{typeof v === 'number' && v > 0 ? (r.ruleCode.includes('SPREAD') ? v : `${v}%`) : v}</Text> },
    { title: 'Hạn mức', dataIndex: 'limitValue', align: 'right', width: 80, render: (v, r) => <Text>{r.ruleCode.includes('SPREAD') ? `≥${v}` : `${v}%`}</Text> },
    {
      title: 'Kết quả', dataIndex: 'result', width: 100, align: 'center',
      render: (v) => {
        if (v === 'BLOCK') return <Tag color="error" icon={<CloseCircleOutlined />}>BLOCK</Tag>;
        if (v === 'WARN') return <Tag color="warning" icon={<WarningOutlined />}>CẢNH BÁO</Tag>;
        return <Tag color="success" icon={<CheckCircleOutlined />}>PASS</Tag>;
      },
    },
  ];

  const passRules = MOCK_COMPLIANCE_CHECK_RESULTS.filter(r => r.result === 'PASS');
  const violationRules = MOCK_COMPLIANCE_CHECK_RESULTS.filter(r => r.result !== 'PASS');

  const step3 = (
    <div>
      {!complianceRan ? (
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <SafetyCertificateOutlined style={{ fontSize: 48, color: '#193665', marginBottom: 16 }} />
          <div><Text type="secondary">Nhấn nút bên dưới để kiểm tra tuân thủ trước khi giao dịch (pre-trade compliance)</Text></div>
          <Button type="primary" icon={<SafetyCertificateOutlined />} style={{ marginTop: 16 }}
            onClick={handleRunCompliance} loading={complianceLoading}>
            {complianceLoading ? 'Đang kiểm tra...' : 'Chạy kiểm tra tuân thủ'}
          </Button>
        </div>
      ) : (
        <>
          {hasBlock && (
            <Alert type="error" showIcon icon={<CloseCircleOutlined />} style={{ marginBottom: 12 }}
              message="Không thể nộp kế hoạch"
              description="Có vi phạm BLOCK. Vui lòng điều chỉnh giao dịch trước khi nộp phê duyệt."
            />
          )}
          {!hasBlock && violationRules.length > 0 && (
            <Alert type="warning" showIcon icon={<WarningOutlined />} style={{ marginBottom: 12 }}
              message="Có cảnh báo tuân thủ"
              description="Giao dịch có thể được nộp nhưng cần lưu ý các cảnh báo bên dưới."
            />
          )}
          {!hasBlock && violationRules.length === 0 && (
            <Alert type="success" showIcon icon={<CheckCircleOutlined />} style={{ marginBottom: 12 }}
              message="Kiểm tra tuân thủ đã PASS"
              description="Tất cả quy tắc đã được kiểm tra và đạt yêu cầu. Có thể nộp phê duyệt."
            />
          )}

          {violationRules.length > 0 && (
            <>
              <Title level={5} style={{ color: '#ff4d4f', marginBottom: 8 }}>Vi phạm / Cảnh báo ({violationRules.length})</Title>
              <Table
                columns={complianceColumns}
                dataSource={violationRules}
                rowKey="ruleCode"
                size="small"
                pagination={false}
                rowClassName={r => r.result === 'BLOCK' ? 'ant-table-row-error' : 'ant-table-row-warning'}
              />
            </>
          )}

          <Divider style={{ margin: '12px 0' }} />
          <a onClick={() => setShowPassRules(!showPassRules)} style={{ fontSize: 12 }}>
            {showPassRules ? 'Ẩn' : 'Hiện'} {passRules.length} quy tắc đã PASS
          </a>
          {showPassRules && (
            <Table columns={complianceColumns} dataSource={passRules} rowKey="ruleCode" size="small" pagination={false} style={{ marginTop: 8 }} />
          )}

          <Button size="small" onClick={handleRunCompliance} loading={complianceLoading} style={{ marginTop: 12 }}>
            Chạy lại kiểm tra
          </Button>
        </>
      )}
    </div>
  );

  const steps = [
    { title: 'Thông tin cơ bản', content: step1 },
    { title: 'Đính kèm tài liệu', content: step2 },
    { title: 'Kiểm tra tuân thủ', content: step3 },
  ];

  return (
    <Modal
      open={open}
      title={initialValues ? 'Chỉnh sửa kế hoạch đầu tư' : 'Tạo kế hoạch đầu tư mới'}
      onCancel={handleClose}
      width={820}
      footer={null}
      destroyOnClose
    >
      <Steps
        current={currentStep}
        size="small"
        style={{ marginBottom: 24 }}
        items={steps.map((s, i) => ({ title: s.title, status: i < currentStep ? 'finish' : i === currentStep ? 'process' : 'wait' }))}
      />

      <div style={{ minHeight: 340 }}>
        {steps[currentStep].content}
      </div>

      <div style={{ marginTop: 24, display: 'flex', justifyContent: 'space-between' }}>
        <Button onClick={handleClose}>Hủy</Button>
        <Space>
          {currentStep > 0 && <Button onClick={() => setCurrentStep(s => s - 1)}>← Quay lại</Button>}
          {currentStep < steps.length - 1 && (
            <Button type="primary" onClick={handleNext}>Tiếp theo →</Button>
          )}
          {currentStep === steps.length - 1 && (
            <Button
              type="primary"
              onClick={handleSubmit}
              disabled={complianceRan && hasBlock}
            >
              Lưu kế hoạch
            </Button>
          )}
        </Space>
      </div>
    </Modal>
  );
};

export default InvestmentPlanForm;
