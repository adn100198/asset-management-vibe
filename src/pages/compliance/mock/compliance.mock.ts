// ─── PVI AM Compliance Module — Mock Data ─────────────────────────────────────

export type AlertSeverity = 'BLOCK' | 'WARNING' | 'INFO';
export type AlertStatus = 'OPEN' | 'ACKNOWLEDGED' | 'RESOLVED';
export type RuleGroup = 'TT98_136' | 'INTERNAL' | 'GHRR' | 'SYSTEM';

export interface MockComplianceAlert {
  id: string;
  ruleCode: string;
  ruleName: string;
  ruleGroup: RuleGroup;
  fundId: string;
  severity: AlertSeverity;
  status: AlertStatus;
  currentValue: number;
  limitValue: number;
  unit: string; // '%' | 'lô' | 'tỷ'
  description: string;
  legalRef: string;
  triggeredAt: string;
  acknowledgedBy: string | null;
  acknowledgedAt: string | null;
  history: { date: string; value: number }[];
}

export interface MockComplianceRule {
  code: string;
  name: string;
  group: RuleGroup;
  limitType: 'MAX' | 'MIN';
  limitValue: number;
  unit: string;
  legalRef: string;
  description: string;
  autoCheck: boolean;
  enabled: boolean;
  lastTriggered: string | null;
}

export interface MockLegalDoc {
  id: string;
  title: string;
  docNo: string;
  issuer: string;
  issuedDate: string;
  effectiveDate: string;
  category: 'DECREE' | 'CIRCULAR' | 'DECISION' | 'INTERNAL_POLICY' | 'FUND_CHARTER';
  status: 'ACTIVE' | 'SUPERSEDED' | 'PENDING_REVIEW';
  relatedRules: string[];
  fileUrl: string;
  summary: string;
}

const genHistory = (baseVal: number, limit: number, days = 30) =>
  Array.from({ length: days }, (_, i) => {
    const d = new Date(2026, 2, 2 + i);
    return { date: `${d.getDate()}/${d.getMonth() + 1}`, value: +(baseVal + (Math.random() - 0.3) * limit * 0.05).toFixed(2) };
  });

export const MOCK_COMPLIANCE_ALERTS: MockComplianceAlert[] = [
  {
    id: 'alert-001', ruleCode: 'TT98-20', ruleName: 'Kiểm soát 20% NAV / tổ chức phát hành',
    ruleGroup: 'TT98_136', fundId: 'PIF', severity: 'BLOCK', status: 'OPEN',
    currentValue: 22.1, limitValue: 20.0, unit: '%',
    description: 'Tỷ lệ đầu tư vào Vietcombank (VCB) vượt hạn mức 20% NAV theo TT98/2020/TT-BTC điều 20.',
    legalRef: 'TT98/2020/TT-BTC, Điều 20, Khoản 1',
    triggeredAt: '2026-04-01T09:15:00', acknowledgedBy: null, acknowledgedAt: null,
    history: genHistory(20.1, 20, 30),
  },
  {
    id: 'alert-002', ruleCode: 'TT98-10', ruleName: 'Kiểm soát 10% chứng khoán lưu hành',
    ruleGroup: 'TT98_136', fundId: 'PIF', severity: 'WARNING', status: 'ACKNOWLEDGED',
    currentValue: 9.2, limitValue: 10.0, unit: '%',
    description: 'Tỷ lệ nắm giữ TCB tiếp cận hạn mức 10% tổng chứng khoán lưu hành. Cần theo dõi.',
    legalRef: 'TT98/2020/TT-BTC, Điều 10',
    triggeredAt: '2026-03-31T14:30:00', acknowledgedBy: 'Lê Văn GSTT', acknowledgedAt: '2026-03-31T15:00:00',
    history: genHistory(8.8, 10, 30),
  },
  {
    id: 'alert-003', ruleCode: 'TT136-25', ruleName: 'Tối đa 25% vào trái phiếu chưa niêm yết',
    ruleGroup: 'TT98_136', fundId: 'PIF', severity: 'WARNING', status: 'OPEN',
    currentValue: 23.4, limitValue: 25.0, unit: '%',
    description: 'Tỷ lệ trái phiếu OTC trong danh mục đang tiến gần hạn mức 25%. Cần điều chỉnh kế hoạch mua mới.',
    legalRef: 'TT136/2020/TT-BTC, Điều 25, Khoản 2',
    triggeredAt: '2026-04-02T08:00:00', acknowledgedBy: null, acknowledgedAt: null,
    history: genHistory(22.0, 25, 30),
  },
  {
    id: 'alert-004', ruleCode: 'INTERNAL-NVL', ruleName: 'Hạn mức tập trung BĐS (5%)',
    ruleGroup: 'INTERNAL', fundId: 'GTF', severity: 'BLOCK', status: 'OPEN',
    currentValue: 5.8, limitValue: 5.0, unit: '%',
    description: 'Tỷ lệ trái phiếu BĐS trong GTF vượt hạn mức nội bộ 5% do hệ số giảm giá NVL.',
    legalRef: 'Chính sách quản lý rủi ro PVI AM v2.1, Phụ lục B',
    triggeredAt: '2026-04-01T10:00:00', acknowledgedBy: null, acknowledgedAt: null,
    history: genHistory(4.8, 5, 30),
  },
  {
    id: 'alert-005', ruleCode: 'GHRR-DURATION', ruleName: 'Duration tối đa 3.5 năm (GHRR)',
    ruleGroup: 'GHRR', fundId: 'PIF', severity: 'WARNING', status: 'RESOLVED',
    currentValue: 3.2, limitValue: 3.5, unit: 'năm',
    description: 'Duration danh mục tiếp cận hạn mức theo điều kiện bảo lãnh GHRR.',
    legalRef: 'Hợp đồng GHRR-2024-001, Điều khoản 5.2',
    triggeredAt: '2026-03-20T09:00:00', acknowledgedBy: 'Trần Thị IC', acknowledgedAt: '2026-03-20T10:00:00',
    history: genHistory(3.0, 3.5, 30),
  },
  {
    id: 'alert-006', ruleCode: 'TT98-CASH', ruleName: 'Thanh khoản tối thiểu 5% NAV tiền mặt',
    ruleGroup: 'TT98_136', fundId: 'POF', severity: 'WARNING', status: 'OPEN',
    currentValue: 4.2, limitValue: 5.0, unit: '%',
    description: 'Tỷ lệ tiền mặt và tương đương tiền mặt trong POF xuống dưới 5% NAV.',
    legalRef: 'TT98/2020/TT-BTC, Điều 32',
    triggeredAt: '2026-04-02T07:30:00', acknowledgedBy: null, acknowledgedAt: null,
    history: genHistory(5.5, 5, 30),
  },
];

export const MOCK_COMPLIANCE_RULES: MockComplianceRule[] = [
  { code: 'TT98-20', name: 'Hạn mức 20% NAV/tổ chức', group: 'TT98_136', limitType: 'MAX', limitValue: 20, unit: '%', legalRef: 'TT98, Điều 20', description: 'Không được đầu tư quá 20% NAV vào một tổ chức phát hành.', autoCheck: true, enabled: true, lastTriggered: '2026-04-01' },
  { code: 'TT98-10', name: 'Tối đa 10% CK lưu hành', group: 'TT98_136', limitType: 'MAX', limitValue: 10, unit: '%', legalRef: 'TT98, Điều 10', description: 'Không được nắm giữ quá 10% tổng CK lưu hành của một tổ chức phát hành.', autoCheck: true, enabled: true, lastTriggered: '2026-03-31' },
  { code: 'TT136-25', name: 'TP chưa niêm yết tối đa 25%', group: 'TT98_136', limitType: 'MAX', limitValue: 25, unit: '%', legalRef: 'TT136, Điều 25', description: 'Tổng TP chưa niêm yết không vượt 25% NAV.', autoCheck: true, enabled: true, lastTriggered: '2026-04-02' },
  { code: 'TT98-CASH', name: 'Thanh khoản tối thiểu 5%', group: 'TT98_136', limitType: 'MIN', limitValue: 5, unit: '%', legalRef: 'TT98, Điều 32', description: 'Duy trì tối thiểu 5% NAV ở dạng tiền mặt hoặc tương đương.', autoCheck: true, enabled: true, lastTriggered: '2026-04-02' },
  { code: 'TT98-49', name: 'Nhóm a,b tối đa 49%', group: 'TT98_136', limitType: 'MAX', limitValue: 49, unit: '%', legalRef: 'TT98, Điều 49', description: 'Tổng tài sản nhóm a,b tối đa 49% NAV.', autoCheck: true, enabled: true, lastTriggered: null },
  { code: 'INTERNAL-NVL', name: 'BĐS corporate bond max 5%', group: 'INTERNAL', limitType: 'MAX', limitValue: 5, unit: '%', legalRef: 'Chính sách QLRR PVI AM v2.1', description: 'Hạn mức nội bộ đối với TP BĐS doanh nghiệp.', autoCheck: true, enabled: true, lastTriggered: '2026-04-01' },
  { code: 'GHRR-DURATION', name: 'Duration TB tối đa 3.5 năm', group: 'GHRR', limitType: 'MAX', limitValue: 3.5, unit: 'năm', legalRef: 'Hợp đồng GHRR-2024-001', description: 'Duration trung bình của toàn danh mục không vượt 3.5 năm theo điều kiện GHRR.', autoCheck: true, enabled: true, lastTriggered: '2026-03-20' },
  { code: 'GHRR-EQUITY', name: 'Cổ phiếu tối đa 15% (GHRR)', group: 'GHRR', limitType: 'MAX', limitValue: 15, unit: '%', legalRef: 'Hợp đồng GHRR-2024-001', description: 'Tỷ lệ cổ phiếu trong danh mục bảo đảm GHRR.', autoCheck: true, enabled: true, lastTriggered: null },
  { code: 'SYSTEM-NAV-DELTA', name: 'NAV biến động bất thường >5%/ngày', group: 'SYSTEM', limitType: 'MAX', limitValue: 5, unit: '%', legalRef: 'Quy trình vận hành nội bộ', description: 'Cảnh báo khi NAV biến động quá 5% trong 1 ngày, cần kiểm tra nguồn giá.', autoCheck: true, enabled: true, lastTriggered: null },
];

export const MOCK_LEGAL_DOCS: MockLegalDoc[] = [
  { id: 'doc-001', title: 'Thông tư về tổ chức và hoạt động công ty quản lý quỹ', docNo: 'TT98/2020/TT-BTC', issuer: 'Bộ Tài chính', issuedDate: '2020-11-16', effectiveDate: '2021-01-15', category: 'CIRCULAR', status: 'ACTIVE', relatedRules: ['TT98-20', 'TT98-10', 'TT98-49', 'TT98-CASH'], fileUrl: '#', summary: 'Quy định về tổ chức hoạt động, quản lý danh mục và các hạn mức đầu tư cho công ty quản lý quỹ.' },
  { id: 'doc-002', title: 'Thông tư hướng dẫn hoạt động đầu tư của doanh nghiệp bảo hiểm', docNo: 'TT136/2020/TT-BTC', issuer: 'Bộ Tài chính', issuedDate: '2020-12-30', effectiveDate: '2021-03-01', category: 'CIRCULAR', status: 'ACTIVE', relatedRules: ['TT136-25'], fileUrl: '#', summary: 'Hướng dẫn chi tiết về các loại tài sản, hạn mức và phân loại trong hoạt động đầu tư bảo hiểm.' },
  { id: 'doc-003', title: 'Điều lệ Quỹ Đầu Tư PVI (PIF)', docNo: 'PVI-PIF-CHARTER-2024', issuer: 'PVI AM', issuedDate: '2024-01-01', effectiveDate: '2024-01-01', category: 'FUND_CHARTER', status: 'ACTIVE', relatedRules: [], fileUrl: '#', summary: 'Điều lệ hoạt động Quỹ PIF: mục tiêu đầu tư, chiến lược, cơ cấu tổ chức, quy trình phân phối lợi nhuận.' },
  { id: 'doc-004', title: 'Chính sách quản lý rủi ro PVI AM', docNo: 'PVIAM-RISK-POLICY-2.1', issuer: 'PVI AM', issuedDate: '2023-07-01', effectiveDate: '2023-07-15', category: 'INTERNAL_POLICY', status: 'ACTIVE', relatedRules: ['INTERNAL-NVL'], fileUrl: '#', summary: 'Hạn mức nội bộ, phương pháp đo lường rủi ro và thẩm quyền phê duyệt ngoại lệ.' },
  { id: 'doc-005', title: 'Hợp đồng bảo lãnh GHRR 2024', docNo: 'GHRR-2024-001', issuer: 'Cục Quản lý Dự trữ', issuedDate: '2024-03-01', effectiveDate: '2024-04-01', category: 'DECISION', status: 'ACTIVE', relatedRules: ['GHRR-DURATION', 'GHRR-EQUITY'], fileUrl: '#', summary: 'Điều kiện và hạn mức đầu tư áp dụng cho các quỹ nhận bảo lãnh theo chương trình GHRR.' },
  { id: 'doc-006', title: 'Thông tư cũ (đã thay thế)', docNo: 'TT202/2012/TT-BTC', issuer: 'Bộ Tài chính', issuedDate: '2012-11-20', effectiveDate: '2013-01-01', category: 'CIRCULAR', status: 'SUPERSEDED', relatedRules: [], fileUrl: '#', summary: 'Đã bị thay thế bởi TT98/2020.' },
];

// ── Early Warning thresholds ───────────────────────────────────────────────────
export const EARLY_WARNING_RULES = MOCK_COMPLIANCE_RULES.filter(r => r.autoCheck && r.enabled).map(r => {
  const alert = MOCK_COMPLIANCE_ALERTS.find(a => a.ruleCode === r.code);
  const currentValue = alert?.currentValue ?? r.limitValue * (0.6 + Math.random() * 0.35);
  const pct = r.limitType === 'MAX' ? (currentValue / r.limitValue) * 100 : (r.limitValue / currentValue) * 100;
  return { ...r, currentValue: +currentValue.toFixed(2), pct: +pct.toFixed(1), severity: alert?.severity ?? (pct >= 100 ? 'BLOCK' : pct >= 90 ? 'WARNING' : 'INFO') as AlertSeverity };
});
