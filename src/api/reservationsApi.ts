import { apiClient } from './client';
import { Reservation, CreateReservationRequest, UpdateReservationRequest } from '../types/reservation';

export async function getMyReservations(status?: string): Promise<Reservation[]> {
  const params = status ? { status } : {};
  const response = await apiClient.get('/reservations/me', { params });
  return response.data.reservations;
}

export async function getReservation(reservationId: string): Promise<Reservation> {
  const response = await apiClient.get(`/reservations/${reservationId}`);
  return response.data;
}

export async function createReservation(data: CreateReservationRequest): Promise<Reservation> {
  const response = await apiClient.post('/reservations', data);
  return response.data;
}

export async function updateReservation(reservationId: string, data: UpdateReservationRequest): Promise<Reservation> {
  const response = await apiClient.put(`/reservations/${reservationId}`, data);
  return response.data;
}

export async function cancelReservation(reservationId: string): Promise<Reservation> {
  const response = await apiClient.delete(`/reservations/${reservationId}`);
  return response.data;
}

// Admin
export async function getAllReservations(): Promise<Reservation[]> {
  const response = await apiClient.get('/admin/reservations');
  return response.data.reservations;
}
