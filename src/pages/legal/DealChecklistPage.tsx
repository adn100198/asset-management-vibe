import { useState, useMemo } from 'react';
import {
  Input, Select, Tag, Button, Tooltip, Upload, Modal, Timeline, Divider, Badge, Form, message,
} from 'antd';
import {
  SearchOutlined, PaperClipOutlined, EyeOutlined, CheckCircleOutlined,
  CloseCircleOutlined, ClockCircleOutlined, SendOutlined, FileDoneOutlined,
} from '@ant-design/icons';
import { MOCK_DEAL_CHECKLISTS } from './mock/legal.mock';
import type { DealChecklist, ChecklistItem } from '../../types/legal';

const { Option } = Select;
const SECTIONS: Record<string, string> = {
  A: 'A. Hồ sơ phương án đầu tư',
  B: 'B. Hồ sơ giao dịch',
  C: 'C. Hồ sơ thanh toán',
  D: 'D. Kiểm soát tuân thủ',
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function dealTypeLabel(t: DealChecklist['dealType']) {
  return { BOND_OUTRIGHT: 'Outright', BOND_REPO: 'Repo', CCTG: 'CCTG', STOCK: 'Cổ phiếu' }[t];
}

function overallColor(s: DealChecklist['overallStatus']): string {
  return {
    PENDING: 'default', IN_PROGRESS: 'processing', SUBMITTED_KSNB: 'blue',
    KSNB_REVIEWING: 'purple', COMPLETED: 'success', REJECTED: 'error',
  }[s] as string;
}

function overallLabel(s: DealChecklist['overallStatus']) {
  return {
    PENDING: 'Chờ xử lý', IN_PROGRESS: 'Đang lập', SUBMITTED_KSNB: 'Đã gửi KSNB',
    KSNB_REVIEWING: 'KSNB đang xét', COMPLETED: 'Hoàn thành', REJECTED: 'Từ chối',
  }[s];
}

function itemStatusIcon(s: ChecklistItem['status']) {
  if (s === 'VERIFIED') return <CheckCircleOutlined className="text-green-500" />;
  if (s === 'UPLOADED') return <ClockCircleOutlined className="text-blue-500" />;
  return <CloseCircleOutlined className="text-gray-400" />;
}

function itemStatusColor(s: ChecklistItem['status']) {
  return { VERIFIED: 'success', UPLOADED: 'processing', MISSING: 'default' }[s] as string;
}

function tickmarkLabel(s: DealChecklist['tickmarkStatus']) {
  return {
    NOT_STARTED: 'Chưa xác nhận', QLGD_CHECKED: 'QLGD đã ký', SUBMITTED_TO_KSNB: 'Đã gửi KSNB',
    KSNB_APPROVED: 'KSNB phê duyệt', KSNB_REJECTED: 'KSNB từ chối',
  }[s];
}

function ksnbActionLabel(a: string) {
  return {
    SUBMITTED: 'Gửi KSNB', REVIEWED: 'KSNB xem xét', APPROVED: 'KSNB phê duyệt',
    REJECTED: 'KSNB từ chối', REQUESTED_REVISION: 'Yêu cầu chỉnh sửa',
  }[a] ?? a;
}

function ksnbActionColor(a: string) {
  return { APPROVED: 'green', REJECTED: 'red', REQUESTED_REVISION: 'orange', SUBMITTED: 'blue', REVIEWED: 'purple' }[a] ?? 'gray';
}

function fmt(v: number) { return (v / 1e9).toFixed(1) + ' tỷ'; }

// ─── Section group ─────────────────────────────────────────────────────────

function SectionGroup({ code, items, onPreview }: {
  code: string;
  items: ChecklistItem[];
  onPreview: (item: ChecklistItem) => void;
}) {
  if (!items.length) return null;
  return (
    <div className="mb-4">
      <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 px-1">
        {SECTIONS[code] ?? `Phần ${code}`}
      </div>
      <div className="space-y-2">
        {items.map(item => (
          <div key={item.id}
            className="flex items-center gap-3 rounded-lg border border-gray-100 bg-white px-3 py-2 hover:border-pvi-600/30 transition-colors">
            <span className="text-base">{itemStatusIcon(item.status)}</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-medium text-gray-700">{item.itemCode}</span>
                <span className="text-sm text-gray-600 truncate">{item.documentName}</span>
                {item.isMandatory && <Tag color="red" className="text-[10px] px-1 py-0">BẮT BUỘC</Tag>}
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <Tag color={itemStatusColor(item.status)} className="text-[11px]">
                  {item.status === 'VERIFIED' ? 'Đã kiểm tra' : item.status === 'UPLOADED' ? 'Đã tải lên' : 'Còn thiếu'}
                </Tag>
                {item.uploadedBy && (
                  <span className="text-[11px] text-gray-400">bởi {item.uploadedBy}</span>
                )}
                {item.uploadedAt && (
                  <span className="text-[11px] text-gray-400">{new Date(item.uploadedAt).toLocaleDateString('vi-VN')}</span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {item.uploadedFile && (
                <Tooltip title="Xem file">
                  <Button size="small" icon={<EyeOutlined />} type="text" onClick={() => onPreview(item)} />
                </Tooltip>
              )}
              <Upload accept=".pdf,.docx,.xlsx" showUploadList={false} beforeUpload={() => false}>
                <Tooltip title="Tải file lên">
                  <Button size="small" icon={<PaperClipOutlined />} type="text" />
                </Tooltip>
              </Upload>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Tickmark workflow bar ─────────────────────────────────────────────────

function TickmarkBar({ deal, onAction }: { deal: DealChecklist; onAction: (a: string) => void }) {
  const canSubmitKSNB = deal.tickmarkStatus === 'QLGD_CHECKED';
  const canQLGDCheck = deal.tickmarkStatus === 'NOT_STARTED' || deal.tickmarkStatus === 'KSNB_REJECTED';

  return (
    <div className="border-t border-gray-100 pt-4 mt-4">
      <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
        Tickmark workflow
      </div>
      <div className="flex items-center gap-3 flex-wrap">
        {/* Step 1 */}
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${
          ['QLGD_CHECKED','SUBMITTED_TO_KSNB','KSNB_APPROVED','KSNB_REJECTED'].includes(deal.tickmarkStatus)
            ? 'bg-blue-50 border-blue-300 text-blue-700'
            : 'bg-gray-50 border-gray-200 text-gray-500'}`}>
          <span className="w-4 h-4 rounded-full bg-current flex items-center justify-center">
            <span className="text-[9px] text-white">1</span>
          </span>
          QLGD xác nhận
        </div>
        <div className="text-gray-300">→</div>
        {/* Step 2 */}
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${
          ['SUBMITTED_TO_KSNB','KSNB_APPROVED','KSNB_REJECTED'].includes(deal.tickmarkStatus)
            ? 'bg-purple-50 border-purple-300 text-purple-700'
            : 'bg-gray-50 border-gray-200 text-gray-500'}`}>
          <span className="w-4 h-4 rounded-full bg-current flex items-center justify-center">
            <span className="text-[9px] text-white">2</span>
          </span>
          Chuyển KSNB
        </div>
        <div className="text-gray-300">→</div>
        {/* Step 3 */}
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${
          deal.tickmarkStatus === 'KSNB_APPROVED'
            ? 'bg-green-50 border-green-300 text-green-700'
            : deal.tickmarkStatus === 'KSNB_REJECTED'
            ? 'bg-red-50 border-red-300 text-red-700'
            : 'bg-gray-50 border-gray-200 text-gray-500'}`}>
          <span className="w-4 h-4 rounded-full bg-current flex items-center justify-center">
            <span className="text-[9px] text-white">3</span>
          </span>
          KSNB kết luận
        </div>

        <div className="ml-auto flex items-center gap-2">
          <Tag color={
            deal.tickmarkStatus === 'KSNB_APPROVED' ? 'success' :
            deal.tickmarkStatus === 'KSNB_REJECTED' ? 'error' :
            deal.tickmarkStatus === 'SUBMITTED_TO_KSNB' ? 'purple' :
            deal.tickmarkStatus === 'QLGD_CHECKED' ? 'blue' : 'default'
          }>
            {tickmarkLabel(deal.tickmarkStatus)}
          </Tag>

          {canQLGDCheck && (
            <Button size="small" type="primary" icon={<FileDoneOutlined />}
              className="bg-pvi-600 border-pvi-600 hover:bg-pvi-600/90"
              onClick={() => onAction('qlgd_check')}>
              QLGD xác nhận
            </Button>
          )}
          {canSubmitKSNB && (
            <Button size="small" type="primary" icon={<SendOutlined />}
              className="bg-purple-600 border-purple-600 hover:bg-purple-700"
              onClick={() => onAction('submit_ksnb')}>
              Gửi KSNB
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── KSNB Log timeline ────────────────────────────────────────────────────

function KSNBTimeline({ deal }: { deal: DealChecklist }) {
  if (!deal.ksnbLog.length) {
    return <div className="text-sm text-gray-400 italic py-3">Chưa có hoạt động nào.</div>;
  }
  return (
    <Timeline
      items={deal.ksnbLog.map(log => ({
        color: ksnbActionColor(log.action),
        children: (
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold" style={{ color: ksnbActionColor(log.action) }}>
                {ksnbActionLabel(log.action)}
              </span>
              <span className="text-xs text-gray-500">— {log.actor}</span>
              <span className="text-xs text-gray-400">{new Date(log.timestamp).toLocaleString('vi-VN')}</span>
            </div>
            {log.comment && <p className="text-xs text-gray-600 mt-0.5 italic">"{log.comment}"</p>}
          </div>
        ),
      }))}
    />
  );
}

// ─── Main component ────────────────────────────────────────────────────────

export default function DealChecklistPage() {
  const [search, setSearch] = useState('');
  const [filterFund, setFilterFund] = useState('ALL');
  const [filterType, setFilterType] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [selected, setSelected] = useState<DealChecklist>(MOCK_DEAL_CHECKLISTS[0]);
  const [previewItem, setPreviewItem] = useState<ChecklistItem | null>(null);
  const [ksnbModal, setKsnbModal] = useState(false);
  const [ksnbForm] = Form.useForm();
  const [deals, setDeals] = useState(MOCK_DEAL_CHECKLISTS);

  const filtered = useMemo(() => deals.filter(d => {
    const q = search.toLowerCase();
    const matchQ = !q || d.dealCode.toLowerCase().includes(q) || d.assetCode.toLowerCase().includes(q) || d.counterparty.toLowerCase().includes(q);
    const matchFund = filterFund === 'ALL' || d.fundId === filterFund;
    const matchType = filterType === 'ALL' || d.dealType === filterType;
    const matchStatus = filterStatus === 'ALL' || d.overallStatus === filterStatus;
    return matchQ && matchFund && matchType && matchStatus;
  }), [deals, search, filterFund, filterType, filterStatus]);

  const grouped = useMemo(() => {
    const g: Record<string, ChecklistItem[]> = {};
    for (const item of selected.checklistItems) {
      (g[item.sectionCode] ??= []).push(item);
    }
    return g;
  }, [selected]);

  const completionPct = useMemo(() => {
    const total = selected.checklistItems.length;
    const done = selected.checklistItems.filter(i => i.status !== 'MISSING').length;
    return total ? Math.round((done / total) * 100) : 0;
  }, [selected]);

  function handleTickmarkAction(action: string) {
    if (action === 'qlgd_check') {
      setDeals(prev => prev.map(d => d.id === selected.id
        ? { ...d, tickmarkStatus: 'QLGD_CHECKED' as const, qlgdSignedAt: new Date().toISOString(), qlgdSignedBy: 'Bạn (QLGD)' }
        : d));
      setSelected(prev => ({ ...prev, tickmarkStatus: 'QLGD_CHECKED', qlgdSignedAt: new Date().toISOString(), qlgdSignedBy: 'Bạn (QLGD)' }));
      message.success('QLGD đã xác nhận hồ sơ.');
    } else if (action === 'submit_ksnb') {
      setKsnbModal(true);
    }
  }

  function handleKSNBSubmit() {
    const values = ksnbForm.getFieldsValue();
    const now = new Date().toISOString();
    const newLog = { timestamp: now, actor: 'Bạn (QLGD)', action: 'SUBMITTED' as const, comment: values.comment };
    const updated = {
      ...selected,
      tickmarkStatus: 'SUBMITTED_TO_KSNB' as const,
      overallStatus: 'KSNB_REVIEWING' as const,
      ksnbLog: [...selected.ksnbLog, newLog],
    };
    setDeals(prev => prev.map(d => d.id === selected.id ? updated : d));
    setSelected(updated);
    setKsnbModal(false);
    ksnbForm.resetFields();
    message.success('Hồ sơ đã được gửi lên KSNB.');
  }

  return (
    <div className="flex h-full">
      {/* ─── Left panel: Deal list ──────────────────────────────────────── */}
      <div className="w-72 shrink-0 border-r border-gray-200 flex flex-col bg-gray-50">
        <div className="p-3 border-b border-gray-200 space-y-2">
          <Input
            placeholder="Tìm deal..."
            prefix={<SearchOutlined className="text-gray-400" />}
            value={search}
            onChange={e => setSearch(e.target.value)}
            size="small"
            allowClear
          />
          <div className="flex gap-1">
            <Select value={filterFund} size="small" className="flex-1" onChange={setFilterFund}>
              <Option value="ALL">Tất cả quỹ</Option>
              <Option value="PIF">PIF</Option>
              <Option value="POF">POF</Option>
              <Option value="GTF">GTF</Option>
            </Select>
            <Select value={filterType} size="small" className="flex-1" onChange={setFilterType}>
              <Option value="ALL">Tất cả loại</Option>
              <Option value="BOND_OUTRIGHT">Outright</Option>
              <Option value="BOND_REPO">Repo</Option>
              <Option value="CCTG">CCTG</Option>
              <Option value="STOCK">Cổ phiếu</Option>
            </Select>
          </div>
          <Select value={filterStatus} size="small" className="w-full" onChange={setFilterStatus}>
            <Option value="ALL">Tất cả trạng thái</Option>
            <Option value="PENDING">Chờ xử lý</Option>
            <Option value="IN_PROGRESS">Đang lập</Option>
            <Option value="KSNB_REVIEWING">KSNB đang xét</Option>
            <Option value="COMPLETED">Hoàn thành</Option>
          </Select>
        </div>

        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 && (
            <div className="text-center text-sm text-gray-400 py-6">Không có deal nào</div>
          )}
          {filtered.map(deal => {
            const isActive = selected?.id === deal.id;
            const missing = deal.checklistItems.filter(i => i.status === 'MISSING').length;
            return (
              <div key={deal.id}
                onClick={() => setSelected(deal)}
                className={`p-3 border-b border-gray-100 cursor-pointer transition-colors ${isActive ? 'bg-pvi-600/10 border-l-2 border-l-pvi-600' : 'hover:bg-gray-100'}`}>
                <div className="flex items-start justify-between gap-1">
                  <div>
                    <div className="text-xs font-bold text-gray-700">{deal.dealCode}</div>
                    <div className="text-xs text-pvi-600 font-semibold">{deal.assetCode}</div>
                    <div className="text-[11px] text-gray-500 truncate max-w-[170px]">{deal.counterparty}</div>
                  </div>
                  <div className="text-right">
                    <Tag color={overallColor(deal.overallStatus)} className="text-[10px] px-1">
                      {overallLabel(deal.overallStatus)}
                    </Tag>
                    <div className="text-[11px] text-gray-500 mt-0.5">{fmt(deal.dealValue)}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <Tag color="blue" className="text-[10px] px-1">{dealTypeLabel(deal.dealType)}</Tag>
                  <Tag color="default" className="text-[10px] px-1">{deal.fundId}</Tag>
                  {missing > 0 && <Badge count={missing} size="small" color="red" />}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ─── Right panel: Checklist detail ───────────────────────────────── */}
      <div className="flex-1 overflow-y-auto">
        {selected ? (
          <div className="p-5">
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-pvi-600">{selected.dealCode} — {selected.assetCode}</h2>
                <div className="text-sm text-gray-500">{selected.counterparty} | {dealTypeLabel(selected.dealType)} | {selected.fundId} | {fmt(selected.dealValue)}</div>
                <div className="text-xs text-gray-400 mt-0.5">Tạo lúc {new Date(selected.createdAt).toLocaleString('vi-VN')}</div>
              </div>
              <div className="text-right">
                <Tag color={overallColor(selected.overallStatus)} className="text-xs">{overallLabel(selected.overallStatus)}</Tag>
                <div className="text-xs text-gray-500 mt-1">
                  Hồ sơ: <span className={completionPct === 100 ? 'text-green-600 font-bold' : 'text-orange-500 font-bold'}>{completionPct}%</span> hoàn chỉnh
                </div>
              </div>
            </div>

            {/* Checklist */}
            <div className="bg-gray-50 rounded-xl p-4">
              {Object.entries(grouped).map(([code, items]) => (
                <SectionGroup key={code} code={code} items={items} onPreview={setPreviewItem} />
              ))}
            </div>

            {/* Tickmark workflow */}
            <div className="bg-white rounded-xl border border-gray-200 p-4 mt-4">
              <TickmarkBar deal={selected} onAction={handleTickmarkAction} />
            </div>

            {/* KSNB Log */}
            <div className="bg-white rounded-xl border border-gray-200 p-4 mt-4">
              <div className="text-xs font-semibold text-gray-500 uppercase mb-3">Lịch sử KSNB</div>
              {selected.qlgdSignedAt && (
                <div className="text-xs text-gray-500 mb-2">
                  QLGD xác nhận: <span className="font-medium text-blue-600">{selected.qlgdSignedBy}</span> lúc {new Date(selected.qlgdSignedAt).toLocaleString('vi-VN')}
                </div>
              )}
              {selected.ksnbReviewedAt && (
                <div className="text-xs text-gray-500 mb-2">
                  KSNB kết luận: <span className="font-medium text-green-700">{selected.ksnbReviewedBy}</span> — {selected.ksnbConclusion}
                </div>
              )}
              <KSNBTimeline deal={selected} />
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            Chọn một deal để xem checklist
          </div>
        )}
      </div>

      {/* ─── Modal: Submit to KSNB ─────────────────────────────────────── */}
      <Modal
        open={ksnbModal}
        title="Gửi hồ sơ lên KSNB"
        onOk={() => ksnbForm.submit()}
        onCancel={() => setKsnbModal(false)}
        okText="Gửi"
        cancelText="Hủy"
        okButtonProps={{ className: 'bg-purple-600 border-purple-600' }}
      >
        <Divider className="my-2" />
        <p className="text-sm text-gray-600 mb-3">
          Bạn đang gửi checklist <strong>{selected?.dealCode}</strong> lên KSNB để thẩm tra.
          Hành động này sẽ được ghi vào nhật ký kiểm soát.
        </p>
        <Form form={ksnbForm} layout="vertical" onFinish={handleKSNBSubmit}>
          <Form.Item name="comment" label="Ghi chú gửi KSNB">
            <Input.TextArea rows={3} placeholder="Nhập ghi chú nếu cần..." />
          </Form.Item>
        </Form>
      </Modal>

      {/* ─── Modal: File preview ──────────────────────────────────────── */}
      <Modal
        open={!!previewItem}
        title={previewItem?.uploadedFile?.name ?? 'Xem file'}
        onCancel={() => setPreviewItem(null)}
        footer={null}
        width={640}
      >
        {previewItem?.uploadedFile && (
          <div className="text-center py-8 text-gray-500">
            <PaperClipOutlined className="text-4xl mb-3 text-gray-400 block mx-auto" />
            <p className="font-medium">{previewItem.uploadedFile.name}</p>
            <p className="text-sm text-gray-400">{(previewItem.uploadedFile.size / 1024).toFixed(0)} KB</p>
            <p className="text-sm text-gray-400 mt-1">
              Tải lên lúc {new Date(previewItem.uploadedFile.uploadedAt).toLocaleString('vi-VN')}
            </p>
            <Button type="primary" className="mt-4 bg-pvi-600 border-pvi-600" href={previewItem.uploadedFile.url}>
              Tải xuống
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
