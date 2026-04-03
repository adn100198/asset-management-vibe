import React, { useState, useCallback } from 'react';
import {
  Row, Col, Card, Steps, Select, Button, Typography, Space, Alert,
  Table, Tag, Collapse, Statistic, Divider, message, DatePicker,
  Badge, Progress,
} from 'antd';
import type { TableColumnsType, UploadFile } from 'antd';
import {
  InboxOutlined, DownloadOutlined, CheckCircleOutlined, WarningOutlined,
  StopOutlined, ArrowLeftOutlined, CheckOutlined, FileExcelOutlined,
  ImportOutlined,
} from '@ant-design/icons';
import Upload from 'antd/es/upload';
import type { UploadProps } from 'antd/es/upload';
import * as XLSX from 'xlsx';
import dayjs from 'dayjs';
import type { Shareholder, ImportError } from '../../../types/shareholder';
import {
  MOCK_EXCEL_PREVIEW, MOCK_IMPORT_ERRORS, FUND_TOTAL_UNITS, FUND_NAV_PER_UNIT,
  MOCK_SHAREHOLDERS_BY_FUND,
} from './shareholder.mock';

const { Text, Title, Paragraph } = Typography;
const { Dragger } = Upload;

// ─── Types ────────────────────────────────────────────────────────────────────
interface ParsedRow {
  'Mã CĐ': string;
  'Tên cổ đông': string;
  'Loại': string;
  'CCCD/MST': string;
  'Địa chỉ': string;
  'Số CCQ': string;
  'Ngày đăng ký': string;
  [key: string]: string;
}

interface ValidationResult {
  total: number;
  warnings: number;
  errors: number;
  errors_list: ImportError[];
  rows: ParsedRow[];
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function validateRows(rows: ParsedRow[]): ValidationResult {
  const errors: ImportError[] = [];
  const seenIds = new Set<string>();

  rows.forEach((row, i) => {
    const rowNum = i + 2;
    if (!row['Mã CĐ']?.trim()) {
      errors.push({ row: rowNum, field: 'Mã CĐ', message: 'Thiếu mã cổ đông', severity: 'ERROR' });
    } else if (seenIds.has(row['Mã CĐ'])) {
      errors.push({ row: rowNum, field: 'Mã CĐ', message: `Mã cổ đông trùng lặp với dòng trước`, severity: 'ERROR' });
    } else {
      seenIds.add(row['Mã CĐ']);
    }
    if (!row['Địa chỉ']?.trim()) {
      errors.push({ row: rowNum, field: 'Địa chỉ', message: 'Thiếu địa chỉ', severity: 'WARNING' });
    }
    if (!row['CCCD/MST']?.trim()) {
      errors.push({ row: rowNum, field: 'CCCD/MST', message: 'Thiếu CCCD/MST', severity: 'ERROR' });
    }
  });

  return {
    total: rows.length,
    warnings: errors.filter(e => e.severity === 'WARNING').length,
    errors: errors.filter(e => e.severity === 'ERROR').length,
    errors_list: errors,
    rows,
  };
}

function downloadTemplate() {
  const headers = [['Mã CĐ', 'Tên cổ đông', 'Loại', 'CCCD/MST', 'Địa chỉ', 'Số CCQ', 'Ngày đăng ký']];
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(headers);
  ws['!cols'] = headers[0].map(() => ({ wch: 20 }));
  XLSX.utils.book_append_sheet(wb, ws, 'Danh sách cổ đông');
  XLSX.writeFile(wb, 'MauDanhSachCoDong.xlsx');
}

// ─── Step 1: Upload & Validate ────────────────────────────────────────────────
interface Step1Props {
  fundId: string;
  month: string;
  onFundChange: (v: string) => void;
  onMonthChange: (v: string) => void;
  onValidated: (result: ValidationResult) => void;
}

const UploadStep: React.FC<Step1Props> = ({ fundId, month, onFundChange, onMonthChange, onValidated }) => {
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [parsing, setParsing] = useState(false);
  const [validation, setValidation] = useState<ValidationResult | null>(null);
  const [errorsOpen, setErrorsOpen] = useState(false);

  const parseFile = useCallback((file: File) => {
    setParsing(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target!.result as ArrayBuffer);
        const wb = XLSX.read(data, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json<ParsedRow>(ws, { defval: '' });
        const result = rows.length > 0 ? validateRows(rows) : {
          // Demo mode: use mock data + mock errors for a realistic demo
          total: 245,
          warnings: MOCK_IMPORT_ERRORS.filter(e => e.severity === 'WARNING').length,
          errors: MOCK_IMPORT_ERRORS.filter(e => e.severity === 'ERROR').length,
          errors_list: MOCK_IMPORT_ERRORS,
          rows: MOCK_EXCEL_PREVIEW as unknown as ParsedRow[],
        };
        setValidation(result);
        onValidated(result);
        message.success(`Đọc được ${result.total} bản ghi`);
      } catch {
        // Fallback demo
        const result = {
          total: 245,
          warnings: MOCK_IMPORT_ERRORS.filter(e => e.severity === 'WARNING').length,
          errors: MOCK_IMPORT_ERRORS.filter(e => e.severity === 'ERROR').length,
          errors_list: MOCK_IMPORT_ERRORS,
          rows: MOCK_EXCEL_PREVIEW as unknown as ParsedRow[],
        };
        setValidation(result);
        onValidated(result);
        message.info('Demo: hiển thị dữ liệu mẫu');
      } finally {
        setParsing(false);
      }
    };
    reader.readAsArrayBuffer(file);
  }, [onValidated]);

  const uploadProps: UploadProps = {
    name: 'file',
    multiple: false,
    accept: '.xlsx',
    fileList,
    beforeUpload: (file) => {
      setFileList([file]);
      parseFile(file);
      return false; // prevent auto-upload
    },
    onRemove: () => { setFileList([]); setValidation(null); },
    showUploadList: { showRemoveIcon: true },
  };

  const errorCols: TableColumnsType<ImportError> = [
    { title: 'Dòng', dataIndex: 'row', width: 70, align: 'center' },
    { title: 'Trường', dataIndex: 'field', width: 120 },
    { title: 'Vấn đề', dataIndex: 'message' },
    { title: 'Mức độ', dataIndex: 'severity', width: 110, align: 'center',
      render: (v) => v === 'ERROR'
        ? <Tag color="error" icon={<StopOutlined />}>Lỗi</Tag>
        : <Tag color="warning" icon={<WarningOutlined />}>Cảnh báo</Tag> },
  ];

  const previewCols: TableColumnsType<ParsedRow> = (
    Object.keys(MOCK_EXCEL_PREVIEW[0]).map(k => ({
      title: k, dataIndex: k, ellipsis: true,
      render: (v: string) => <Text style={{ fontSize: 11 }}>{v}</Text>,
    }))
  );

  return (
    <Space direction="vertical" style={{ width: '100%' }} size={16}>
      {/* Fund + Month */}
      <Row gutter={12}>
        <Col span={8}>
          <Text type="secondary" style={{ fontSize: 12 }}>Quỹ</Text>
          <Select value={fundId} onChange={onFundChange} style={{ width: '100%', marginTop: 4 }}
            options={[{ value: 'PIF', label: 'PVI Income Fund (PIF)' }, { value: 'POF', label: 'PVI Opportunities Fund (POF)' }]} />
        </Col>
        <Col span={8}>
          <Text type="secondary" style={{ fontSize: 12 }}>Tháng import</Text>
          <DatePicker picker="month" value={dayjs(month, 'YYYY-MM')} onChange={(d) => onMonthChange(d?.format('YYYY-MM') ?? month)}
            style={{ width: '100%', marginTop: 4 }} format="MM/YYYY" />
        </Col>
        <Col span={8} style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: 1 }}>
          <Button icon={<DownloadOutlined />} onClick={downloadTemplate} style={{ width: '100%' }}>
            Tải file mẫu (.xlsx)
          </Button>
        </Col>
      </Row>

      {/* Dragger */}
      <Dragger {...uploadProps} style={{ padding: '8px 0' }}>
        <p className="ant-upload-drag-icon">
          <InboxOutlined style={{ fontSize: 40, color: '#193665' }} />
        </p>
        <p className="ant-upload-text">Kéo thả hoặc click để chọn file Excel</p>
        <p className="ant-upload-hint">Chỉ chấp nhận file .xlsx — Sử dụng file mẫu để đảm bảo đúng định dạng</p>
      </Dragger>

      {parsing && <Progress percent={100} status="active" showInfo={false} />}

      {/* Validation summary */}
      {validation && (
        <Space direction="vertical" style={{ width: '100%' }} size={8}>
          <Row gutter={8}>
            <Col>
              <Alert type="success" showIcon icon={<CheckCircleOutlined />}
                message={<Text strong>Đọc được {validation.total.toLocaleString('vi-VN')} bản ghi</Text>} style={{ padding: '6px 12px' }} />
            </Col>
            {validation.warnings > 0 && (
              <Col>
                <Alert type="warning" showIcon
                  message={<Text strong>{validation.warnings} cảnh báo: thiếu địa chỉ</Text>} style={{ padding: '6px 12px' }} />
              </Col>
            )}
            {validation.errors > 0 && (
              <Col>
                <Alert type="error" showIcon icon={<StopOutlined />}
                  message={<Text strong>{validation.errors} lỗi: Mã CĐ trùng lặp</Text>} style={{ padding: '6px 12px' }} />
              </Col>
            )}
          </Row>

          {validation.errors_list.length > 0 && (
            <Collapse size="small"
              activeKey={errorsOpen ? '1' : undefined}
              onChange={() => setErrorsOpen(!errorsOpen)}
              items={[{
                key: '1',
                label: <Text style={{ fontSize: 12 }}>Chi tiết lỗi / cảnh báo ({validation.errors_list.length})</Text>,
                children: <Table size="small" dataSource={validation.errors_list} columns={errorCols} rowKey={r => `${r.row}-${r.field}`} pagination={false} />,
              }]}
            />
          )}

          <Divider style={{ margin: '8px 0' }}>
            <Text type="secondary" style={{ fontSize: 11 }}>Xem trước 10 dòng đầu tiên</Text>
          </Divider>

          <Table size="small" dataSource={(validation.rows as unknown as ParsedRow[]).slice(0, 10)}
            columns={previewCols} pagination={false} scroll={{ x: 800 }}
            rowKey={(_, i) => String(i)} />
        </Space>
      )}
    </Space>
  );
};

// ─── Step 2: Review & Confirm ─────────────────────────────────────────────────
interface Step2Props {
  fundId: string;
  month: string;
  validation: ValidationResult;
  onBack: () => void;
  onConfirm: () => void;
  confirming: boolean;
}

const ReviewStep: React.FC<Step2Props> = ({ fundId, month, validation, onBack, onConfirm, confirming }) => {
  const current = MOCK_SHAREHOLDERS_BY_FUND[fundId] ?? [];
  const orgCount = current.filter(s => s.shareholderType === 'ORGANIZATION').length;
  const indCount = current.filter(s => s.shareholderType === 'INDIVIDUAL').length;
  const totalUnits = FUND_TOTAL_UNITS[fundId] ?? 0;
  const navPerUnit = FUND_NAV_PER_UNIT[fundId] ?? 0;
  const totalNAV   = totalUnits * navPerUnit;

  // Month-over-month diff
  const newIn   = 3;   // mock
  const outGone = 0;
  const changed = 5;

  const changedTable = current.slice(0, 5).map((s, i) => ({
    key: s.id,
    name: s.shareholderName,
    prev: `${(s.unitsHeld * 0.97).toLocaleString('vi-VN')} CCQ`,
    curr: `${s.unitsHeld.toLocaleString('vi-VN')} CCQ`,
    delta: '+3.1%',
    isNew: i >= 3,
  }));

  const previewCols: TableColumnsType<Shareholder & { isNew?: boolean }> = [
    { title: 'Mã CĐ', dataIndex: 'shareholderId', width: 140, render: v => <Text code style={{ fontSize: 11 }}>{v}</Text> },
    { title: 'Tên cổ đông', dataIndex: 'shareholderName', ellipsis: true,
      render: (v, r) => <Text style={{ color: (r as Shareholder & { isNew?: boolean }).isNew ? '#52c41a' : undefined }}>{v}</Text> },
    { title: 'Loại', dataIndex: 'shareholderType', width: 100,
      render: v => <Tag color={v === 'ORGANIZATION' ? 'blue' : 'default'}>{v === 'ORGANIZATION' ? 'Tổ chức' : 'Cá nhân'}</Tag> },
    { title: 'Số CCQ', dataIndex: 'unitsHeld', align: 'right', width: 130,
      render: v => v.toLocaleString('vi-VN') },
    { title: '% Sở hữu', dataIndex: 'ownershipPercent', align: 'right', width: 100,
      render: v => `${v.toFixed(4)}%` },
    { title: 'Giá trị NAV', dataIndex: 'navValue', align: 'right', width: 130,
      render: v => <Text strong>{(v / 1e9).toFixed(2)} tỷ</Text> },
    { title: 'Trạng thái', dataIndex: 'status', width: 130,
      render: v => <Tag color={v === 'ACTIVE' ? 'success' : v === 'REDEEMED' ? 'error' : 'warning'}>
        {v === 'ACTIVE' ? 'Đang nắm giữ' : v === 'REDEEMED' ? 'Đã rút' : 'Rút một phần'}
      </Tag> },
  ];

  return (
    <Space direction="vertical" style={{ width: '100%' }} size={16}>
      {/* Summary cards */}
      <Row gutter={12}>
        {[
          { title: 'Tổng cổ đông', value: validation.total },
          { title: 'Cá nhân', value: indCount },
          { title: 'Tổ chức', value: orgCount },
          { title: 'Tổng CCQ', value: `${(totalUnits / 1e6).toFixed(2)}M` },
          { title: 'Tổng NAV', value: `${(totalNAV / 1e12).toFixed(3)} nghìn tỷ` },
        ].map(m => (
          <Col key={m.title} flex="1">
            <Card size="small" style={{ textAlign: 'center', borderTop: '2px solid #193665' }}>
              <Statistic title={<span style={{ fontSize: 11 }}>{m.title}</span>} value={m.value} valueStyle={{ fontSize: 14, color: '#193665' }} />
            </Card>
          </Col>
        ))}
      </Row>

      {/* MOM comparison */}
      <Card size="small" title="So với tháng trước">
        <Row gutter={16} style={{ marginBottom: 12 }}>
          <Col><Badge count={`+${newIn} cổ đông mới`} color="green" style={{ fontSize: 12 }} /></Col>
          <Col><Badge count={outGone === 0 ? '±0 rút toàn bộ' : `-${outGone} rút`} color={outGone ? 'red' : 'default'} style={{ fontSize: 12 }} /></Col>
          <Col><Badge count={`${changed} thay đổi sở hữu`} color="blue" style={{ fontSize: 12 }} /></Col>
        </Row>
        <Table size="small" dataSource={changedTable} pagination={false}
          columns={[
            { title: 'Tên cổ đông', dataIndex: 'name', render: (v, r: typeof changedTable[0]) => (
              <Space size={4}>
                {r.isNew && <Tag color="green" style={{ fontSize: 10, padding: '0 4px' }}>Mới</Tag>}
                <Text>{v}</Text>
              </Space>
            ) },
            { title: 'Tháng trước', dataIndex: 'prev', align: 'right' },
            { title: 'Tháng này',   dataIndex: 'curr', align: 'right' },
            { title: 'Thay đổi',    dataIndex: 'delta', align: 'right', width: 100,
              render: v => <Text style={{ color: '#52c41a' }}>{v}</Text> },
          ]}
        />
      </Card>

      {/* Full preview */}
      <Card size="small" title={`Danh sách đầy đủ — ${fundId} tháng ${month}`}>
        <Table
          size="small"
          dataSource={current as (Shareholder & { isNew?: boolean })[]}
          columns={previewCols}
          rowKey="id"
          pagination={{ pageSize: 20, size: 'small', showTotal: t => `Tổng ${t} cổ đông` }}
          scroll={{ x: 900 }}
          rowClassName={(r) => (r as Shareholder & { isNew?: boolean }).isNew ? 'bg-green-50' : ''}
        />
      </Card>

      <Row justify="space-between">
        <Col>
          <Button icon={<ArrowLeftOutlined />} onClick={onBack}>Quay lại</Button>
        </Col>
        <Col>
          <Button type="primary" icon={<CheckOutlined />} loading={confirming} onClick={onConfirm}
            style={{ background: '#193665', minWidth: 180 }}>
            Xác nhận Import tháng {month}
          </Button>
        </Col>
      </Row>
    </Space>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
const ShareholderImportPage: React.FC = () => {
  const [step, setStep] = useState(0);
  const [fundId, setFundId] = useState('PIF');
  const [month, setMonth] = useState('2026-03');
  const [validation, setValidation] = useState<ValidationResult | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [done, setDone] = useState(false);

  const canProceed = validation !== null && validation.errors === 0;

  const handleConfirm = () => {
    setConfirming(true);
    setTimeout(() => {
      setConfirming(false);
      setDone(true);
      message.success('Import thành công! Nhắc nhở tháng tiếp theo đã được lên lịch.');
    }, 1500);
  };

  if (done) {
    return (
      <Card style={{ textAlign: 'center', padding: '60px 0' }}>
        <CheckCircleOutlined style={{ fontSize: 64, color: '#52c41a', marginBottom: 16 }} />
        <Title level={3}>Import hoàn tất!</Title>
        <Paragraph type="secondary">
          Danh sách cổ đông {fundId} tháng {month} đã được xác nhận.<br />
          Nhắc nhở import tháng 04/2026 đã được lên lịch vào ngày 05/04/2026.
        </Paragraph>
        <Button type="primary" style={{ background: '#193665' }}
          onClick={() => { setStep(0); setValidation(null); setDone(false); setMonth('2026-04'); }}>
          Import tháng tiếp theo
        </Button>
      </Card>
    );
  }

  return (
    <Space direction="vertical" style={{ width: '100%' }} size={20}>
      <Row align="middle" justify="space-between">
        <Col>
          <Title level={4} style={{ margin: 0 }}>
            <ImportOutlined /> Import danh sách cổ đông hàng tháng
          </Title>
          <Text type="secondary" style={{ fontSize: 12 }}>PVIAM-96 — Back Office / Kế toán Quỹ</Text>
        </Col>
      </Row>

      <Steps current={step} size="small"
        items={[
          { title: 'Tải lên & Kiểm tra', description: 'Upload Excel, validate dữ liệu' },
          { title: 'Xem lại & Xác nhận', description: 'Review trước khi lưu' },
        ]}
        style={{ marginBottom: 8 }}
      />

      {step === 0 ? (
        <>
          <UploadStep
            fundId={fundId} month={month}
            onFundChange={setFundId}
            onMonthChange={setMonth}
            onValidated={r => setValidation(r)}
          />
          <Row justify="end">
            <Button type="primary" disabled={!canProceed}
              style={{ background: canProceed ? '#193665' : undefined, minWidth: 160 }}
              onClick={() => setStep(1)}>
              Tiếp tục →
            </Button>
          </Row>
          {validation && !canProceed && (
            <Alert type="error" showIcon message="Không thể tiếp tục khi còn lỗi. Hãy sửa file Excel và upload lại." />
          )}
        </>
      ) : (
        validation && (
          <ReviewStep
            fundId={fundId} month={month}
            validation={validation}
            onBack={() => setStep(0)}
            onConfirm={handleConfirm}
            confirming={confirming}
          />
        )
      )}
    </Space>
  );
};

export default ShareholderImportPage;
