import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { UserPlus } from 'lucide-react';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable, type Column } from '../../components/ui/DataTable';
import { investorService } from '../../services/other.service';
import type { Investor, KycStatus, InvestorType } from '../../types';
import { formatAum, formatDate } from '../../utils/format';

// ─── Badge helpers ────────────────────────────────────────────────────────────

const KYC_VARIANT: Record<KycStatus, 'success' | 'warning' | 'danger'> = {
  approved: 'success',
  pending:  'warning',
  expired:  'danger',
};

const TYPE_LABEL: Record<InvestorType, string> = {
  individual:    'Individual',
  institutional: 'Institutional',
  fund_of_funds: 'Fund of Funds',
};

// ─── Column definitions ───────────────────────────────────────────────────────

const COLUMNS: Column<Record<string, unknown>>[] = [
  {
    key: 'name',
    header: 'Investor',
    sortable: true,
    cell: (row) => (
      <div>
        <p className="text-sm font-semibold text-slate-900">{String(row.name)}</p>
        <p className="text-xs text-slate-400">{String(row.country)} · {String(row.relationship)}</p>
      </div>
    ),
  },
  {
    key: 'type',
    header: 'Type',
    cell: (row) => (
      <span className="text-sm text-slate-600">{TYPE_LABEL[row.type as InvestorType]}</span>
    ),
  },
  {
    key: 'tier',
    header: 'Tier',
    cell: (row) => (
      <Badge variant="info" size="xs">
        {String(row.tier).replace('_', ' ')}
      </Badge>
    ),
  },
  {
    key: 'totalAum',
    header: 'AUM Invested',
    align: 'right',
    sortable: true,
    cell: (row) => (
      <span className="font-mono font-semibold tabular-nums text-slate-900">
        {formatAum(Number(row.totalAum))}
      </span>
    ),
  },
  {
    key: 'onboardedAt',
    header: 'Onboarded',
    width: '130px',
    cell: (row) => (
      <span className="text-sm text-slate-500">{formatDate(String(row.onboardedAt))}</span>
    ),
  },
  {
    key: 'lastActivity',
    header: 'Last Activity',
    width: '130px',
    cell: (row) => (
      <span className="text-sm text-slate-500">{formatDate(String(row.lastActivity))}</span>
    ),
  },
  {
    key: 'kyc',
    header: 'KYC',
    align: 'center',
    width: '100px',
    cell: (row) => (
      <Badge variant={KYC_VARIANT[row.kyc as KycStatus]} size="xs" dot>
        {String(row.kyc)}
      </Badge>
    ),
  },
  {
    key: 'status',
    header: 'Status',
    align: 'center',
    width: '100px',
    cell: (row) => (
      <Badge
        variant={
          row.status === 'active'    ? 'success' :
          row.status === 'pending'   ? 'warning' : 'danger'
        }
        size="xs"
      >
        {String(row.status)}
      </Badge>
    ),
  },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function InvestorsPage() {
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 8;

  const { data: investors = [], isLoading } = useQuery({
    queryKey: ['investors'],
    queryFn:  investorService.getInvestors,
  });

  const activeCount = investors.filter((i) => i.status === 'active').length;
  const pendingKyc  = investors.filter((i) => i.kyc !== 'approved').length;
  const totalAum    = investors.reduce((s, i) => s + i.totalAum, 0);
  const institutional = investors.filter((i) => i.type === 'institutional').length;

  const paginated = investors.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Investor Management</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage investor relationships, onboarding, and allocations.
          </p>
        </div>
        <Button leftIcon={<UserPlus size={15} />} size="sm">
          Onboard Investor
        </Button>
      </div>

      {/* ── Stats ───────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Total Investors',      value: investors.length },
          { label: 'Active',               value: activeCount },
          { label: 'Total AUM Managed',    value: formatAum(totalAum) },
          { label: 'Pending KYC / Renewal', value: pendingKyc },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-slate-200 shadow-sm px-4 py-3">
            <p className="text-xs font-medium text-slate-500">{s.label}</p>
            <p className="mt-1 text-xl font-bold font-mono tabular-nums text-slate-900">{s.value}</p>
          </div>
        ))}
      </div>

      {/* ── Investor Table ───────────────────────────────────────────────── */}
      <Card padding="none">
        <div className="px-6 pt-5 pb-3">
          <CardHeader
            title="All Investors"
            subtitle={`${investors.length} total · ${activeCount} active · ${institutional} institutional`}
          />
        </div>
        <DataTable
          data={paginated as unknown as Record<string, unknown>[]}
          columns={COLUMNS}
          rowKey={(r) => String(r.id)}
          loading={isLoading}
          emptyMessage="No investors found."
          pagination={{
            page,
            pageSize: PAGE_SIZE,
            total:    investors.length,
            onPageChange: setPage,
          }}
        />
      </Card>
    </div>
  );
}
