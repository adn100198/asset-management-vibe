import { useLocation, useNavigate } from 'react-router-dom';
import DealChecklistPage from './DealChecklistPage';
import CBTTManagementPage from './CBTTManagementPage';

const SUB_TABS = [
  { key: 'deal-checklist', label: 'Kiểm tra hồ sơ giao dịch', path: '/legal/deal-checklist' },
  { key: 'cbtt',           label: 'CBTT & Báo cáo',             path: '/legal/cbtt' },
];

export default function LegalIndexPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const active = ((): string => {
    if (location.pathname.includes('cbtt')) return 'cbtt';
    return 'deal-checklist';
  })();

  return (
    <div className="flex flex-col h-full">
      {/* Top tab bar */}
      <div className="flex items-center gap-0 border-b border-gray-200 bg-white px-4 shrink-0">
        {SUB_TABS.map(tab => (
          <button
            key={tab.key}
            onClick={() => navigate(tab.path)}
            className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
              active === tab.key
                ? 'border-pvi-600 text-pvi-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-5">
        {active === 'deal-checklist' && <DealChecklistPage />}
        {active === 'cbtt'           && <CBTTManagementPage />}
      </div>
    </div>
  );
}
