import { TrendingDown, TrendingUp } from 'lucide-react';
import { cn } from '../../utils/cn';

interface StatCardProps {
  title: string;
  value: string;
  /** Change value as a number (e.g. 2.37) */
  change?: number;
  changeLabel?: string;
  /** Explicit override — defaults to sign of `change` */
  positive?: boolean;
  icon?: React.ReactNode;
  iconBg?: string;
  className?: string;
}

export function StatCard({
  title,
  value,
  change,
  changeLabel,
  positive,
  icon,
  iconBg = 'bg-pvi-50 text-pvi-600',
  className,
}: StatCardProps) {
  const isPositive = positive ?? (change !== undefined ? change >= 0 : undefined);
  const TrendIcon  = isPositive ? TrendingUp : TrendingDown;
  const trendColor = isPositive === true  ? 'text-emerald-600'
                   : isPositive === false ? 'text-red-500'
                   : 'text-slate-500';

  return (
    <div
      className={cn(
        'bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex items-start gap-4 animate-fade-in',
        className,
      )}
    >
      {icon && (
        <div className={cn('flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center', iconBg)}>
          {icon}
        </div>
      )}

      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide truncate">
          {title}
        </p>
        <p className="mt-1 text-2xl font-bold text-slate-900 font-mono tabular-nums leading-none">
          {value}
        </p>
        {change !== undefined && (
          <div className={cn('flex items-center gap-1 mt-1.5 text-xs font-medium', trendColor)}>
            <TrendIcon size={12} />
            <span>
              {change >= 0 ? '+' : ''}
              {change.toFixed(2)}%
            </span>
            {changeLabel && (
              <span className="text-slate-400 font-normal">{changeLabel}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
