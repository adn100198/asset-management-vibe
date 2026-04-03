import { apiClient } from '../lib/axios';
import type { Order, OrderStatus, OrderSide } from '../types';
import { MOCK_ORDERS } from './mock-data';

const USE_MOCK = import.meta.env.DEV;

export interface OrderFilters {
  status?: OrderStatus;
  side?: OrderSide;
  portfolioId?: string;
  symbol?: string;
}

export const ordersService = {
  getOrders: async (filters?: OrderFilters): Promise<Order[]> => {
    if (USE_MOCK) {
      let result = [...MOCK_ORDERS];
      if (filters?.status)      result = result.filter((o) => o.status      === filters.status);
      if (filters?.side)        result = result.filter((o) => o.side        === filters.side);
      if (filters?.portfolioId) result = result.filter((o) => o.portfolioId === filters.portfolioId);
      if (filters?.symbol)      result = result.filter((o) =>
        o.symbol.toLowerCase().includes(filters.symbol!.toLowerCase()),
      );
      return result;
    }
    const { data } = await apiClient.get<Order[]>('/orders', { params: filters });
    return data;
  },

  getOrderById: async (id: string): Promise<Order> => {
    if (USE_MOCK) {
      const found = MOCK_ORDERS.find((o) => o.id === id);
      if (!found) throw new Error(`Order ${id} not found`);
      return found;
    }
    const { data } = await apiClient.get<Order>(`/orders/${id}`);
    return data;
  },

  cancelOrder: async (id: string): Promise<void> => {
    await apiClient.post(`/orders/${id}/cancel`);
  },
};
