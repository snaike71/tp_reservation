import { apiClient } from './client';
import { Resource, ResourceWithSlots, CreateResourceRequest } from '../types/resource';

export async function getResources(activeOnly?: boolean): Promise<Resource[]> {
  const params = activeOnly ? { active: 'true' } : {};
  const response = await apiClient.get('/resources', { params });
  return response.data.resources;
}

export async function getResource(resourceId: string, date?: string): Promise<ResourceWithSlots> {
  const params = date ? { date } : {};
  const response = await apiClient.get(`/resources/${resourceId}`, { params });
  return response.data;
}

export async function createResource(data: CreateResourceRequest): Promise<Resource> {
  const response = await apiClient.post('/resources', data);
  return response.data;
}

export async function updateResource(resourceId: string, data: Partial<CreateResourceRequest>): Promise<Resource> {
  const response = await apiClient.put(`/resources/${resourceId}`, data);
  return response.data;
}

export async function deleteResource(resourceId: string): Promise<void> {
  await apiClient.delete(`/resources/${resourceId}`);
}
