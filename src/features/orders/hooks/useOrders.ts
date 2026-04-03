import { useQuery } from '@tanstack/react-query';
import { ordersService, type OrderFilters } from '../../../services/orders.service';

export const ORDER_QUERY_KEYS = {
  all:    (filters?: OrderFilters) => ['orders', filters] as const,
  detail: (id: string)             => ['orders', id]      as const,
};

export function useOrders(filters?: OrderFilters) {
  return useQuery({
    queryKey: ORDER_QUERY_KEYS.all(filters),
    queryFn:  () => ordersService.getOrders(filters),
  });
}
