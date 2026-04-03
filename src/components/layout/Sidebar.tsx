import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  ClipboardList,
  ShieldAlert,
  Calculator,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Scale,
  History,
  Settings,
  FlaskConical,
  Users,
  Gavel,
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { useUIStore } from '../../store/ui.store';

// ─── Nav links ────────────────────────────────────────────────────────────────

const NAV_SECTIONS = [
  {
    label: 'Tổng quan',
    items: [
      { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    ],
  },
  {
    label: 'Quản lý Đầu tư',
    items: [
      { to: '/portfolio',   icon: Briefcase,     label: 'Danh mục' },
      { to: '/orders',      icon: ClipboardList, label: 'Lệnh & Giao dịch' },
      { to: '/compliance',  icon: Scale,         label: 'Tuân thủ & RRTT' },
      { to: '/simulation',  icon: FlaskConical,  label: 'Mô phỏng' },
    ],
  },
  {
    label: 'Back Office',
    items: [
      { to: '/fund-accounting',  icon: Calculator, label: 'Kế toán Quỹ' },
      { to: '/shareholders',     icon: Users,      label: 'Cổ đông' },
    ],
  },
  {
    label: 'Pháp lý',
    items: [
      { to: '/legal', icon: Gavel, label: 'Pháp lý & CBTT' },
    ],
  },
  {
    label: 'Cài đặt',
    items: [
      { to: '/settings/fund-config',  icon: Settings, label: 'Cấu hình Quỹ' },
      { to: '/settings/audit-trail',  icon: History,  label: 'Nhật ký Kiểm toán' },
    ],
  },
];

// ─── Component ────────────────────────────────────────────────────────────────

export default function Sidebar() {
  const { sidebarCollapsed, toggleSidebar } = useUIStore();
  const { pathname } = useLocation();

  return (
    <aside
      className={cn(
          'fixed inset-y-0 left-0 z-30 flex flex-col bg-pvi-600 text-white transition-all duration-300 ease-in-out',
          sidebarCollapsed ? 'w-[64px]' : 'w-64',
        )}
    >
      {/* ── Brand ──────────────────────────────────────────────────────────── */}
      <div
        className={cn(
          'flex h-16 flex-shrink-0 items-center border-b border-pvi-800 px-4',
          sidebarCollapsed ? 'justify-center' : 'gap-3',
        )}
      >
        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-pvired-500">
          <TrendingUp size={16} className="text-white" />
        </div>
        {!sidebarCollapsed && (
          <div className="overflow-hidden">
            <p className="truncate text-sm font-bold leading-none text-white">Alpha Asset</p>
            <p className="mt-0.5 text-[10px] text-slate-400 tracking-wide">MANAGEMENT PORTAL</p>
          </div>
        )}
      </div>

      {/* ── Nav ────────────────────────────────────────────────────────────── */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-6">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label}>
            {!sidebarCollapsed && (
              <p className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-widest text-pvi-300">
                {section.label}
              </p>
            )}
            <div className="space-y-0.5">
              {section.items.map(({ to, icon: Icon, label }) => {
                const active = pathname === to || pathname.startsWith(`${to}/`);
                return (
                  <NavLink
                    key={to}
                    to={to}
                    title={sidebarCollapsed ? label : undefined}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                      active
                        ? 'bg-pvired-500 text-white shadow-sm'
                        : 'text-pvi-100 hover:bg-pvi-700 hover:text-white',
                    )}
                  >
                    <Icon size={17} className="flex-shrink-0" />
                    {!sidebarCollapsed && (
                      <span className="truncate">{label}</span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* ── Collapse toggle ─────────────────────────────────────────────────── */}
      <div className="flex-shrink-0 border-t border-pvi-800 p-3">
        <button
          onClick={toggleSidebar}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="flex w-full items-center justify-center rounded-lg p-2 text-pvi-300 transition-colors hover:bg-pvi-700 hover:text-white"
        >
          {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          {!sidebarCollapsed && (
            <span className="ml-2 text-xs">Collapse</span>
          )}
        </button>
      </div>
    </aside>
  );
}
