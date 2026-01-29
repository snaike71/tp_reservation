import { User } from '../types/user';
import { apiClient } from './client';

export async function getCurrentUser(): Promise<User> {
  const response = await apiClient.get<User>('/users/me');
  return response.data;
}

export async function deleteAccount(): Promise<void> {
  await apiClient.delete('/users/me');
}
