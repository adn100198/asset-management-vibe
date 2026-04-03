import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../../../services/dashboard.service';

export const DASHBOARD_QUERY_KEYS = {
  stats:       ['dashboard', 'stats']       as const,
  performance: (period: string) => ['dashboard', 'performance', period] as const,
  allocation:  ['dashboard', 'allocation']  as const,
};

export function useDashboardStats() {
  return useQuery({
    queryKey: DASHBOARD_QUERY_KEYS.stats,
    queryFn:  dashboardService.getStats,
  });
}

export function usePerformanceData(period = '1Y') {
  return useQuery({
    queryKey: DASHBOARD_QUERY_KEYS.performance(period),
    queryFn:  () => dashboardService.getPerformanceChart(period),
  });
}

export function useAllocationData() {
  return useQuery({
    queryKey: DASHBOARD_QUERY_KEYS.allocation,
    queryFn:  dashboardService.getAllocation,
  });
}
