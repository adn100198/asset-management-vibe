export interface Shareholder {
  id: string;
  fundId: string;
  importMonth: string;          // "2026-03"
  shareholderId: string;        // Mã cổ đông
  shareholderName: string;
  shareholderType: 'INDIVIDUAL' | 'ORGANIZATION';
  idNumber: string;             // CCCD / Mã số thuế
  address: string;
  unitsHeld: number;            // Số CCQ đang nắm giữ
  ownershipPercent: number;     // % sở hữu
  navValue: number;             // Giá trị theo NAV
  subscriptionDate: string;     // Ngày đăng ký đầu tiên
  status: 'ACTIVE' | 'REDEEMED' | 'PARTIAL_REDEEM';
}

export interface ImportError {
  row: number;
  field: string;
  message: string;
  severity: 'ERROR' | 'WARNING';
}

export interface ShareholderImportRecord {
  id: string;
  fundId: string;
  importMonth: string;
  importedAt: string;
  importedBy: string;
  totalShareholders: number;
  totalUnits: number;
  totalNAV: number;
  status: 'PENDING' | 'VALIDATED' | 'CONFIRMED';
  errors: ImportError[];
}
