import { apiClient } from '../lib/axios';
import type { DashboardStats, ChartDataPoint, AllocationSlice } from '../types';
import {
  MOCK_DASHBOARD_STATS,
  MOCK_PERFORMANCE_DATA,
  MOCK_ALLOCATION,
} from './mock-data';

const USE_MOCK = import.meta.env.DEV;

export const dashboardService = {
  getStats: async (): Promise<DashboardStats> => {
    if (USE_MOCK) return MOCK_DASHBOARD_STATS;
    const { data } = await apiClient.get<DashboardStats>('/dashboard/stats');
    return data;
  },

  getPerformanceChart: async (_period = '1Y'): Promise<ChartDataPoint[]> => {
    if (USE_MOCK) return MOCK_PERFORMANCE_DATA;
    const { data } = await apiClient.get<ChartDataPoint[]>('/dashboard/performance', {
      params: { period: _period },
    });
    return data;
  },

  getAllocation: async (): Promise<AllocationSlice[]> => {
    if (USE_MOCK) return MOCK_ALLOCATION;
    const { data } = await apiClient.get<AllocationSlice[]>('/dashboard/allocation');
    return data;
  },
};
