import { useQuery } from '@tanstack/react-query';
import * as api from '../api';

export function useAdminStats() {
  return useQuery({
    queryKey: ['adminStats'],
    queryFn: () => api.getAdminStats(),
  });
}
