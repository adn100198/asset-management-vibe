import { apiClient } from '../lib/axios';
import type { RiskMetric, NavRecord, Investor } from '../types';
import { MOCK_RISK_METRICS, MOCK_NAV_RECORDS, MOCK_INVESTORS } from './mock-data';

const USE_MOCK = import.meta.env.DEV;

export const riskService = {
  getRiskMetrics: async (): Promise<RiskMetric[]> => {
    if (USE_MOCK) return MOCK_RISK_METRICS;
    const { data } = await apiClient.get<RiskMetric[]>('/risk/metrics');
    return data;
  },
};

export const fundAccountingService = {
  getNavRecords: async (): Promise<NavRecord[]> => {
    if (USE_MOCK) return MOCK_NAV_RECORDS;
    const { data } = await apiClient.get<NavRecord[]>('/fund-accounting/nav');
    return data;
  },
};

export const investorService = {
  getInvestors: async (): Promise<Investor[]> => {
    if (USE_MOCK) return MOCK_INVESTORS;
    const { data } = await apiClient.get<Investor[]>('/investors');
    return data;
  },
};
