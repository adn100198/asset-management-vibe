import { apiClient } from '../lib/axios';
import type { Portfolio, Position } from '../types';
import { MOCK_PORTFOLIOS } from './mock-data';

const USE_MOCK = import.meta.env.DEV;

export const portfolioService = {
  getPortfolios: async (): Promise<Portfolio[]> => {
    if (USE_MOCK) return MOCK_PORTFOLIOS;
    const { data } = await apiClient.get<Portfolio[]>('/portfolios');
    return data;
  },

  getPortfolioById: async (id: string): Promise<Portfolio> => {
    if (USE_MOCK) {
      const found = MOCK_PORTFOLIOS.find((p) => p.id === id);
      if (!found) throw new Error(`Portfolio ${id} not found`);
      return found;
    }
    const { data } = await apiClient.get<Portfolio>(`/portfolios/${id}`);
    return data;
  },

  getPositions: async (portfolioId: string): Promise<Position[]> => {
    if (USE_MOCK) {
      const portfolio = MOCK_PORTFOLIOS.find((p) => p.id === portfolioId);
      return portfolio?.positions ?? [];
    }
    const { data } = await apiClient.get<Position[]>(
      `/portfolios/${portfolioId}/positions`,
    );
    return data;
  },

  createPortfolio: async (payload: Omit<Portfolio, 'id' | 'positions'>): Promise<Portfolio> => {
    const { data } = await apiClient.post<Portfolio>('/portfolios', payload);
    return data;
  },
};
