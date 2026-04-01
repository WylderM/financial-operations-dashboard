import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

export function useDashboardOverview(startDate?: string, endDate?: string) {
  return useQuery({
    queryKey: ['dashboard', 'overview', startDate, endDate],
    queryFn: async () => {
      const { data } = await api.get('/dashboard/overview', {
        params: { startDate, endDate },
      });
      return data;
    },
  });
}

export function useCashFlow(months = 6) {
  return useQuery({
    queryKey: ['dashboard', 'cash-flow', months],
    queryFn: async () => {
      const { data } = await api.get('/dashboard/cash-flow', { params: { months } });
      return data;
    },
  });
}

export function useDashboardAlerts() {
  return useQuery({
    queryKey: ['dashboard', 'alerts'],
    queryFn: async () => {
      const { data } = await api.get('/dashboard/alerts');
      return data;
    },
  });
}
