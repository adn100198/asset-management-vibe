import { useState, useMemo } from 'react';
import {
  Table, Tag, Button, Input, Select, Drawer, Modal, Form, DatePicker,
  Badge, Tooltip, Calendar, List, message, Collapse, Steps, Popconfirm,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  SearchOutlined, PlusOutlined, DownloadOutlined, FilePdfOutlined,
  ExclamationCircleOutlined, CheckCircleOutlined, ClockCircleOutlined,
  LinkOutlined, InfoCircleOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import {
  MOCK_CBTT_OBLIGATIONS, MOCK_CBTT_EVENTS, MOCK_CALENDAR_EVENTS,
  MOCK_REGULATORY_REPORTS, REPORT_TEMPLATES, buildReportPreviewData,
} from './mock/legal.mock';
import type { CBTTObligation, CBTTEvent, RegulatoryReport, ComplianceCalendarEvent } from '../../types/legal';

const { Option } = Select;
const { Panel } = Collapse;

// ─── Helpers ─────────────────────────────────────────────────────────────────

function eventCatColor(cat: CBTTObligation['eventCategory']) {
  return { PERSONNEL: 'purple', OWNERSHIP: 'blue', NAV: 'orange', FINANCIAL: 'green', FUND_OPERATIONS: 'cyan' }[cat];
}
function eventCatLabel(cat: CBTTObligation['eventCategory']) {
  return { PERSONNEL: 'Nhân sự', OWNERSHIP: 'Sở hữu', NAV: 'NAV', FINANCIAL: 'Tài chính', FUND_OPERATIONS: 'Hoạt động quỹ' }[cat];
}

function eventStatusColor(s: CBTTEvent['status']) {
  return { OPEN: 'blue', IN_PROGRESS: 'processing', SUBMITTED: 'success', OVERDUE: 'error' }[s] as string;
}
function eventStatusLabel(s: CBTTEvent['status']) {
  return { OPEN: 'Mới mở', IN_PROGRESS: 'Đang xử lý', SUBMITTED: 'Đã nộp', OVERDUE: 'Quá hạn' }[s];
}

function calTypeColor(t: ComplianceCalendarEvent['type']) {
  return { REPORT: '#193665', COUPON: '#22c55e', CBTT: '#E32026', INTERNAL: '#8b5cf6' }[t];
}
function calTypeLabel(t: ComplianceCalendarEvent['type']) {
  return { REPORT: 'BC', COUPON: 'Coupon', CBTT: 'CBTT', INTERNAL: 'NB' }[t];
}

// ─── TAB 1: Obligation matrix ─────────────────────────────────────────────

function ObligationMatrix() {
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('ALL');
  const [citationObl, setCitationObl] = useState<CBTTObligation | null>(null);

  const data = useMemo(() => MOCK_CBTT_OBLIGATIONS.filter(o => {
    const q = search.toLowerCase();
    return (!q || o.eventType.toLowerCase().includes(q) || o.legalReference.toLowerCase().includes(q))
      && (filterCat === 'ALL' || o.eventCategory === filterCat);
  }), [search, filterCat]);

  const columns: ColumnsType<CBTTObligation> = [
    {
      title: 'Sự kiện',
      dataIndex: 'eventType',
      width: 240,
      render: (v, r) => (
        <div>
          <Tag color={eventCatColor(r.eventCategory)} className="text-[11px] mb-1">{eventCatLabel(r.eventCategory)}</Tag>
          <div className="text-sm font-medium text-gray-800">{v}</div>
        </div>
      ),
    },
    {
      title: 'Thời hạn',
      dataIndex: 'deadline',
      width: 160,
      render: v => <span className="text-sm font-semibold text-pvired-500">{v}</span>,
    },
    {
      title: 'Mẫu biểu',
      dataIndex: 'formTemplate',
      width: 160,
      render: v => <span className="text-xs text-gray-600 font-mono">{v}</span>,
    },
    {
      title: 'Gửi đến',
      dataIndex: 'recipients',
      render: (v: string[]) => (
        <div className="flex flex-wrap gap-1">
          {v.map(r => <Tag key={r} color="geekblue" className="text-[11px]">{r}</Tag>)}
        </div>
      ),
    },
    {
      title: 'Căn cứ pháp lý',
      dataIndex: 'legalReference',
      render: (v, r) => (
        <div className="flex items-center gap-1">
          <span className="text-xs text-gray-700">{v}</span>
          <Tooltip title="Xem điều khoản đầy đủ">
            <Button size="small" type="text" icon={<InfoCircleOutlined />} className="text-pvi-600"
              onClick={() => setCitationObl(r)} />
          </Tooltip>
          {r.legalReferenceUrl && (
            <Tooltip title="Mở văn bản pháp luật">
              <a href={r.legalReferenceUrl} target="_blank" rel="noreferrer">
                <Button size="small" type="text" icon={<LinkOutlined />} className="text-blue-500" />
              </a>
            </Tooltip>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <Input
          prefix={<SearchOutlined />} placeholder="Tìm nghĩa vụ..."
          value={search} onChange={e => setSearch(e.target.value)} allowClear className="w-64"
        />
        <Select value={filterCat} onChange={setFilterCat} className="w-44">
          <Option value="ALL">Tất cả loại</Option>
          <Option value="PERSONNEL">Nhân sự</Option>
          <Option value="OWNERSHIP">Sở hữu</Option>
          <Option value="NAV">NAV</Option>
          <Option value="FINANCIAL">Tài chính</Option>
          <Option value="FUND_OPERATIONS">Hoạt động quỹ</Option>
        </Select>
      </div>

      <Table
        dataSource={data}
        columns={columns}
        rowKey="id"
        size="small"
        pagination={{ pageSize: 10 }}
        expandable={{
          expandedRowRender: record => (
            <div className="pl-4 pr-2 py-2">
              <div className="text-xs font-semibold text-gray-500 uppercase mb-2">Danh sách kiểm tra thực hiện</div>
              <div className="space-y-1">
                {record.checklistItems.map(ci => (
                  <div key={ci.order} className="flex items-start gap-2 text-xs text-gray-700">
                    <span className="text-gray-400 shrink-0">{ci.order}.</span>
                    <span>{ci.description}</span>
                    {ci.isMandatory && <Tag color="red" className="text-[10px] px-1 shrink-0">BẮT BUỘC</Tag>}
                    <span className="ml-auto text-[11px] text-gray-400 shrink-0">{ci.legalClause}</span>
                    {ci.legalUrl && (
                      <a href={ci.legalUrl} target="_blank" rel="noreferrer" className="shrink-0">
                        <LinkOutlined className="text-blue-400" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ),
        }}
      />

      {/* Citation drawer */}
      <Drawer
        title={citationObl ? `Điều khoản: ${citationObl.legalReference}` : ''}
        open={!!citationObl}
        onClose={() => setCitationObl(null)}
        width={480}
      >
        {citationObl && (
          <div className="space-y-4">
            <div>
              <div className="text-xs text-gray-500 mb-1">Loại sự kiện</div>
              <div className="text-sm font-medium">{citationObl.eventType}</div>
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-1">Căn cứ pháp lý</div>
              <Tag color="blue">{citationObl.legalReference}</Tag>
              {citationObl.legalReferenceUrl && (
                <a href={citationObl.legalReferenceUrl} target="_blank" rel="noreferrer"
                  className="ml-2 text-xs text-blue-500 underline">
                  Mở văn bản →
                </a>
              )}
            </div>
            {citationObl.legalArticleText && (
              <div>
                <div className="text-xs text-gray-500 mb-1">Nội dung điều khoản</div>
                <pre className="text-xs text-gray-700 bg-gray-50 rounded-lg p-3 whitespace-pre-wrap leading-5 font-sans border border-gray-200">
                  {citationObl.legalArticleText}
                </pre>
              </div>
            )}
            <div>
              <div className="text-xs text-gray-500 mb-1">Thời hạn xử lý</div>
              <span className="text-sm font-bold text-pvired-500">{citationObl.deadline}</span>
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-1">Đơn vị nhận</div>
              <div className="flex flex-wrap gap-1">
                {citationObl.recipients.map(r => <Tag key={r} color="geekblue">{r}</Tag>)}
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </>
  );
}

// ─── TAB 2: CBTT Events ───────────────────────────────────────────────────

function CBTTEvents() {
  const [events, setEvents] = useState(MOCK_CBTT_EVENTS);
  const [manualModal, setManualModal] = useState(false);
  const [form] = Form.useForm();
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [evtSearch, setEvtSearch] = useState('');

  const autoEvents = useMemo(() => events.filter(e => e.triggerSource === 'AUTO'), [events]);
  const filtered = useMemo(() => events.filter(e => {
    if (filterStatus !== 'ALL' && e.status !== filterStatus) return false;
    if (evtSearch) {
      const q = evtSearch.toLowerCase();
      if (!e.eventType.toLowerCase().includes(q) && !e.triggerDetail.toLowerCase().includes(q) && !e.fundId.toLowerCase().includes(q)) return false;
    }
    return true;
  }), [events, filterStatus, evtSearch]);

  function addManualEvent() {
    const v = form.getFieldsValue();
    const newEvt: CBTTEvent = {
      id: `EVT-${Date.now()}`,
      obligationId: '',
      eventType: v.eventType,
      fundId: v.fundId,
      triggeredAt: new Date().toISOString(),
      triggerSource: 'MANUAL',
      triggerDetail: v.detail,
      deadline: v.deadline?.toISOString() ?? new Date(Date.now() + 86400000).toISOString(),
      status: 'OPEN',
      assignedTo: v.assignedTo,
      submittedDocuments: [],
    };
    setEvents(prev => [newEvt, ...prev]);
    setManualModal(false);
    form.resetFields();
    message.success('Đã thêm sự kiện CBTT thủ công.');
  }

  const columns: ColumnsType<CBTTEvent> = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 90,
      render: v => <span className="text-xs font-mono text-gray-500">{v}</span>,
    },
    {
      title: 'Loại sự kiện',
      dataIndex: 'eventType',
      width: 210,
      render: (v, r) => (
        <div>
          <div className="text-sm font-medium text-gray-800">{v}</div>
          <Tag color={r.triggerSource === 'AUTO' ? 'cyan' : 'gold'} className="text-[10px]">
            {r.triggerSource === 'AUTO' ? 'Tự động' : 'Thủ công'}
          </Tag>
          <Tag color="default" className="text-[10px]">{r.fundId}</Tag>
        </div>
      ),
    },
    {
      title: 'Chi tiết',
      dataIndex: 'triggerDetail',
      render: v => <span className="text-xs text-gray-600">{v}</span>,
    },
    {
      title: 'Deadline',
      dataIndex: 'deadline',
      width: 140,
      sorter: (a: CBTTEvent, b: CBTTEvent) => a.deadline.localeCompare(b.deadline),
      render: (v: string, r: CBTTEvent) => {
        const isPast = new Date(v) < new Date() && r.status !== 'SUBMITTED';
        return (
          <span className={`text-xs font-semibold ${isPast ? 'text-red-500' : 'text-gray-700'}`}>
            {new Date(v).toLocaleDateString('vi-VN')}
          </span>
        );
      },
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      width: 120,
      sorter: (a: CBTTEvent, b: CBTTEvent) => a.status.localeCompare(b.status),
      render: (v: CBTTEvent['status']) => (
        <Badge status={eventStatusColor(v) as any} text={<span className={v === 'OVERDUE' ? 'text-red-600 font-semibold text-xs' : 'text-xs'}>{eventStatusLabel(v)}</span>} />
      ),
    },
    {
      title: 'Phụ trách',
      dataIndex: 'assignedTo',
      width: 140,
      render: v => <span className="text-xs">{v}</span>,
    },
    {
      title: '',
      width: 80,
      render: (_v, r) => r.status !== 'SUBMITTED' && (
        <Popconfirm title="Đánh dấu đã nộp?" onConfirm={() => {
          setEvents(prev => prev.map(e => e.id === r.id ? { ...e, status: 'SUBMITTED' as const } : e));
          message.success('Đã cập nhật trạng thái.');
        }}>
          <Button size="small" type="link" className="text-pvi-600">Đánh dấu nộp</Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <>
      {/* Auto-detected banner */}
      {autoEvents.filter(e => e.status === 'OPEN' || e.status === 'OVERDUE').length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg px-4 py-3 mb-4 flex items-start gap-3">
          <ExclamationCircleOutlined className="text-orange-500 text-lg mt-0.5" />
          <div>
            <div className="text-sm font-semibold text-orange-700 mb-1">
              {autoEvents.filter(e => e.status === 'OPEN' || e.status === 'OVERDUE').length} sự kiện tự động cần xử lý
            </div>
            {autoEvents.filter(e => e.status === 'OPEN' || e.status === 'OVERDUE').map(e => (
              <div key={e.id} className="text-xs text-orange-600">
                • [{e.fundId}] {e.triggerDetail} — deadline {new Date(e.deadline).toLocaleDateString('vi-VN')}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <Input
          prefix={<SearchOutlined />} placeholder="Tìm sự kiện, quỹ..."
          value={evtSearch} onChange={e => setEvtSearch(e.target.value)} allowClear className="w-56"
        />
        <Select value={filterStatus} onChange={setFilterStatus} className="w-40">
          <Option value="ALL">Tất cả</Option>
          <Option value="OPEN">Mới mở</Option>
          <Option value="IN_PROGRESS">Đang XL</Option>
          <Option value="SUBMITTED">Đã nộp</Option>
          <Option value="OVERDUE">Quá hạn</Option>
        </Select>
        <Button type="primary" icon={<PlusOutlined />}
          className="bg-pvi-600 border-pvi-600 ml-auto"
          onClick={() => setManualModal(true)}>
          Thêm sự kiện thủ công
        </Button>
      </div>

      <Table
        dataSource={filtered} columns={columns} rowKey="id" size="small"
        rowClassName={r => r.status === 'OVERDUE' ? 'bg-red-50' : ''}
        pagination={{ pageSize: 10 }}
      />

      <Modal open={manualModal} title="Thêm sự kiện CBTT thủ công"
        onOk={() => form.submit()} onCancel={() => setManualModal(false)}
        okText="Thêm" cancelText="Hủy"
        okButtonProps={{ className: 'bg-pvi-600 border-pvi-600' }}>
        <Form form={form} layout="vertical" onFinish={addManualEvent} className="mt-3">
          <Form.Item name="eventType" label="Loại sự kiện" rules={[{ required: true }]}>
            <Input placeholder="VD: Thay đổi Giám đốc đầu tư" />
          </Form.Item>
          <Form.Item name="fundId" label="Quỹ" rules={[{ required: true }]}>
            <Select>
              <Option value="PIF">PIF</Option>
              <Option value="POF">POF</Option>
              <Option value="GTF">GTF</Option>
            </Select>
          </Form.Item>
          <Form.Item name="detail" label="Chi tiết sự kiện" rules={[{ required: true }]}>
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="deadline" label="Deadline" rules={[{ required: true }]}>
            <DatePicker className="w-full" />
          </Form.Item>
          <Form.Item name="assignedTo" label="Phụ trách">
            <Input placeholder="Tên nhân viên phụ trách" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}

// ─── TAB 3: Compliance Calendar ────────────────────────────────────────────

function ComplianceCalendar() {
  const [currentMonth] = useState(dayjs('2026-04-01'));
  const [filter14, setFilter14] = useState('ALL');

  const upcoming14 = useMemo(() => {
    const now = dayjs('2026-04-01');
    const cutoff = now.add(14, 'day');
    return MOCK_CALENDAR_EVENTS
      .filter(e => {
        const d = dayjs(e.date);
        return d.isAfter(now.subtract(1, 'day')) && d.isBefore(cutoff.add(1, 'day'))
          && (filter14 === 'ALL' || e.type === filter14);
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [filter14]);

  function dateCellRender(value: dayjs.Dayjs) {
    const dateStr = value.format('YYYY-MM-DD');
    const events = MOCK_CALENDAR_EVENTS.filter(e => e.date === dateStr);
    return (
      <div className="overflow-hidden">
        {events.slice(0, 2).map(ev => (
          <Tooltip key={ev.id} title={ev.description ?? ev.title}>
            <div className="text-[10px] px-1 py-0.5 rounded mb-0.5 truncate cursor-pointer"
              style={{ backgroundColor: calTypeColor(ev.type) + '22', color: calTypeColor(ev.type), fontWeight: 600 }}>
              [{calTypeLabel(ev.type)}] {ev.title}
            </div>
          </Tooltip>
        ))}
        {events.length > 2 && (
          <div className="text-[10px] text-gray-400 px-1">+{events.length - 2} nữa</div>
        )}
      </div>
    );
  }

  return (
    <div className="flex gap-4">
      {/* Calendar */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 mb-3 flex-wrap">
          {([['REPORT', '#193665'], ['COUPON', '#22c55e'], ['CBTT', '#E32026'], ['INTERNAL', '#8b5cf6']] as const).map(([type, color]) => (
            <div key={type} className="flex items-center gap-1 text-xs">
              <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: color + '44', border: `2px solid ${color}` }} />
              <span style={{ color }}>{calTypeLabel(type as ComplianceCalendarEvent['type'])}</span>
            </div>
          ))}
        </div>
        <div className="border border-gray-200 rounded-xl overflow-hidden">
          <Calendar
            defaultValue={currentMonth}
            fullscreen
            dateCellRender={dateCellRender}
            headerRender={() => (
              <div className="px-4 py-2 text-sm font-bold text-pvi-600">
                Tháng 4 / 2026
              </div>
            )}
          />
        </div>
      </div>

      {/* 14-day list */}
      <div className="w-72 shrink-0">
        <div className="flex items-center justify-between mb-2">
          <div className="text-sm font-semibold text-gray-700">14 ngày tới</div>
          <Select value={filter14} onChange={setFilter14} size="small" className="w-28">
            <Option value="ALL">Tất cả</Option>
            <Option value="REPORT">Báo cáo</Option>
            <Option value="CBTT">CBTT</Option>
            <Option value="COUPON">Coupon</Option>
            <Option value="INTERNAL">Nội bộ</Option>
          </Select>
        </div>
        <List
          dataSource={upcoming14}
          size="small"
          renderItem={item => (
            <List.Item className="!px-0 !py-2 border-b border-gray-100">
              <div className="w-full">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: calTypeColor(item.type) }} />
                  <span className="text-xs font-medium text-gray-800 flex-1 min-w-0 truncate">{item.title}</span>
                  <span className="text-[11px] shrink-0"
                    style={{ color: calTypeColor(item.type) }}>
                    {dayjs(item.date).format('DD/MM')}
                  </span>
                </div>
                {item.description && (
                  <div className="text-[11px] text-gray-400 pl-4 mt-0.5 truncate">{item.description}</div>
                )}
              </div>
            </List.Item>
          )}
          locale={{ emptyText: 'Không có sự kiện' }}
        />
      </div>
    </div>
  );
}

// ─── TAB 4: Regulatory Reports ────────────────────────────────────────────

function RegulatoryReports() {
  const [genModal, setGenModal] = useState(false);
  const [genStep, setGenStep] = useState(0);
  const [selectedTemplate, setSelectedTemplate] = useState('RPT01');
  const [selectedFund, setSelectedFund] = useState('PIF');
  const [period, setPeriod] = useState('Q1/2026');
  const [narrativeValues, setNarrativeValues] = useState<Record<string, string>>({});
  const [reports, setReports] = useState(MOCK_REGULATORY_REPORTS);
  const [form] = Form.useForm();

  const previewData = useMemo(() => buildReportPreviewData(selectedTemplate, selectedFund, period), [selectedTemplate, selectedFund, period]);

  const columns: ColumnsType<RegulatoryReport> = [
    { title: 'ID', dataIndex: 'id', width: 120, render: v => <span className="text-xs font-mono text-gray-500">{v}</span> },
    { title: 'Tên báo cáo', dataIndex: 'templateName' },
    { title: 'Quỹ', dataIndex: 'fundId', width: 60, render: v => <Tag color="blue">{v}</Tag> },
    { title: 'Kỳ', dataIndex: 'period', width: 100 },
    { title: 'Ngày tạo', dataIndex: 'generatedAt', width: 140, render: v => new Date(v).toLocaleString('vi-VN') },
    { title: 'Người tạo', dataIndex: 'generatedBy', width: 140 },
    {
      title: 'Trạng thái', dataIndex: 'status', width: 110,
      render: v => <Tag color={v === 'FINALIZED' ? 'success' : 'processing'}>{v === 'FINALIZED' ? 'Đã chốt' : 'Nháp'}</Tag>,
    },
    {
      title: '', width: 80,
      render: (_v, r) => r.fileUrl
        ? <Button size="small" icon={<DownloadOutlined />} type="link" href={r.fileUrl}>Tải</Button>
        : <span className="text-xs text-gray-400">—</span>,
    },
  ];

  function finalizeReport() {
    const newReport: RegulatoryReport = {
      id: `RPT-${selectedTemplate}-${Date.now()}`,
      templateCode: selectedTemplate,
      templateName: REPORT_TEMPLATES.find(t => t.code === selectedTemplate)?.name ?? selectedTemplate,
      fundId: selectedFund,
      period,
      generatedAt: new Date().toISOString(),
      generatedBy: 'Bạn',
      status: 'FINALIZED',
      fileUrl: '#',
    };
    setReports(prev => [newReport, ...prev]);
    setGenModal(false);
    setGenStep(0);
    message.success('Báo cáo đã được tạo và chốt thành công!');
  }

  return (
    <>
      {/* Template cards */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {REPORT_TEMPLATES.map(t => (
          <div key={t.code}
            className="border border-gray-200 rounded-xl p-3 hover:border-pvi-600/40 hover:shadow-sm transition-all bg-white cursor-pointer"
            onClick={() => { setSelectedTemplate(t.code); setGenModal(true); setGenStep(0); }}>
            <div className="flex items-start justify-between mb-2">
              <span className="text-xs font-mono bg-pvi-600/10 text-pvi-600 px-2 py-0.5 rounded">{t.code}</span>
              <Tag color="default" className="text-[11px]">{t.frequency}</Tag>
            </div>
            <div className="text-sm font-semibold text-gray-800 mb-1">{t.name}</div>
            <div className="text-xs text-gray-500 mb-2">{t.description}</div>
            <div className="text-[11px] text-gray-400">Căn cứ: {t.basis}</div>
            <div className="flex items-center justify-between mt-2">
              <span className="text-[11px] text-gray-500">Đến hạn: <span className="font-semibold text-pvired-500">{t.nextDue}</span></span>
              <Button size="small" type="primary" className="bg-pvi-600 border-pvi-600" icon={<FilePdfOutlined />}>
                Tạo
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Report history table */}
      <div className="text-sm font-semibold text-gray-700 mb-2">Lịch sử báo cáo</div>
      <Table dataSource={reports} columns={columns} rowKey="id" size="small" pagination={{ pageSize: 8 }} />

      {/* Generation wizard modal */}
      <Modal
        open={genModal}
        title="Tạo báo cáo pháp định"
        onCancel={() => { setGenModal(false); setGenStep(0); }}
        footer={
          <div className="flex justify-between">
            <Button onClick={() => genStep > 0 ? setGenStep(s => s - 1) : setGenModal(false)}>
              {genStep === 0 ? 'Hủy' : 'Quay lại'}
            </Button>
            <Button type="primary" className="bg-pvi-600 border-pvi-600"
              onClick={() => genStep < 2 ? setGenStep(s => s + 1) : finalizeReport()}>
              {genStep < 2 ? 'Tiếp theo →' : 'Chốt & xuất báo cáo'}
            </Button>
          </div>
        }
        width={720}
      >
        <Steps current={genStep} size="small" className="mb-5"
          items={[
            { title: 'Tham số', icon: <InfoCircleOutlined /> },
            { title: 'Xem trước & chỉnh sửa', icon: <FilePdfOutlined /> },
            { title: 'Xác nhận & xuất', icon: <CheckCircleOutlined /> },
          ]}
        />

        {genStep === 0 && (
          <Form form={form} layout="vertical">
            <div className="grid grid-cols-2 gap-4">
              <Form.Item label="Mẫu báo cáo">
                <Select value={selectedTemplate} onChange={setSelectedTemplate}>
                  {REPORT_TEMPLATES.map(t => (
                    <Option key={t.code} value={t.code}>{t.code} — {t.name}</Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item label="Quỹ">
                <Select value={selectedFund} onChange={setSelectedFund}>
                  <Option value="PIF">PIF</Option>
                  <Option value="POF">POF</Option>
                  <Option value="GTF">GTF</Option>
                </Select>
              </Form.Item>
              <Form.Item label="Kỳ báo cáo">
                <Input value={period} onChange={e => setPeriod(e.target.value)} placeholder="VD: Q1/2026" />
              </Form.Item>
            </div>
            <div className="bg-gray-50 rounded-lg p-3 text-xs text-gray-500">
              <strong>{REPORT_TEMPLATES.find(t => t.code === selectedTemplate)?.name}</strong>
              <br />{REPORT_TEMPLATES.find(t => t.code === selectedTemplate)?.description}
              <br />Căn cứ: {REPORT_TEMPLATES.find(t => t.code === selectedTemplate)?.basis}
            </div>
          </Form>
        )}

        {genStep === 1 && (
          <div>
            <div className="text-xs font-semibold text-gray-500 mb-3 uppercase">{previewData.title}</div>
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {previewData.sections.map((sec, i) => (
                <div key={i} className="flex items-start gap-3 border-b border-gray-100 pb-2">
                  <span className="text-xs text-gray-500 w-52 shrink-0 pt-1">{sec.label}</span>
                  {sec.editable ? (
                    <Input.TextArea
                      rows={2} size="small"
                      placeholder={sec.placeholder}
                      value={narrativeValues[`${selectedTemplate}_${i}`] ?? sec.value}
                      onChange={e => setNarrativeValues(prev => ({ ...prev, [`${selectedTemplate}_${i}`]: e.target.value }))}
                    />
                  ) : (
                    <span className={`text-sm font-medium flex-1 ${(sec as any).highlight ? 'text-pvired-500' : 'text-gray-800'}`}>
                      {sec.value}
                      {(sec as any).limit && (
                        <Tag color={(sec as any).ok ? 'success' : 'error'} className="ml-2 text-[10px]">
                          Giới hạn: {(sec as any).limit}
                        </Tag>
                      )}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {genStep === 2 && (
          <div className="text-center py-6">
            <CheckCircleOutlined className="text-5xl text-green-500 block mb-3" />
            <div className="text-base font-semibold text-gray-800 mb-1">Sẵn sàng xuất báo cáo</div>
            <div className="text-sm text-gray-500 mb-4">
              <strong>{previewData.title}</strong><br />
              Quỹ: {selectedFund} | Kỳ: {period} | Người tạo: Bạn
            </div>
            <div className="flex justify-center gap-3">
              <Button icon={<DownloadOutlined />}>Xuất Excel</Button>
              <Button icon={<FilePdfOutlined />} type="primary" className="bg-pvired-500 border-pvired-500">Xuất PDF</Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

// ─── Main: CBTTManagementPage ─────────────────────────────────────────────

export default function CBTTManagementPage() {
  const [activeTab, setActiveTab] = useState('matrix');

  const tabs = [
    { key: 'matrix',   label: 'Ma trận nghĩa vụ' },
    { key: 'events',   label: 'Sự kiện phát sinh' },
    { key: 'calendar', label: 'Lịch tuân thủ' },
    { key: 'reports',  label: 'Báo cáo pháp định' },
  ];

  const overdueCount = MOCK_CBTT_EVENTS.filter(e => e.status === 'OVERDUE').length;
  const openCount    = MOCK_CBTT_EVENTS.filter(e => e.status === 'OPEN').length;

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex items-center gap-0 border-b border-gray-200">
        {tabs.map(t => (
          <button key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors relative ${
              activeTab === t.key
                ? 'border-pvi-600 text-pvi-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}>
            {t.label}
            {t.key === 'events' && (overdueCount + openCount) > 0 && (
              <Badge count={overdueCount + openCount} size="small" className="ml-1" color={overdueCount ? 'red' : 'blue'} />
            )}
          </button>
        ))}
      </div>

      <div className="pt-1">
        {activeTab === 'matrix'   && <ObligationMatrix />}
        {activeTab === 'events'   && <CBTTEvents />}
        {activeTab === 'calendar' && <ComplianceCalendar />}
        {activeTab === 'reports'  && <RegulatoryReports />}
      </div>
    </div>
  );
}
