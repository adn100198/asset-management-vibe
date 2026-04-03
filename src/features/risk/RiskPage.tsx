import { useQuery } from '@tanstack/react-query';
import { ShieldAlert, ShieldCheck, ShieldX, AlertTriangle } from 'lucide-react';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { DataTable, type Column } from '../../components/ui/DataTable';
import { riskService } from '../../services/other.service';
import type { RiskMetric, ComplianceViolation, ComplianceStatus } from '../../types';
import { formatDate } from '../../utils/format';
import { cn } from '../../utils/cn';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const COMPLIANCE_CONFIG: Record<ComplianceStatus, {
  icon: React.ReactNode;
  label: string;
  badgeVariant: 'success' | 'warning' | 'danger';
  bg: string;
  border: string;
}> = {
  pass: {
    icon: <ShieldCheck size={18} className="text-emerald-600" />,
    label: 'Pass',
    badgeVariant: 'success',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
  },
  warn: {
    icon: <ShieldAlert size={18} className="text-amber-600" />,
    label: 'Warning',
    badgeVariant: 'warning',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
  },
  fail: {
    icon: <ShieldX size={18} className="text-red-600" />,
    label: 'Breach',
    badgeVariant: 'danger',
    bg: 'bg-red-50',
    border: 'border-red-200',
  },
};

const SEVERITY_VARIANT = { low: 'success', medium: 'warning', high: 'danger' } as const;

// ─── Risk metric card ─────────────────────────────────────────────────────────

function RiskCard({ m }: { m: RiskMetric }) {
  const cfg = COMPLIANCE_CONFIG[m.complianceStatus];
  return (
    <div
      className={cn(
        'rounded-xl border p-4 flex flex-col gap-3',
        cfg.bg, cfg.border,
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-mono text-slate-500">{m.portfolioId}</p>
          <p className="text-sm font-semibold text-slate-900 leading-snug">{m.portfolioName}</p>
        </div>
        <div className="flex items-center gap-1.5">
          {cfg.icon}
          <Badge variant={cfg.badgeVariant} size="xs">{cfg.label}</Badge>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 text-xs">
        {[
          { label: 'VaR 95%',  value: `${m.var95.toFixed(2)}%`      },
          { label: 'VaR 99%',  value: `${m.var99.toFixed(2)}%`      },
          { label: 'CVaR',     value: `${m.expectedShortfall.toFixed(2)}%` },
          { label: 'Beta',     value: m.beta.toFixed(2)              },
          { label: 'Alpha',    value: `${m.alpha.toFixed(2)}%`       },
          { label: 'Sharpe',   value: m.sharpeRatio.toFixed(2)       },
          { label: 'Sortino',  value: m.sortinoRatio.toFixed(2)      },
          { label: 'Max DD',   value: `${m.maxDrawdown.toFixed(2)}%` },
          { label: 'Liquidity',value: `${m.liquidityScore.toFixed(1)}` },
        ].map((item) => (
          <div key={item.label} className="bg-white/70 rounded-lg p-2 text-center">
            <p className="text-[10px] text-slate-500 mb-0.5">{item.label}</p>
            <p className="font-mono font-semibold text-slate-900 tabular-nums">{item.value}</p>
          </div>
        ))}
      </div>

      {m.violations.length > 0 && (
        <div className="flex items-center gap-1.5 text-xs font-medium text-amber-700">
          <AlertTriangle size={12} />
          {m.violations.length} violation{m.violations.length > 1 ? 's' : ''} detected
        </div>
      )}
    </div>
  );
}

// ─── Violations table ─────────────────────────────────────────────────────────

const VIOLATION_COLUMNS: Column<Record<string, unknown>>[] = [
  {
    key: 'severity',
    header: 'Severity',
    width: '90px',
    cell: (row) => (
      <Badge variant={SEVERITY_VARIANT[row.severity as ComplianceViolation['severity']]} size="xs" dot>
        {String(row.severity)}
      </Badge>
    ),
  },
  {
    key: 'portfolioName',
    header: 'Portfolio',
    sortable: true,
    cell: (row) => <span className="text-sm text-slate-700">{String(row.portfolioName)}</span>,
  },
  {
    key: 'rule',
    header: 'Rule',
    sortable: true,
    cell: (row) => <span className="text-sm font-medium text-slate-900">{String(row.rule)}</span>,
  },
  {
    key: 'description',
    header: 'Description',
    cell: (row) => <span className="text-sm text-slate-600">{String(row.description)}</span>,
  },
  {
    key: 'detectedAt',
    header: 'Detected',
    width: '140px',
    cell: (row) => (
      <span className="text-xs text-slate-500">{formatDate(String(row.detectedAt), 'datetime')}</span>
    ),
  },
  {
    key: 'resolvedAt',
    header: 'Status',
    width: '100px',
    align: 'center',
    cell: (row) => row.resolvedAt
      ? <Badge variant="success" size="xs">Resolved</Badge>
      : <Badge variant="danger"  size="xs" dot>Active</Badge>,
  },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function RiskPage() {
  const { data: metrics = [], isLoading } = useQuery({
    queryKey: ['risk', 'metrics'],
    queryFn:  riskService.getRiskMetrics,
  });

  const allViolations = metrics.flatMap((m) => m.violations);
  const passCount = metrics.filter((m) => m.complianceStatus === 'pass').length;
  const warnCount = metrics.filter((m) => m.complianceStatus === 'warn').length;
  const failCount = metrics.filter((m) => m.complianceStatus === 'fail').length;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div>
        <h2 className="text-xl font-bold text-slate-900">Risk & Compliance</h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Real-time risk metrics and compliance status across all portfolios.
        </p>
      </div>

      {/* ── Summary strip ───────────────────────────────────────────────── */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Compliant',  count: passCount, color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200' },
          { label: 'Warning',    count: warnCount, color: 'text-amber-600',   bg: 'bg-amber-50 border-amber-200'     },
          { label: 'Breached',   count: failCount, color: 'text-red-600',     bg: 'bg-red-50 border-red-200'         },
        ].map((item) => (
          <div key={item.label} className={cn('rounded-xl border px-5 py-4 shadow-sm', item.bg)}>
            <p className="text-xs font-medium text-slate-500">{item.label}</p>
            <p className={cn('text-3xl font-bold font-mono mt-1', item.color)}>{item.count}</p>
          </div>
        ))}
      </div>

      {/* ── Risk metric cards ────────────────────────────────────────────── */}
      <div>
        <h3 className="text-sm font-semibold text-slate-700 mb-3">Risk Metrics by Portfolio</h3>
        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-52 animate-pulse bg-slate-100 rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {metrics.map((m) => <RiskCard key={m.id} m={m} />)}
          </div>
        )}
      </div>

      {/* ── Violations table ─────────────────────────────────────────────── */}
      <Card padding="none">
        <div className="px-6 pt-5 pb-3">
          <CardHeader
            title="Compliance Violations"
            subtitle={`${allViolations.length} active violation${allViolations.length !== 1 ? 's' : ''}`}
          />
        </div>
        <DataTable
          data={allViolations as unknown as Record<string, unknown>[]}
          columns={VIOLATION_COLUMNS}
          rowKey={(r) => String(r.id)}
          emptyMessage="No compliance violations — all portfolios pass."
          rowClassName={(r) =>
            r.severity === 'high' ? 'bg-red-50/40' : undefined
          }
        />
      </Card>
    </div>
  );
}
