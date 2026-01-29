import { apiClient } from './client';
import { AdminStats } from '../types/api';

export async function getAdminStats(): Promise<AdminStats> {
  const response = await apiClient.get('/admin/stats');
  return response.data;
}
