import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type PVIRole = 'pm' | 'ic' | 'gstt' | 'operations' | 'accounting' | 'admin';

export const PVI_ROLE_LABELS: Record<PVIRole, string> = {
  pm: 'Portfolio Manager',
  ic: 'Investment Committee',
  gstt: 'Giám sát tuân thủ',
  operations: 'Bộ phận Giao dịch',
  accounting: 'Kế toán',
  admin: 'Quản trị viên',
};

const PERMISSION_MAP: Record<string, PVIRole[]> = {
  create_investment_plan: ['pm', 'admin'],
  submit_investment_plan: ['pm', 'admin'],
  approve_investment_plan: ['ic', 'gstt', 'admin'],
  reject_investment_plan: ['ic', 'gstt', 'admin'],
  transfer_to_oms: ['pm', 'admin'],
  execute_order: ['operations', 'admin'],
  confirm_nav: ['accounting', 'admin'],
  view_compliance: ['pm', 'ic', 'gstt', 'operations', 'accounting', 'admin'],
  manage_compliance_rules: ['admin', 'gstt'],
  manage_market_prices: ['operations', 'accounting', 'admin'],
  manage_fee_params: ['accounting', 'admin'],
  manage_bank_rates: ['accounting', 'admin'],
  view_reports: ['pm', 'ic', 'gstt', 'operations', 'accounting', 'admin'],
  manage_fund_config: ['admin'],
  view_audit_trail: ['admin', 'gstt'],
  acknowledge_alert: ['gstt', 'admin'],
};

interface PermissionState {
  currentRole: PVIRole;
  setRole: (role: PVIRole) => void;
  can: (action: string) => boolean;
}

export const usePermissionStore = create<PermissionState>()(
  persist(
    (set, get) => ({
      currentRole: 'pm',
      setRole: (role) => set({ currentRole: role }),
      can: (action: string) => {
        const allowed = PERMISSION_MAP[action];
        return allowed ? allowed.includes(get().currentRole) : false;
      },
    }),
    { name: 'pvi-am-role' }
  )
);
