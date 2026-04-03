import { DataTable, type Column } from '../../../components/ui/DataTable';
import { Badge } from '../../../components/ui/Badge';
import type { Portfolio } from '../../../types';
import { formatAum, formatPercent } from '../../../utils/format';
import { cn } from '../../../utils/cn';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function ReturnCell({ value }: { value: number }) {
  return (
    <span
      className={cn(
        'font-mono tabular-nums font-semibold',
        value > 0 ? 'text-emerald-600' : value < 0 ? 'text-red-500' : 'text-slate-500',
      )}
    >
      {formatPercent(value)}
    </span>
  );
}

function StatusBadge({ status }: { status: Portfolio['status'] }) {
  const map = {
    active:      { variant: 'success',  label: 'Active'      },
    inactive:    { variant: 'outline',  label: 'Inactive'    },
    liquidating: { variant: 'warning',  label: 'Liquidating' },
  } as const;
  const cfg = map[status];
  return <Badge variant={cfg.variant} dot>{cfg.label}</Badge>;
}

// ─── Column definitions ───────────────────────────────────────────────────────

const COLUMNS: Column<Record<string, unknown>>[] = [
  {
    key: 'code',
    header: 'Code',
    width: '120px',
    cell: (row) => (
      <span className="font-mono text-xs text-slate-500">{String(row.code)}</span>
    ),
  },
  {
    key: 'name',
    header: 'Portfolio',
    sortable: true,
    cell: (row) => (
      <div>
        <p className="font-semibold text-slate-900 text-sm leading-snug">{String(row.name)}</p>
        <p className="text-xs text-slate-400">{String(row.manager)}</p>
      </div>
    ),
  },
  {
    key: 'strategy',
    header: 'Strategy',
    cell: (row) => (
      <span className="text-sm text-slate-600">{String(row.strategy)}</span>
    ),
  },
  {
    key: 'aum',
    header: 'AUM',
    align: 'right',
    sortable: true,
    cell: (row) => (
      <span className="font-mono font-semibold text-slate-900 tabular-nums">
        {formatAum(Number(row.aum))}
      </span>
    ),
  },
  {
    key: 'navPerShare',
    header: 'NAV/Share',
    align: 'right',
    cell: (row) => (
      <span className="font-mono tabular-nums text-slate-700">
        ${Number(row.navPerShare).toFixed(2)}
      </span>
    ),
  },
  {
    key: 'returnYTD',
    header: 'YTD',
    align: 'right',
    sortable: true,
    cell: (row) => <ReturnCell value={Number(row.returnYTD)} />,
  },
  {
    key: 'return1Y',
    header: '1Y',
    align: 'right',
    sortable: true,
    cell: (row) => <ReturnCell value={Number(row.return1Y)} />,
  },
  {
    key: 'sharpeRatio',
    header: 'Sharpe',
    align: 'right',
    sortable: true,
    cell: (row) => (
      <span className="font-mono tabular-nums text-slate-700">
        {Number(row.sharpeRatio).toFixed(2)}
      </span>
    ),
  },
  {
    key: 'volatility',
    header: 'Vol.',
    align: 'right',
    cell: (row) => (
      <span className="font-mono tabular-nums text-slate-500">
        {Number(row.volatility).toFixed(1)}%
      </span>
    ),
  },
  {
    key: 'status',
    header: 'Status',
    align: 'center',
    cell: (row) => <StatusBadge status={row.status as Portfolio['status']} />,
  },
];

// ─── Component ────────────────────────────────────────────────────────────────

interface PortfolioTableProps {
  data: Portfolio[];
  loading?: boolean;
  onRowClick?: (portfolio: Portfolio) => void;
}

export function PortfolioTable({ data, loading, onRowClick }: PortfolioTableProps) {
  return (
    <DataTable
      data={data as unknown as Record<string, unknown>[]}
      columns={COLUMNS}
      rowKey={(row) => String(row.id)}
      loading={loading}
      onRowClick={onRowClick ? (row) => onRowClick(row as unknown as Portfolio) : undefined}
      emptyMessage="No portfolios found."
    />
  );
}
