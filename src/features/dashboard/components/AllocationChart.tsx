import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  type TooltipProps,
} from 'recharts';
import type { AllocationSlice } from '../../../types';
import { formatAum } from '../../../utils/format';
import { Skeleton } from '../../../components/ui/LoadingSpinner';

const COLORS = ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#64748b'];

function CustomTooltip({ active, payload }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload as AllocationSlice;
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-2.5 shadow-lg text-xs">
      <p className="font-semibold text-slate-700">{d?.name}</p>
      <p className="text-slate-500 mt-0.5">{d?.value.toFixed(1)}%</p>
      <p className="font-mono text-slate-700">{formatAum(d?.amount ?? 0)}</p>
    </div>
  );
}

interface AllocationChartProps {
  data?: AllocationSlice[];
  loading?: boolean;
}

export function AllocationChart({ data, loading }: AllocationChartProps) {
  if (loading) return <Skeleton className="h-64 w-full rounded-xl" />;

  return (
    <div className="flex flex-col items-center gap-3">
      <ResponsiveContainer width="100%" height={180}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={80}
            paddingAngle={2}
            dataKey="value"
            strokeWidth={0}
          >
            {data?.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>

      {/* Legend */}
      <div className="w-full space-y-1.5">
        {data?.map((slice, i) => (
          <div key={slice.name} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full flex-shrink-0"
                style={{ background: COLORS[i % COLORS.length] }}
              />
              <span className="text-slate-600">{slice.name}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-slate-500">{formatAum(slice.amount)}</span>
              <span
                className="font-semibold tabular-nums"
                style={{ color: COLORS[i % COLORS.length] }}
              >
                {slice.value.toFixed(1)}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
