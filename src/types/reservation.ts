export type ReservationStatus = 'active' | 'modified' | 'cancelled' | 'past';

export interface Reservation {
  id: string;
  resourceId: string;
  resourceName: string;
  userId: string;
  userName: string;
  date: string;
  startTime: string;
  endTime: string;
  title?: string;
  status: ReservationStatus;
  createdAt: string;
  modifiedAt?: string;
  cancelledAt?: string;
}

export interface CreateReservationRequest {
  resourceId: string;
  date: string;
  startTime: string;
  endTime: string;
  title?: string;
}

export interface UpdateReservationRequest {
  date?: string;
  startTime?: string;
  endTime?: string;
  title?: string;
}
