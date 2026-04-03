import { Bell, Search, Settings, ChevronDown, X, LogOut, User, Shield, FileText, TrendingUp, ClipboardList, Scale, Calculator, Gavel, FlaskConical, Users } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useState, useRef, useEffect, useMemo } from 'react';
import { Modal, Form, Input, Select, Button, Divider, Avatar, message } from 'antd';
import { useAuthStore } from '../../store/auth.store';
import { getInitials } from '../../utils/format';
import { MaturityAlertDrawer } from '../alerts/MaturityAlertDrawer';
import { MOCK_BONDS } from '../../pages/portfolio/mock/portfolio.mock';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard':             'Dashboard',
  '/portfolio':             'Quản lý Danh mục',
  '/orders':                'Quản lý Lệnh & Giao dịch',
  '/compliance':            'Tuân thủ & Rủi ro',
  '/fund-accounting':                     'Kế toán Quỹ — Back Office',
  '/shareholders/import':   'Import Danh sách Cổ đông',
  '/shareholders':          'Dashboard Cổ đông',
  '/legal/cbtt':            'CBTT & Báo cáo pháp định',
  '/legal':                 'Pháp lý & CBTT',
  '/settings/fund-config':  'Cấu hình Quỹ',
  '/settings/audit-trail':  'Nhật ký Kiểm toán',
};

// ─── Search index ─────────────────────────────────────────────────────────────
const SEARCH_INDEX = [
  { label: 'Dashboard', sublabel: 'Tổng quan hệ thống', path: '/dashboard',            icon: TrendingUp,    group: 'Trang' },
  { label: 'Danh mục đầu tư', sublabel: 'Quản lý danh mục trái phiếu / cổ phiếu', path: '/portfolio',   icon: TrendingUp,    group: 'Trang' },
  { label: 'Lệnh & Giao dịch', sublabel: 'Quản lý lệnh mua bán', path: '/orders',     icon: ClipboardList, group: 'Trang' },
  { label: 'Tuân thủ & Rủi ro', sublabel: 'Compliance dashboard', path: '/compliance', icon: Scale,         group: 'Trang' },
  { label: 'Kế toán Quỹ', sublabel: 'NAV, đối soát NH, quản lý phí', path: '/fund-accounting', icon: Calculator, group: 'Trang' },
  { label: 'Cổ đông', sublabel: 'Dashboard và import danh sách cổ đông', path: '/shareholders', icon: Users, group: 'Trang' },
  { label: 'Pháp lý & CBTT', sublabel: 'Hồ sơ giao dịch, nghĩa vụ CBTT', path: '/legal',      icon: Gavel,         group: 'Trang' },
  { label: 'Kiểm tra hồ sơ giao dịch', sublabel: 'Checklist QLGD → KSNB', path: '/legal/deal-checklist', icon: Gavel, group: 'Trang' },
  { label: 'CBTT & Báo cáo pháp định', sublabel: 'Ma trận, sự kiện, lịch tuân thủ', path: '/legal/cbtt', icon: Gavel, group: 'Trang' },
  { label: 'Mô phỏng', sublabel: 'What-if, stress test, projection', path: '/simulation',       icon: FlaskConical,  group: 'Trang' },
  { label: 'Cấu hình Quỹ', sublabel: 'Cài đặt thông tin quỹ', path: '/settings/fund-config',    icon: Settings,      group: 'Cài đặt' },
  { label: 'Nhật ký Kiểm toán', sublabel: 'Audit trail', path: '/settings/audit-trail',         icon: FileText,      group: 'Cài đặt' },
  ...MOCK_BONDS.slice(0, 8).map(b => ({
    label: b.code,
    sublabel: `${b.issuer} — ${b.bondType} — đáo hạn ${new Date(b.maturityDate).toLocaleDateString('vi-VN')}`,
    path: '/portfolio',
    icon: TrendingUp,
    group: 'Trái phiếu',
  })),
];

// ─── GlobalSearchPanel ────────────────────────────────────────────────────────
function GlobalSearchPanel({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => { inputRef.current?.focus(); }, []);

  // Esc closes
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const results = useMemo(() => {
    if (!query.trim()) return SEARCH_INDEX.slice(0, 6);
    const q = query.toLowerCase();
    return SEARCH_INDEX.filter(
      item => item.label.toLowerCase().includes(q) || item.sublabel.toLowerCase().includes(q)
    ).slice(0, 10);
  }, [query]);

  const groups = useMemo(() => {
    const g: Record<string, typeof results> = {};
    for (const r of results) (g[r.group] ??= []).push(r);
    return Object.entries(g);
  }, [results]);

  function go(path: string) { navigate(path); onClose(); }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />

      {/* Panel */}
      <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-200">
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100">
          <Search size={16} className="text-gray-400 shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Tìm trang, trái phiếu, giao dịch..."
            className="flex-1 text-sm text-gray-700 placeholder:text-gray-400 outline-none bg-transparent"
          />
          {query && (
            <button onClick={() => setQuery('')} className="text-gray-400 hover:text-gray-600">
              <X size={14} />
            </button>
          )}
          <kbd className="text-[10px] font-mono bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded border border-gray-200">Esc</kbd>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto py-2">
          {groups.length === 0 && (
            <div className="text-center text-sm text-gray-400 py-8">Không tìm thấy kết quả</div>
          )}
          {groups.map(([groupName, items]) => (
            <div key={groupName}>
              <div className="px-4 py-1.5 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                {groupName}
              </div>
              {items.map((item, i) => {
                const Icon = item.icon;
                return (
                  <button
                    key={i}
                    onClick={() => go(item.path)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-pvi-600/5 transition-colors text-left group"
                  >
                    <div className="w-7 h-7 rounded-lg bg-pvi-600/10 flex items-center justify-center shrink-0 group-hover:bg-pvi-600/20 transition-colors">
                      <Icon size={13} className="text-pvi-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-800 truncate">{item.label}</div>
                      <div className="text-xs text-gray-400 truncate">{item.sublabel}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {!query && (
          <div className="border-t border-gray-100 px-4 py-2 text-[11px] text-gray-400 flex items-center gap-2">
            <span>Nhấn</span>
            <kbd className="font-mono bg-gray-100 px-1 py-0.5 rounded border border-gray-200">↵</kbd>
            <span>để điều hướng</span>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── ProfileDropdown ──────────────────────────────────────────────────────────
function ProfileDropdown({ onClose }: { onClose: () => void }) {
  const user = useAuthStore(s => s.user);
  const logout = useAuthStore(s => s.logout);
  const navigate = useNavigate();
  const [profileModal, setProfileModal] = useState(false);
  const [form] = Form.useForm();
  const ref = useRef<HTMLDivElement>(null);

  // Click outside closes
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  function handleLogout() {
    logout();
    navigate('/dashboard');
    onClose();
    message.success('Đã đăng xuất.');
  }

  function openProfile() {
    form.setFieldsValue({
      name:  user?.name,
      email: user?.email,
      role:  user?.role,
    });
    setProfileModal(true);
    onClose();
  }

  const ROLE_LABELS: Record<string, string> = {
    admin: 'Quản trị viên',
    portfolio_manager: 'Quản lý danh mục',
    trader: 'Giao dịch viên',
    analyst: 'Phân tích viên',
    compliance: 'Kiểm soát tuân thủ',
  };

  return (
    <>
      <div
        ref={ref}
        className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50"
      >
        {/* User info header */}
        <div className="px-4 py-3 bg-pvi-600/5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-pvired-500 flex items-center justify-center text-sm font-bold text-white shrink-0">
              {user ? getInitials(user.name) : 'U'}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-gray-900 truncate">{user?.name}</div>
              <div className="text-xs text-gray-500 truncate">{user?.email}</div>
              <div className="text-[11px] text-pvi-600 font-medium mt-0.5">
                {ROLE_LABELS[user?.role ?? ''] ?? user?.role}
              </div>
            </div>
          </div>
        </div>

        {/* Menu items */}
        <div className="py-1">
          <button
            onClick={openProfile}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <User size={15} className="text-gray-400" />
            Thông tin cá nhân
          </button>
          <button
            onClick={() => { navigate('/settings/fund-config'); onClose(); }}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Settings size={15} className="text-gray-400" />
            Cài đặt hệ thống
          </button>
          <button
            onClick={() => { navigate('/settings/audit-trail'); onClose(); }}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Shield size={15} className="text-gray-400" />
            Nhật ký kiểm toán
          </button>
        </div>

        <div className="border-t border-gray-100 py-1">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors font-medium"
          >
            <LogOut size={15} />
            Đăng xuất
          </button>
        </div>
      </div>

      {/* Profile modal */}
      <Modal
        open={profileModal}
        title={<div className="flex items-center gap-2"><User size={16} /> Thông tin cá nhân</div>}
        onCancel={() => setProfileModal(false)}
        footer={[
          <Button key="cancel" onClick={() => setProfileModal(false)}>Hủy</Button>,
          <Button
            key="save"
            type="primary"
            className="bg-pvi-600 border-pvi-600"
            onClick={() => {
              message.success('Đã cập nhật thông tin (mock).');
              setProfileModal(false);
            }}
          >
            Lưu thay đổi
          </Button>,
        ]}
        width={480}
      >
        <div className="flex items-center gap-4 py-4 border-b border-gray-100 mb-4">
          <Avatar
            size={64}
            style={{ backgroundColor: '#E32026', fontSize: 22, fontWeight: 700 }}
          >
            {user ? getInitials(user.name) : 'U'}
          </Avatar>
          <div>
            <div className="text-base font-semibold text-gray-900">{user?.name}</div>
            <div className="text-sm text-gray-500">{user?.email}</div>
            <div className="text-xs bg-pvi-600/10 text-pvi-600 px-2 py-0.5 rounded mt-1 inline-block font-medium">
              {ROLE_LABELS[user?.role ?? ''] ?? user?.role}
            </div>
          </div>
        </div>
        <Form form={form} layout="vertical" size="middle">
          <Form.Item name="name" label="Họ và tên">
            <Input />
          </Form.Item>
          <Form.Item name="email" label="Email">
            <Input type="email" />
          </Form.Item>
          <Form.Item name="role" label="Vai trò">
            <Select disabled options={Object.entries(ROLE_LABELS).map(([v, l]) => ({ value: v, label: l }))} />
          </Form.Item>
          <Divider className="my-3" />
          <Form.Item label="Mật khẩu mới" name="newPassword">
            <Input.Password placeholder="Để trống nếu không đổi" />
          </Form.Item>
          <Form.Item label="Xác nhận mật khẩu" name="confirmPassword">
            <Input.Password placeholder="Nhập lại mật khẩu mới" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}

// ─── Topbar ───────────────────────────────────────────────────────────────────
export default function Topbar() {
  const { pathname } = useLocation();
  const user = useAuthStore((s) => s.user);
  const [alertOpen, setAlertOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  // Cmd/Ctrl+K opens search
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(v => !v);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const title = Object.entries(PAGE_TITLES)
    .sort((a, b) => b[0].length - a[0].length)
    .find(([path]) => pathname.startsWith(path))?.[1] ?? 'Alpha Asset';

  const now = new Date();
  const urgentCount = MOCK_BONDS.filter(b => {
    const days = (new Date(b.maturityDate).getTime() - now.getTime()) / 86400000;
    return days >= 0 && days <= 30;
  }).length;

  return (
    <>
      <header className="sticky top-0 z-20 flex h-16 flex-shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6">
        {/* Page title */}
        <div>
          <h1 className="text-base font-semibold text-slate-900">{title}</h1>
          <p className="text-[11px] text-slate-400 mt-0.5 hidden sm:block">
            {new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Search trigger */}
          <button
            onClick={() => setSearchOpen(true)}
            className="relative hidden lg:flex items-center gap-2 h-8 w-56 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-400 hover:border-pvi-400 hover:bg-white transition-colors"
          >
            <Search size={13} />
            <span className="flex-1 text-left text-xs">Tìm kiếm...</span>
            <kbd className="text-[10px] font-mono bg-white text-slate-400 px-1 py-0.5 rounded border border-slate-200">⌘K</kbd>
          </button>

          {/* Mobile search button */}
          <button
            onClick={() => setSearchOpen(true)}
            className="flex lg:hidden h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
          >
            <Search size={17} />
          </button>

          {/* Maturity Alerts Bell */}
          <button
            onClick={() => setAlertOpen(true)}
            className="relative flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
            title="Cảnh báo đáo hạn"
          >
            <Bell size={17} />
            {urgentCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
                {urgentCount}
              </span>
            )}
          </button>

          {/* Divider */}
          <div className="mx-1 h-5 w-px bg-slate-200" />

          {/* User menu */}
          <div className="relative">
            <button
              onClick={() => setProfileOpen(v => !v)}
              className="flex items-center gap-2 rounded-lg px-2 py-1 text-sm hover:bg-slate-50 transition-colors"
            >
              <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-pvired-500 text-[11px] font-bold text-white">
                {user ? getInitials(user.name) : 'U'}
              </div>
              <div className="hidden flex-col text-left md:flex">
                <span className="text-xs font-semibold text-slate-800 leading-none">{user?.name}</span>
                <span className="mt-0.5 text-[10px] text-slate-400 leading-none capitalize">
                  {user?.role.replace('_', ' ')}
                </span>
              </div>
              <ChevronDown size={13} className={`text-slate-400 hidden md:block transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
            </button>

            {profileOpen && <ProfileDropdown onClose={() => setProfileOpen(false)} />}
          </div>
        </div>
      </header>

      {/* Global search */}
      {searchOpen && <GlobalSearchPanel onClose={() => setSearchOpen(false)} />}

      <MaturityAlertDrawer open={alertOpen} onClose={() => setAlertOpen(false)} />
    </>
  );
}

