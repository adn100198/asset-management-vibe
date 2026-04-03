import { useQuery } from '@tanstack/react-query';
import { Card, CardHeader } from '../../components/ui/Card';
import { DataTable, type Column } from '../../components/ui/DataTable';
import { fundAccountingService } from '../../services/other.service';
import type { NavRecord } from '../../types';
import { formatAum, formatCurrency, formatPercent, formatDate } from '../../utils/format';
import { cn } from '../../utils/cn';

// ─── Column definitions ───────────────────────────────────────────────────────

function ReturnCell({ value }: { value: number }) {
  return (
    <span className={cn(
      'font-mono tabular-nums font-semibold text-sm',
      value > 0 ? 'text-emerald-600' : value < 0 ? 'text-red-500' : 'text-slate-500',
    )}>
      {formatPercent(value)}
    </span>
  );
}

const COLUMNS: Column<Record<string, unknown>>[] = [
  {
    key: 'portfolioName',
    header: 'Portfolio',
    sortable: true,
    cell: (row) => <span className="text-sm font-semibold text-slate-900">{String(row.portfolioName)}</span>,
  },
  {
    key: 'date',
    header: 'NAV Date',
    width: '120px',
    cell: (row) => <span className="text-sm text-slate-600">{formatDate(String(row.date))}</span>,
  },
  {
    key: 'navPerShare',
    header: 'NAV/Share',
    align: 'right',
    sortable: true,
    cell: (row) => (
      <span className="font-mono font-bold tabular-nums text-slate-900">
        {formatCurrency(Number(row.navPerShare))}
      </span>
    ),
  },
  {
    key: 'sharesOutstanding',
    header: 'Shares',
    align: 'right',
    cell: (row) => (
      <span className="font-mono tabular-nums text-slate-600">
        {Number(row.sharesOutstanding).toLocaleString()}
      </span>
    ),
  },
  {
    key: 'aum',
    header: 'AUM',
    align: 'right',
    sortable: true,
    cell: (row) => (
      <span className="font-mono font-semibold tabular-nums text-slate-900">
        {formatAum(Number(row.aum))}
      </span>
    ),
  },
  {
    key: 'dailyReturn',
    header: '1D',
    align: 'right',
    sortable: true,
    cell: (row) => <ReturnCell value={Number(row.dailyReturn)} />,
  },
  {
    key: 'mtdReturn',
    header: 'MTD',
    align: 'right',
    cell: (row) => <ReturnCell value={Number(row.mtdReturn)} />,
  },
  {
    key: 'ytdReturn',
    header: 'YTD',
    align: 'right',
    sortable: true,
    cell: (row) => <ReturnCell value={Number(row.ytdReturn)} />,
  },
  {
    key: 'managementFee',
    header: 'Mgmt Fee',
    align: 'right',
    cell: (row) => (
      <span className="font-mono tabular-nums text-slate-500 text-sm">
        {Number(row.managementFee).toFixed(2)}%
      </span>
    ),
  },
  {
    key: 'performanceFee',
    header: 'Perf. Fee',
    align: 'right',
    cell: (row) => (
      <span className={cn(
        'font-mono tabular-nums text-sm',
        Number(row.performanceFee) > 0 ? 'text-amber-600 font-semibold' : 'text-slate-400',
      )}>
        {Number(row.performanceFee) > 0 ? `${Number(row.performanceFee).toFixed(2)}%` : '—'}
      </span>
    ),
  },
  {
    key: 'totalExpenseRatio',
    header: 'TER',
    align: 'right',
    cell: (row) => (
      <span className="font-mono tabular-nums text-slate-700 text-sm">
        {Number(row.totalExpenseRatio).toFixed(2)}%
      </span>
    ),
  },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function FundAccountingPage() {
  const { data: records = [], isLoading } = useQuery({
    queryKey: ['fund-accounting', 'nav'],
    queryFn:  fundAccountingService.getNavRecords,
  });

  const totalAum   = records.reduce((s, r) => s + r.aum, 0);
  const totalShares = records.reduce((s, r) => s + r.sharesOutstanding, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div>
        <h2 className="text-xl font-bold text-slate-900">Fund Accounting</h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Daily NAV, performance attribution, and fee reporting.
        </p>
      </div>

      {/* ── Summary stat strip ──────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Consolidated AUM',         value: formatAum(totalAum)           },
          { label: 'Total Shares Outstanding',  value: totalShares.toLocaleString()  },
          { label: 'NAV Calculation Date',      value: '02 Apr 2026'                 },
          { label: 'Next Valuation',            value: '03 Apr 2026'                 },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-slate-200 shadow-sm px-4 py-3">
            <p className="text-xs font-medium text-slate-500">{s.label}</p>
            <p className="mt-1 text-xl font-bold font-mono tabular-nums text-slate-900">{s.value}</p>
          </div>
        ))}
      </div>

      {/* ── NAV table ───────────────────────────────────────────────────── */}
      <Card padding="none">
        <div className="px-6 pt-5 pb-3">
          <CardHeader
            title="Daily NAV Report"
            subtitle="Valuation date: 02 April 2026 · Preliminary"
            action={
              <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 rounded-full px-2.5 py-1 font-medium">
                Pending Final
              </span>
            }
          />
        </div>
        <DataTable
          data={records as unknown as Record<string, unknown>[]}
          columns={COLUMNS}
          rowKey={(r) => String(r.id)}
          loading={isLoading}
          emptyMessage="No NAV records found."
        />
      </Card>

      {/* ── Fee summary ─────────────────────────────────────────────────── */}
      <Card padding="md">
        <CardHeader title="Fee Summary" subtitle="Current accrual period" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { label: 'Management Fees (accrued)',    value: formatCurrency(4_247_515, 'USD', 'compact'), note: '0.60% p.a.' },
            { label: 'Performance Fees (accrued)',   value: formatCurrency(1_620_482, 'USD', 'compact'), note: '20% hurdle 8%' },
            { label: 'Total Expense Ratio (blended)', value: '0.85%',                                   note: 'All funds' },
          ].map((item) => (
            <div key={item.label} className="rounded-lg bg-slate-50 border border-slate-200 p-4">
              <p className="text-xs text-slate-500">{item.label}</p>
              <p className="mt-1 text-xl font-bold font-mono tabular-nums text-slate-900">{item.value}</p>
              <p className="mt-0.5 text-xs text-slate-400">{item.note}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
