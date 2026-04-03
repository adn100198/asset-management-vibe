import {
  DollarSign,
  TrendingUp,
  Briefcase,
  ClipboardList,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { StatCard } from '../../components/ui/StatCard';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { PerformanceChart } from './components/PerformanceChart';
import { AllocationChart } from './components/AllocationChart';
import {
  useDashboardStats,
  usePerformanceData,
  useAllocationData,
} from './hooks/useDashboard';
import { useOrders } from '../orders/hooks/useOrders';
import { formatAum, formatCurrency, formatPercent, formatDate } from '../../utils/format';
import { cn } from '../../utils/cn';
import type { Order } from '../../types';

// ─── Recent Orders mini-row ───────────────────────────────────────────────────

const ORDER_STATUS_BADGE = {
  pending:   'warning',
  open:      'info',
  partial:   'purple',
  filled:    'success',
  cancelled: 'outline',
  rejected:  'danger',
} as const;

function OrderRow({ order }: { order: Order }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-slate-50 last:border-0">
      <div className="flex items-center gap-3 min-w-0">
        <span
          className={cn(
            'flex-shrink-0 w-14 text-center text-[10px] font-bold rounded px-1.5 py-0.5 uppercase tracking-wide',
            order.side === 'buy'
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-red-50 text-red-600',
          )}
        >
          {order.side}
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900">{order.symbol}</p>
          <p className="text-xs text-slate-400 truncate">{order.portfolioName}</p>
        </div>
      </div>
      <div className="flex items-center gap-3 flex-shrink-0 ml-2">
        <span className="text-xs font-mono text-slate-500 hidden sm:block">
          {order.quantity.toLocaleString()}
        </span>
        <Badge variant={ORDER_STATUS_BADGE[order.status]} size="xs">
          {order.status}
        </Badge>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { data: stats,       isLoading: statsLoading   } = useDashboardStats();
  const { data: perfData,    isLoading: perfLoading    } = usePerformanceData();
  const { data: allocData,   isLoading: allocLoading   } = useAllocationData();
  const { data: recentOrders } = useOrders();

  const topOrders = recentOrders?.slice(0, 6) ?? [];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ── Stat cards ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          className="col-span-2 xl:col-span-2"
          title="Total AUM"
          value={statsLoading ? '—' : formatAum(stats?.totalAum ?? 0)}
          change={stats?.aumChangePct1d}
          changeLabel="1D"
          icon={<DollarSign size={20} />}
          iconBg="bg-pvi-50 text-pvi-600"
        />
        <StatCard
          title="Today's P&L"
          value={statsLoading ? '—' : formatCurrency(stats?.todaysPnL ?? 0, 'USD', 'compact')}
          change={stats?.todaysPnLPct}
          positive={stats?.todaysPnL !== undefined ? stats.todaysPnL >= 0 : undefined}
          icon={<TrendingUp size={20} />}
          iconBg="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="YTD Return"
          value={statsLoading ? '—' : formatPercent(stats?.ytdReturn ?? 0)}
          change={(stats?.ytdReturn ?? 0) - (stats?.benchmarkYtd ?? 0)}
          changeLabel="vs benchmark"
          icon={<TrendingUp size={20} />}
          iconBg="bg-blue-50 text-blue-600"
        />
        <StatCard
          title="Portfolios"
          value={statsLoading ? '—' : String(stats?.activePortfolios ?? 0)}
          icon={<Briefcase size={20} />}
          iconBg="bg-violet-50 text-violet-600"
        />
        <StatCard
          title="Pending Orders"
          value={statsLoading ? '—' : String(stats?.pendingOrders ?? 0)}
          icon={<ClipboardList size={20} />}
          iconBg="bg-amber-50 text-amber-600"
        />
      </div>

      {/* ── Secondary stats ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Total Investors',    value: stats?.totalInvestors,   icon: <Users size={16} /> },
          { label: 'Total Positions',    value: stats?.totalPositions                              },
          { label: 'Compliance Alerts',  value: stats?.complianceAlerts, icon: <ShieldAlert size={16} />, warn: true },
          { label: 'Benchmark YTD',      value: stats?.benchmarkYtd !== undefined ? `${stats.benchmarkYtd.toFixed(2)}%` : '—' },
        ].map((item) => (
          <div
            key={item.label}
            className={cn(
              'rounded-xl border px-4 py-3 bg-white shadow-sm',
              item.warn && Number(item.value) > 0
                ? 'border-amber-200 bg-amber-50'
                : 'border-slate-200',
            )}
          >
            <p className="text-xs text-slate-500 mb-1">{item.label}</p>
            <p className={cn(
              'text-xl font-bold font-mono tabular-nums',
              item.warn && Number(item.value) > 0 ? 'text-amber-700' : 'text-slate-900',
            )}>
              {statsLoading
                ? '—'
                : typeof item.value === 'number'
                  ? item.value.toLocaleString()
                  : item.value ?? '—'}
            </p>
          </div>
        ))}
      </div>

      {/* ── Charts row ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Performance chart — 2/3 */}
        <Card padding="md" className="lg:col-span-2">
          <CardHeader
            title="Portfolio Performance"
            subtitle="Indexed to 100 · 12-month trailing"
            action={
              <span className="text-xs text-slate-400 font-mono">
                +{((stats?.ytdReturn ?? 0) - (stats?.benchmarkYtd ?? 0)).toFixed(2)}% alpha
              </span>
            }
          />
          <PerformanceChart data={perfData} loading={perfLoading} />
        </Card>

        {/* Allocation chart — 1/3 */}
        <Card padding="md">
          <CardHeader title="Asset Allocation" subtitle="By asset class (current)" />
          <AllocationChart data={allocData} loading={allocLoading} />
        </Card>
      </div>

      {/* ── Recent orders ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card padding="none">
          <div className="px-6 pt-5 pb-3">
            <CardHeader title="Recent Orders" subtitle="Latest activity across all portfolios" />
          </div>
          <div className="px-6 pb-4 divide-y divide-slate-50">
            {topOrders.length === 0
              ? <p className="py-8 text-center text-sm text-slate-400">No orders found.</p>
              : topOrders.map((o) => <OrderRow key={o.id} order={o} />)
            }
          </div>
        </Card>

        {/* AUM Summary */}
        <Card padding="md">
          <CardHeader title="AUM by Portfolio" subtitle="Current allocation" />
          <div className="space-y-3">
            {[
              { name: 'Alpha Growth Equity',     aum: 1_242_800_000, pct: 25.6, color: 'bg-pvi-500' },
              { name: 'Alpha Multi-Asset Bal.',  aum: 1_382_100_000, pct: 28.5, color: 'bg-cyan-500'  },
              { name: 'Alpha Fixed Income Core', aum: 892_400_000,   pct: 18.4, color: 'bg-emerald-500' },
              { name: 'Alpha EM Opportunities',  aum: 708_200_000,   pct: 14.6, color: 'bg-amber-500'  },
              { name: 'Alpha Real Assets Alt',   aum: 624_500_000,   pct: 12.9, color: 'bg-violet-500' },
            ].map((pf) => (
              <div key={pf.name}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-slate-700 font-medium truncate mr-4">{pf.name}</span>
                  <span className="font-mono text-sm text-slate-900 font-semibold tabular-nums flex-shrink-0">
                    {formatAum(pf.aum)}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={cn('h-full rounded-full', pf.color)}
                    style={{ width: `${pf.pct}%` }}
                  />
                </div>
                <p className="mt-0.5 text-right text-[10px] text-slate-400">{pf.pct}%</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
