import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as api from '../api';
import { CreateResourceRequest } from '../types/resource';

export function useResources(activeOnly?: boolean) {
  return useQuery({
    queryKey: ['resources', { activeOnly }],
    queryFn: () => api.getResources(activeOnly),
  });
}

export function useResource(resourceId: string | undefined, date?: string) {
  return useQuery({
    queryKey: ['resource', resourceId, date],
    queryFn: () => api.getResource(resourceId!, date),
    enabled: !!resourceId,
  });
}

export function useCreateResource() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateResourceRequest) => api.createResource(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resources'] });
    },
  });
}

export function useUpdateResource() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateResourceRequest> }) =>
      api.updateResource(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resources'] });
      queryClient.invalidateQueries({ queryKey: ['resource'] });
    },
  });
}

export function useDeleteResource() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteResource(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resources'] });
    },
  });
}
