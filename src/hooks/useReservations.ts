import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as api from '../api';
import { CreateReservationRequest, UpdateReservationRequest } from '../types/reservation';

export function useMyReservations(status?: string) {
  return useQuery({
    queryKey: ['myReservations', status],
    queryFn: () => api.getMyReservations(status),
  });
}

export function useReservation(reservationId: string | undefined) {
  return useQuery({
    queryKey: ['reservation', reservationId],
    queryFn: () => api.getReservation(reservationId!),
    enabled: !!reservationId,
  });
}

export function useCreateReservation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateReservationRequest) => api.createReservation(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['myReservations'] });
      queryClient.invalidateQueries({ queryKey: ['resource', data.resourceId] });
    },
  });
}

export function useUpdateReservation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateReservationRequest }) =>
      api.updateReservation(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myReservations'] });
      queryClient.invalidateQueries({ queryKey: ['reservation'] });
    },
  });
}

export function useCancelReservation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.cancelReservation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myReservations'] });
      queryClient.invalidateQueries({ queryKey: ['reservation'] });
    },
  });
}

// Admin
export function useAllReservations() {
  return useQuery({
    queryKey: ['allReservations'],
    queryFn: () => api.getAllReservations(),
  });
}
