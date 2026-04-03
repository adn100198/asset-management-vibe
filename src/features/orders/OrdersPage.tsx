import { useState } from 'react';
import { RefreshCw, Filter } from 'lucide-react';
import { DataTable, type Column } from '../../components/ui/DataTable';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader } from '../../components/ui/Card';
import { StatCard } from '../../components/ui/StatCard';
import { useOrders } from './hooks/useOrders';
import type { Order, OrderStatus, OrderSide } from '../../types';
import { formatDate, formatNumber, formatCurrency } from '../../utils/format';
import { cn } from '../../utils/cn';

// ─── Badge maps ───────────────────────────────────────────────────────────────

const STATUS_VARIANT = {
  pending:   'warning',
  open:      'info',
  partial:   'purple',
  filled:    'success',
  cancelled: 'outline',
  rejected:  'danger',
} as const;

// ─── Column definitions ───────────────────────────────────────────────────────

const COLUMNS: Column<Record<string, unknown>>[] = [
  {
    key: 'id',
    header: 'Order ID',
    width: '100px',
    cell: (row) => (
      <span className="font-mono text-xs text-slate-500">{String(row.id)}</span>
    ),
  },
  {
    key: 'createdAt',
    header: 'Time',
    width: '130px',
    cell: (row) => (
      <span className="text-xs text-slate-500">{formatDate(String(row.createdAt), 'datetime')}</span>
    ),
  },
  {
    key: 'portfolioName',
    header: 'Portfolio',
    sortable: true,
    cell: (row) => (
      <span className="text-sm text-slate-700">{String(row.portfolioName)}</span>
    ),
  },
  {
    key: 'symbol',
    header: 'Symbol',
    width: '80px',
    cell: (row) => (
      <span className="font-mono font-bold text-slate-900">{String(row.symbol)}</span>
    ),
  },
  {
    key: 'side',
    header: 'Side',
    width: '70px',
    align: 'center',
    cell: (row) => (
      <span
        className={cn(
          'inline-block w-12 text-center text-[10px] font-bold uppercase tracking-wide rounded px-1.5 py-0.5',
          row.side === 'buy'
            ? 'bg-emerald-50 text-emerald-700'
            : 'bg-red-50 text-red-600',
        )}
      >
        {String(row.side)}
      </span>
    ),
  },
  {
    key: 'type',
    header: 'Type',
    width: '90px',
    cell: (row) => (
      <span className="text-xs text-slate-500 capitalize">{String(row.type).replace('_', ' ')}</span>
    ),
  },
  {
    key: 'quantity',
    header: 'Qty',
    align: 'right',
    sortable: true,
    cell: (row) => (
      <div className="text-right">
        <p className="font-mono text-sm tabular-nums text-slate-900">
          {formatNumber(Number(row.quantity))}
        </p>
        {Number(row.filledQuantity) > 0 && Number(row.filledQuantity) < Number(row.quantity) && (
          <p className="font-mono text-xs text-slate-400 tabular-nums">
            {formatNumber(Number(row.filledQuantity))} filled
          </p>
        )}
      </div>
    ),
  },
  {
    key: 'limitPrice',
    header: 'Limit',
    align: 'right',
    cell: (row) =>
      row.limitPrice ? (
        <span className="font-mono tabular-nums text-sm text-slate-600">
          ${Number(row.limitPrice).toFixed(2)}
        </span>
      ) : (
        <span className="text-slate-300 text-xs">—</span>
      ),
  },
  {
    key: 'avgFillPrice',
    header: 'Avg Fill',
    align: 'right',
    cell: (row) =>
      row.avgFillPrice ? (
        <span className="font-mono tabular-nums text-sm font-semibold text-slate-900">
          ${Number(row.avgFillPrice).toFixed(2)}
        </span>
      ) : (
        <span className="text-slate-300 text-xs">—</span>
      ),
  },
  {
    key: 'commission',
    header: 'Commission',
    align: 'right',
    cell: (row) =>
      Number(row.commission) > 0 ? (
        <span className="font-mono tabular-nums text-xs text-slate-500">
          {formatCurrency(Number(row.commission))}
        </span>
      ) : (
        <span className="text-slate-300 text-xs">—</span>
      ),
  },
  {
    key: 'trader',
    header: 'Trader',
    cell: (row) => (
      <span className="text-xs text-slate-600">{String(row.trader)}</span>
    ),
  },
  {
    key: 'status',
    header: 'Status',
    align: 'center',
    sortable: true,
    cell: (row) => (
      <Badge variant={STATUS_VARIANT[row.status as OrderStatus]} size="xs">
        {String(row.status)}
      </Badge>
    ),
  },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function OrdersPage() {
  const [statusFilter, setStatusFilter] = useState<OrderStatus | ''>('');
  const [sideFilter,   setSideFilter]   = useState<OrderSide   | ''>('');
  const [page, setPage] = useState(1);

  const { data: orders = [], isLoading, refetch, isFetching } = useOrders({
    status: statusFilter || undefined,
    side:   sideFilter   || undefined,
  });

  // Pagination (client-side for demo)
  const PAGE_SIZE = 8;
  const paginated = orders.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const filled    = orders.filter((o) => o.status === 'filled').length;
  const pending   = orders.filter((o) => o.status === 'pending' || o.status === 'open').length;
  const volume    = orders
    .filter((o) => o.avgFillPrice)
    .reduce((s, o) => s + o.filledQuantity * (o.avgFillPrice ?? 0), 0);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Order Management</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Monitor and manage orders across all portfolios.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} />}
          onClick={() => refetch()}
        >
          Refresh
        </Button>
      </div>

      {/* ── Stats ───────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Total Orders',    value: orders.length },
          { label: 'Pending / Open',  value: pending       },
          { label: 'Filled Today',    value: filled        },
          { label: 'Day Volume',      value: formatCurrency(volume, 'USD', 'compact') },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-slate-200 shadow-sm px-4 py-3">
            <p className="text-xs font-medium text-slate-500">{s.label}</p>
            <p className="mt-1 text-xl font-bold font-mono tabular-nums text-slate-900">
              {s.value}
            </p>
          </div>
        ))}
      </div>

      {/* ── Filters + Table ─────────────────────────────────────────────── */}
      <Card padding="none">
        {/* Filter bar */}
        <div className="flex flex-wrap items-center gap-3 px-5 py-3 border-b border-slate-200">
          <Filter size={14} className="text-slate-400" />

          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value as OrderStatus | ''); setPage(1); }}
            className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 focus:outline-none focus:ring-1 focus:ring-pvi-400"
          >
            <option value="">All Statuses</option>
            {(['pending', 'open', 'partial', 'filled', 'cancelled', 'rejected'] as OrderStatus[]).map(
              (s) => <option key={s} value={s} className="capitalize">{s}</option>
            )}
          </select>

          <select
            value={sideFilter}
            onChange={(e) => { setSideFilter(e.target.value as OrderSide | ''); setPage(1); }}
            className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 focus:outline-none focus:ring-1 focus:ring-pvi-400"
          >
            <option value="">All Sides</option>
            <option value="buy">Buy</option>
            <option value="sell">Sell</option>
          </select>

          {(statusFilter || sideFilter) && (
            <button
              onClick={() => { setStatusFilter(''); setSideFilter(''); setPage(1); }}
              className="text-xs text-pvi-600 hover:text-pvi-800 font-medium"
            >
              Clear filters
            </button>
          )}

          <span className="ml-auto text-xs text-slate-400">
            {orders.length} order{orders.length !== 1 ? 's' : ''}
          </span>
        </div>

        <DataTable
          data={paginated as unknown as Record<string, unknown>[]}
          columns={COLUMNS}
          rowKey={(r) => String(r.id)}
          loading={isLoading}
          emptyMessage="No orders match the current filters."
          pagination={{
            page,
            pageSize: PAGE_SIZE,
            total:    orders.length,
            onPageChange: setPage,
          }}
        />
      </Card>
    </div>
  );
}
