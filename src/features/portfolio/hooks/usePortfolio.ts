import { useQuery } from '@tanstack/react-query';
import { portfolioService } from '../../../services/portfolio.service';

export const PORTFOLIO_QUERY_KEYS = {
  all:       ['portfolios']                          as const,
  detail:    (id: string) => ['portfolios', id]     as const,
  positions: (id: string) => ['portfolios', id, 'positions'] as const,
};

export function usePortfolios() {
  return useQuery({
    queryKey: PORTFOLIO_QUERY_KEYS.all,
    queryFn:  portfolioService.getPortfolios,
  });
}

export function usePortfolio(id: string) {
  return useQuery({
    queryKey: PORTFOLIO_QUERY_KEYS.detail(id),
    queryFn:  () => portfolioService.getPortfolioById(id),
    enabled:  !!id,
  });
}

export function usePositions(portfolioId: string) {
  return useQuery({
    queryKey: PORTFOLIO_QUERY_KEYS.positions(portfolioId),
    queryFn:  () => portfolioService.getPositions(portfolioId),
    enabled:  !!portfolioId,
  });
}
