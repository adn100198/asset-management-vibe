import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { StatCard } from '../../components/ui/StatCard';
import { PortfolioTable } from './components/PortfolioTable';
import { PositionTable } from './components/PositionTable';
import { usePortfolios, usePositions } from './hooks/usePortfolio';
import { formatAum, formatPercent } from '../../utils/format';
import type { Portfolio } from '../../types';
import { Badge } from '../../components/ui/Badge';
import { DollarSign, TrendingUp, Briefcase } from 'lucide-react';

export default function PortfolioPage() {
  const { data: portfolios = [], isLoading } = usePortfolios();
  const [selected, setSelected] = useState<Portfolio | null>(null);

  const { data: positions = [], isLoading: posLoading } = usePositions(selected?.id ?? '');

  const totalAum    = portfolios.reduce((s, p) => s + p.aum, 0);
  const avgYtd      = portfolios.length
    ? portfolios.reduce((s, p) => s + p.returnYTD, 0) / portfolios.length
    : 0;
  const activeCount = portfolios.filter((p) => p.status === 'active').length;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Portfolio Management</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage and monitor all investment portfolios.
          </p>
        </div>
        <Button leftIcon={<Plus size={15} />} size="sm">
          New Portfolio
        </Button>
      </div>

      {/* ── Stats ───────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total AUM"
          value={formatAum(totalAum)}
          icon={<DollarSign size={20} />}
          iconBg="bg-pvi-50 text-pvi-600"
        />
        <StatCard
          title="Avg YTD Return"
          value={formatPercent(avgYtd)}
          positive={avgYtd >= 0}
          icon={<TrendingUp size={20} />}
          iconBg="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="Active Portfolios"
          value={String(activeCount)}
          icon={<Briefcase size={20} />}
          iconBg="bg-violet-50 text-violet-600"
        />
      </div>

      {/* ── Portfolio table ──────────────────────────────────────────────── */}
      <Card padding="none">
        <div className="px-6 pt-5 pb-3">
          <CardHeader
            title="All Portfolios"
            subtitle={`${portfolios.length} funds · Click a row to view positions`}
          />
        </div>
        <PortfolioTable
          data={portfolios}
          loading={isLoading}
          onRowClick={setSelected}
        />
      </Card>

      {/* ── Position detail panel ────────────────────────────────────────── */}
      {selected && (
        <Card padding="none">
          <div className="px-6 pt-5 pb-3 flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-0.5">
                <h3 className="text-base font-semibold text-slate-900">{selected.name}</h3>
                <Badge variant="success" dot>Active</Badge>
                <span className="text-xs font-mono text-slate-400">{selected.code}</span>
              </div>
              <div className="flex gap-4 text-xs text-slate-500 flex-wrap">
                <span>Manager: <strong className="text-slate-700">{selected.manager}</strong></span>
                <span>AUM: <strong className="text-slate-700 font-mono">{formatAum(selected.aum)}</strong></span>
                <span>YTD: <strong className={selected.returnYTD >= 0 ? 'text-emerald-600' : 'text-red-500'}>
                  {formatPercent(selected.returnYTD)}
                </strong></span>
                <span>Sharpe: <strong className="text-slate-700">{selected.sharpeRatio.toFixed(2)}</strong></span>
                <span>Benchmark: <strong className="text-slate-700">{selected.benchmark}</strong></span>
              </div>
            </div>
            <button
              onClick={() => setSelected(null)}
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
          <PositionTable data={positions} loading={posLoading} />
        </Card>
      )}
    </div>
  );
}
