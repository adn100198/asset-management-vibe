import { DataTable, type Column } from '../../../components/ui/DataTable';
import { Badge } from '../../../components/ui/Badge';
import type { Position, AssetClass } from '../../../types';
import { formatCurrency, formatPercent, formatNumber } from '../../../utils/format';
import { cn } from '../../../utils/cn';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const ASSET_CLASS_BADGE: Record<AssetClass, { label: string; variant: 'info' | 'success' | 'purple' | 'warning' | 'default' }> = {
  equity:       { label: 'Equity',        variant: 'info'    },
  fixed_income: { label: 'Fixed Income',  variant: 'success' },
  alternative:  { label: 'Alternative',   variant: 'purple'  },
  cash:         { label: 'Cash',          variant: 'default' },
  derivative:   { label: 'Derivative',    variant: 'warning' },
};

function PnLCell({ value, pct }: { value: number; pct: number }) {
  const pos = value >= 0;
  return (
    <div className="text-right">
      <p className={cn('font-mono font-semibold tabular-nums text-sm', pos ? 'text-emerald-600' : 'text-red-500')}>
        {pos ? '+' : ''}{formatCurrency(value, 'USD', 'compact')}
      </p>
      <p className={cn('font-mono text-xs tabular-nums', pos ? 'text-emerald-500' : 'text-red-400')}>
        {formatPercent(pct)}
      </p>
    </div>
  );
}

// ─── Column definitions ───────────────────────────────────────────────────────

const COLUMNS: Column<Record<string, unknown>>[] = [
  {
    key: 'symbol',
    header: 'Symbol',
    width: '90px',
    cell: (row) => (
      <span className="font-mono font-bold text-slate-900">{String(row.symbol)}</span>
    ),
  },
  {
    key: 'name',
    header: 'Name',
    sortable: true,
    cell: (row) => (
      <div>
        <p className="text-sm font-medium text-slate-800 leading-snug">{String(row.name)}</p>
        <p className="text-xs text-slate-400">{String(row.sector)}</p>
      </div>
    ),
  },
  {
    key: 'assetClass',
    header: 'Class',
    cell: (row) => {
      const cfg = ASSET_CLASS_BADGE[row.assetClass as AssetClass];
      return <Badge variant={cfg.variant} size="xs">{cfg.label}</Badge>;
    },
  },
  {
    key: 'quantity',
    header: 'Quantity',
    align: 'right',
    sortable: true,
    cell: (row) => (
      <span className="font-mono tabular-nums text-slate-600 text-sm">
        {formatNumber(Number(row.quantity))}
      </span>
    ),
  },
  {
    key: 'avgCost',
    header: 'Avg Cost',
    align: 'right',
    cell: (row) => (
      <span className="font-mono tabular-nums text-slate-500 text-sm">
        ${Number(row.avgCost).toFixed(2)}
      </span>
    ),
  },
  {
    key: 'currentPrice',
    header: 'Price',
    align: 'right',
    sortable: true,
    cell: (row) => {
      const change = Number(row.dayChangePct);
      return (
        <div className="text-right">
          <p className="font-mono font-semibold tabular-nums text-sm text-slate-900">
            ${Number(row.currentPrice).toFixed(2)}
          </p>
          <p className={cn('font-mono text-xs tabular-nums', change >= 0 ? 'text-emerald-500' : 'text-red-400')}>
            {formatPercent(change, 2)}
          </p>
        </div>
      );
    },
  },
  {
    key: 'marketValue',
    header: 'Mkt Value',
    align: 'right',
    sortable: true,
    cell: (row) => (
      <span className="font-mono font-semibold tabular-nums text-slate-900 text-sm">
        {formatCurrency(Number(row.marketValue), 'USD', 'compact')}
      </span>
    ),
  },
  {
    key: 'unrealizedPnL',
    header: 'Unrlzd P&L',
    align: 'right',
    sortable: true,
    cell: (row) => (
      <PnLCell
        value={Number(row.unrealizedPnL)}
        pct={Number(row.unrealizedPnLPct)}
      />
    ),
  },
  {
    key: 'weight',
    header: 'Weight',
    align: 'right',
    sortable: true,
    cell: (row) => {
      const w = Number(row.weight);
      return (
        <div className="flex flex-col items-end gap-0.5">
          <span className="font-mono tabular-nums text-slate-700 text-sm">{w.toFixed(2)}%</span>
          <div className="h-1 w-16 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-pvi-500"
              style={{ width: `${Math.min(w * 4, 100)}%` }}
            />
          </div>
        </div>
      );
    },
  },
];

// ─── Component ────────────────────────────────────────────────────────────────

interface PositionTableProps {
  data: Position[];
  loading?: boolean;
}

export function PositionTable({ data, loading }: PositionTableProps) {
  return (
    <DataTable
      data={data as unknown as Record<string, unknown>[]}
      columns={COLUMNS}
      rowKey={(row) => String(row.id)}
      loading={loading}
      emptyMessage="No positions in this portfolio."
      rowClassName={(row) =>
        Number(row.unrealizedPnLPct) < -5 ? 'bg-red-50/30' : undefined
      }
    />
  );
}
