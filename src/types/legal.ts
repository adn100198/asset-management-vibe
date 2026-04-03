export type DealType = 'BOND_OUTRIGHT' | 'BOND_REPO' | 'CCTG' | 'STOCK';
export type ChecklistStatus = 'PENDING' | 'IN_PROGRESS' | 'SUBMITTED_KSNB' | 'KSNB_REVIEWING' | 'COMPLETED' | 'REJECTED';
export type TickmarkStatus = 'NOT_STARTED' | 'QLGD_CHECKED' | 'SUBMITTED_TO_KSNB' | 'KSNB_APPROVED' | 'KSNB_REJECTED';

export interface Attachment {
  id: string;
  name: string;
  url: string;
  size: number;
  uploadedAt: string;
}

export interface ChecklistItem {
  id: string;
  sectionCode: string;
  itemCode: string;
  documentName: string;
  isMandatory: boolean;
  responsibleRole: string;
  approvalStep: number;
  status: 'MISSING' | 'UPLOADED' | 'VERIFIED';
  uploadedFile?: Attachment;
  uploadedAt?: string;
  uploadedBy?: string;
  note?: string;
}

export interface KSNBLog {
  timestamp: string;
  actor: string;
  action: 'SUBMITTED' | 'REVIEWED' | 'APPROVED' | 'REJECTED' | 'REQUESTED_REVISION';
  comment?: string;
}

export interface DealChecklist {
  id: string;
  dealId: string;
  dealType: DealType;
  dealCode: string;
  assetCode: string;
  fundId: string;
  counterparty: string;
  dealValue: number;
  checklistItems: ChecklistItem[];
  tickmarkStatus: TickmarkStatus;
  qlgdSignedAt?: string;
  qlgdSignedBy?: string;
  ksnbReviewedAt?: string;
  ksnbReviewedBy?: string;
  ksnbConclusion?: string;
  ksnbLog: KSNBLog[];
  overallStatus: ChecklistStatus;
  createdAt: string;
}

export interface CBTTChecklistItem {
  order: number;
  description: string;
  legalClause: string;
  legalUrl?: string;
  isMandatory: boolean;
}

export interface CBTTObligation {
  id: string;
  eventType: string;
  eventCategory: 'PERSONNEL' | 'OWNERSHIP' | 'NAV' | 'FINANCIAL' | 'FUND_OPERATIONS';
  deadline: string;
  recipients: string[];
  formTemplate: string;
  legalReference: string;
  legalReferenceUrl?: string;
  legalArticleText?: string;
  checklistItems: CBTTChecklistItem[];
  isActive: boolean;
}

export interface CBTTEvent {
  id: string;
  obligationId: string;
  eventType: string;
  fundId: string;
  triggeredAt: string;
  triggerSource: 'AUTO' | 'MANUAL';
  triggerDetail: string;
  deadline: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'SUBMITTED' | 'OVERDUE';
  assignedTo: string;
  completedAt?: string;
  submittedDocuments: Attachment[];
}

export interface RegulatoryReport {
  id: string;
  templateCode: string;
  templateName: string;
  fundId: string;
  period: string;
  generatedAt: string;
  generatedBy: string;
  status: 'DRAFT' | 'FINALIZED';
  fileUrl?: string;
}

export interface ComplianceCalendarEvent {
  id: string;
  title: string;
  date: string;
  type: 'REPORT' | 'COUPON' | 'CBTT' | 'INTERNAL';
  fundId?: string;
  description?: string;
}
