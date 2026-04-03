import { Download, FileText, BarChart2, PieChart, Table, FileSpreadsheet, Clock } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { cn } from '../../utils/cn';

// ─── Report category card ─────────────────────────────────────────────────────

interface ReportCategory {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  frequency: string;
  iconBg: string;
  reports: string[];
}

const CATEGORIES: ReportCategory[] = [
  {
    id: 'performance',
    title: 'Performance Reports',
    description: 'Attribution, returns, and benchmark comparison.',
    icon: <BarChart2 size={20} />,
    frequency: 'Daily / Monthly',
    iconBg: 'bg-pvi-50 text-pvi-600',
    reports: ['Daily Performance Summary', 'Monthly Attribution Report', 'Manager Scorecard'],
  },
  {
    id: 'risk',
    title: 'Risk Reports',
    description: 'VaR, stress tests, and exposure analysis.',
    icon: <PieChart size={20} />,
    frequency: 'Daily',
    iconBg: 'bg-amber-50 text-amber-600',
    reports: ['Daily VaR Report', 'Stress Test Scenarios', 'Exposure & Concentration'],
  },
  {
    id: 'compliance',
    title: 'Compliance Reports',
    description: 'Regulatory and internal rule adherence.',
    icon: <FileText size={20} />,
    frequency: 'Daily / On-demand',
    iconBg: 'bg-emerald-50 text-emerald-600',
    reports: ['Compliance Checklist', 'Violations Log', 'UCITS Limits Report'],
  },
  {
    id: 'accounting',
    title: 'Fund Accounting',
    description: 'NAV, expense allocation, and fee calculations.',
    icon: <Table size={20} />,
    frequency: 'Daily',
    iconBg: 'bg-blue-50 text-blue-600',
    reports: ['Daily NAV Report', 'Monthly P&L Attribution', 'Fee Accrual Statement'],
  },
  {
    id: 'investor',
    title: 'Investor Reports',
    description: 'Client statements and distribution notices.',
    icon: <FileSpreadsheet size={20} />,
    frequency: 'Monthly / Quarterly',
    iconBg: 'bg-violet-50 text-violet-600',
    reports: ['Client Statement', 'Capital Account Statement', 'Distribution Notice'],
  },
  {
    id: 'regulatory',
    title: 'Regulatory Filings',
    description: 'AIFMD, Form PF, EMIR trade reporting.',
    icon: <FileText size={20} />,
    frequency: 'Periodic',
    iconBg: 'bg-rose-50 text-rose-600',
    reports: ['AIFMD Annex IV', 'Form PF', 'EMIR Trade Report'],
  },
];

// ─── Recent reports ───────────────────────────────────────────────────────────

const RECENT_REPORTS = [
  { id: 'r1',  name: 'Daily Performance Summary',  date: '02 Apr 2026', status: 'ready',    format: 'PDF' },
  { id: 'r2',  name: 'Daily VaR Report',           date: '02 Apr 2026', status: 'ready',    format: 'PDF' },
  { id: 'r3',  name: 'Compliance Checklist',       date: '02 Apr 2026', status: 'ready',    format: 'PDF' },
  { id: 'r4',  name: 'Daily NAV Report',           date: '02 Apr 2026', status: 'pending',  format: 'XLS' },
  { id: 'r5',  name: 'Monthly P&L Attribution',    date: '31 Mar 2026', status: 'ready',    format: 'PDF' },
  { id: 'r6',  name: 'Client Statement Q1 2026',   date: '31 Mar 2026', status: 'ready',    format: 'PDF' },
  { id: 'r7',  name: 'AIFMD Annex IV — Q1 2026',  date: '31 Mar 2026', status: 'review',   format: 'XML' },
  { id: 'r8',  name: 'Manager Scorecard — Mar',    date: '31 Mar 2026', status: 'ready',    format: 'PDF' },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ReportsPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div>
        <h2 className="text-xl font-bold text-slate-900">Reports</h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Generate, schedule, and download compliance and performance reports.
        </p>
      </div>

      {/* ── Report categories ────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {CATEGORIES.map((cat) => (
          <div
            key={cat.id}
            className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 hover:border-pvi-300 hover:shadow-md transition-all cursor-pointer group"
          >
            <div className="flex items-start gap-4">
              <div className={cn('flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center', cat.iconBg)}>
                {cat.icon}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-slate-900 group-hover:text-pvi-700 transition-colors">
                  {cat.title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">{cat.description}</p>
                <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                  <Clock size={10} />
                  {cat.frequency}
                </p>
              </div>
            </div>
            <div className="mt-4 space-y-1">
              {cat.reports.map((r) => (
                <div key={r} className="flex items-center justify-between text-xs py-1 border-b border-slate-50 last:border-0">
                  <span className="text-slate-600">{r}</span>
                  <Button variant="ghost" size="xs" rightIcon={<Download size={11} />}>
                    Generate
                  </Button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* ── Recent reports ───────────────────────────────────────────────── */}
      <Card padding="none">
        <div className="px-6 pt-5 pb-3 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">Recent Reports</h3>
          <p className="text-sm text-slate-500 mt-0.5">Generated and ready for download.</p>
        </div>
        <div className="divide-y divide-slate-100">
          {RECENT_REPORTS.map((report) => (
            <div key={report.id} className="flex items-center justify-between px-6 py-3 hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                  <FileText size={14} className="text-slate-500" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{report.name}</p>
                  <p className="text-xs text-slate-400">{report.date}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 ml-4 flex-shrink-0">
                <span className="text-xs font-mono text-slate-400 hidden sm:block">{report.format}</span>
                <Badge
                  variant={
                    report.status === 'ready'   ? 'success' :
                    report.status === 'pending' ? 'warning' : 'info'
                  }
                  size="xs"
                >
                  {report.status}
                </Badge>
                {report.status === 'ready' && (
                  <Button variant="outline" size="xs" leftIcon={<Download size={12} />}>
                    Download
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
