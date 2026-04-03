import { useState } from 'react';
import {
  ChevronUp, ChevronDown,
  ChevronLeft, ChevronRight,
  ChevronsLeft, ChevronsRight,
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { LoadingSpinner } from './LoadingSpinner';

// ─── Column definition ────────────────────────────────────────────────────────

export interface Column<T> {
  key: string;
  header: string;
  /** Custom cell renderer */
  cell?: (row: T) => React.ReactNode;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
  width?: string;
  className?: string;
}

// ─── Props ────────────────────────────────────────────────────────────────────

export interface PaginationConfig {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
}

export interface DataTableProps<T extends Record<string, unknown>> {
  data: T[];
  columns: Column<T>[];
  rowKey?: (row: T) => string;
  loading?: boolean;
  pagination?: PaginationConfig;
  onRowClick?: (row: T) => void;
  rowClassName?: (row: T) => string | undefined;
  emptyMessage?: string;
  stickyHeader?: boolean;
}

// ─── Internal sort state ──────────────────────────────────────────────────────

type SortDir = 'asc' | 'desc';
interface SortState { key: string; dir: SortDir }

// ─── Component ────────────────────────────────────────────────────────────────

export function DataTable<T extends Record<string, unknown>>({
  data,
  columns,
  rowKey,
  loading,
  pagination,
  onRowClick,
  rowClassName,
  emptyMessage = 'No data available.',
  stickyHeader = false,
}: DataTableProps<T>) {
  const [sort, setSort] = useState<SortState | null>(null);

  function handleSortToggle(key: string) {
    setSort((prev) =>
      prev?.key === key
        ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: 'asc' },
    );
  }

  const sorted = sort
    ? [...data].sort((a, b) => {
        const av = a[sort.key];
        const bv = b[sort.key];
        if (av === bv) return 0;
        const cmp =
          typeof av === 'number' && typeof bv === 'number'
            ? av - bv
            : String(av).localeCompare(String(bv));
        return sort.dir === 'asc' ? cmp : -cmp;
      })
    : data;

  const alignMap = { left: 'text-left', center: 'text-center', right: 'text-right' } as const;

  const totalPages = pagination
    ? Math.max(1, Math.ceil(pagination.total / pagination.pageSize))
    : 1;

  const pageNumbers = (): number[] => {
    if (!pagination) return [];
    const range: number[] = [];
    const start = Math.max(1, Math.min(pagination.page - 2, totalPages - 4));
    for (let i = start; i <= Math.min(start + 4, totalPages); i++) range.push(i);
    return range;
  };

  return (
    <div className="overflow-hidden">
      {/* ── Table ─────────────────────────────────────────────────────── */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className={cn('border-b border-slate-200 bg-slate-50/80', stickyHeader && 'sticky top-0 z-10')}>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn(
                    'px-4 py-2.5 font-semibold text-slate-500 whitespace-nowrap text-xs uppercase tracking-wide',
                    alignMap[col.align ?? 'left'],
                    col.sortable && 'cursor-pointer select-none hover:text-slate-800 transition-colors',
                    col.className,
                  )}
                  style={{ width: col.width }}
                  onClick={() => col.sortable && handleSortToggle(col.key)}
                >
                  <span
                    className={cn(
                      'inline-flex items-center gap-0.5',
                      col.align === 'right' && 'flex-row-reverse',
                    )}
                  >
                    {col.header}
                    {col.sortable && (
                      <span className="inline-flex flex-col ml-0.5">
                        <ChevronUp
                          size={9}
                          className={cn(
                            sort?.key === col.key && sort.dir === 'asc'
                              ? 'text-pvi-600'
                              : 'text-slate-300',
                          )}
                        />
                        <ChevronDown
                          size={9}
                          className={cn(
                            sort?.key === col.key && sort.dir === 'desc'
                              ? 'text-pvi-600'
                              : 'text-slate-300',
                          )}
                        />
                      </span>
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={columns.length} className="py-16">
                  <LoadingSpinner size="md" className="mx-auto" />
                </td>
              </tr>
            ) : sorted.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="py-16 text-center text-sm text-slate-400"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              sorted.map((row, idx) => {
                const key = rowKey ? rowKey(row) : String(row.id ?? idx);
                return (
                  <tr
                    key={key}
                    className={cn(
                      'transition-colors',
                      onRowClick && 'cursor-pointer hover:bg-slate-50',
                      rowClassName?.(row),
                    )}
                    onClick={() => onRowClick?.(row)}
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={cn(
                          'px-4 py-3 text-slate-700',
                          alignMap[col.align ?? 'left'],
                          col.className,
                        )}
                      >
                        {col.cell ? col.cell(row) : String(row[col.key] ?? '')}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ── Pagination ────────────────────────────────────────────────── */}
      {pagination && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 bg-slate-50/50">
          <p className="text-xs text-slate-500">
            {pagination.total === 0
              ? 'No results'
              : `Showing ${Math.min((pagination.page - 1) * pagination.pageSize + 1, pagination.total)}` +
                `–${Math.min(pagination.page * pagination.pageSize, pagination.total)}` +
                ` of ${pagination.total}`}
          </p>

          <div className="flex items-center gap-0.5">
            {/* First */}
            <PageBtn
              onClick={() => pagination.onPageChange(1)}
              disabled={pagination.page === 1}
            >
              <ChevronsLeft size={14} />
            </PageBtn>
            {/* Prev */}
            <PageBtn
              onClick={() => pagination.onPageChange(pagination.page - 1)}
              disabled={pagination.page === 1}
            >
              <ChevronLeft size={14} />
            </PageBtn>
            {/* Pages */}
            {pageNumbers().map((p) => (
              <PageBtn
                key={p}
                onClick={() => pagination.onPageChange(p)}
                active={p === pagination.page}
              >
                {p}
              </PageBtn>
            ))}
            {/* Next */}
            <PageBtn
              onClick={() => pagination.onPageChange(pagination.page + 1)}
              disabled={pagination.page === totalPages}
            >
              <ChevronRight size={14} />
            </PageBtn>
            {/* Last */}
            <PageBtn
              onClick={() => pagination.onPageChange(totalPages)}
              disabled={pagination.page === totalPages}
            >
              <ChevronsRight size={14} />
            </PageBtn>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Internal page button ─────────────────────────────────────────────────────

function PageBtn({
  children,
  onClick,
  disabled,
  active,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  active?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'w-7 h-7 flex items-center justify-center rounded text-xs font-medium transition-colors',
        active
          ? 'bg-pvi-600 text-white'
          : 'text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed',
      )}
    >
      {children}
    </button>
  );
}
