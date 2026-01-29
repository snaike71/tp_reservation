import { Resource, ResourceWithSlots, CreateResourceRequest } from '../types/resource';
import { Reservation, CreateReservationRequest, UpdateReservationRequest } from '../types/reservation';
import { User } from '../types/user';
import { ApiErrorResponse, ErrorCodes, AdminStats } from '../types/api';
import {
  mockResources,
  mockReservations,
  mockCurrentUser,
  getResourceWithSlots,
  addReservation,
  updateReservation,
  getAdminStats,
} from './mockData';

// Délai réseau simulé
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const NETWORK_DELAY = 600;

// === USERS ===

export async function fetchCurrentUser(): Promise<User> {
  await delay(NETWORK_DELAY);
  return mockCurrentUser;
}

export async function deleteCurrentUser(): Promise<{ message: string }> {
  await delay(NETWORK_DELAY);
  return { message: 'Compte supprimé avec succès.' };
}

// === RESOURCES ===

export async function fetchResources(activeOnly?: boolean): Promise<{ resources: Resource[] }> {
  await delay(NETWORK_DELAY);
  let resources = mockResources;
  if (activeOnly) {
    resources = resources.filter(r => r.isActive);
  }
  return { resources };
}

export async function fetchResource(resourceId: string, date?: string): Promise<ResourceWithSlots> {
  await delay(NETWORK_DELAY);
  const targetDate = date || new Date().toISOString().split('T')[0];
  const resource = getResourceWithSlots(resourceId, targetDate);

  if (!resource) {
    throw {
      error: {
        code: ErrorCodes.RESOURCE_NOT_FOUND,
        message: 'Cette ressource n\'existe pas.',
      },
    } as ApiErrorResponse;
  }

  return resource;
}

export async function createResource(data: CreateResourceRequest): Promise<Resource> {
  await delay(NETWORK_DELAY);
  const newResource: Resource = {
    ...data,
    id: `res-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  mockResources.push(newResource);
  return newResource;
}

export async function updateResource(resourceId: string, data: Partial<CreateResourceRequest>): Promise<Resource> {
  await delay(NETWORK_DELAY);
  const index = mockResources.findIndex(r => r.id === resourceId);
  if (index === -1) {
    throw {
      error: { code: ErrorCodes.RESOURCE_NOT_FOUND, message: 'Cette ressource n\'existe pas.' },
    } as ApiErrorResponse;
  }
  mockResources[index] = { ...mockResources[index], ...data, updatedAt: new Date().toISOString() };
  return mockResources[index];
}

export async function deleteResource(resourceId: string): Promise<{ message: string }> {
  await delay(NETWORK_DELAY);
  const index = mockResources.findIndex(r => r.id === resourceId);
  if (index === -1) {
    throw {
      error: { code: ErrorCodes.RESOURCE_NOT_FOUND, message: 'Cette ressource n\'existe pas.' },
    } as ApiErrorResponse;
  }
  mockResources.splice(index, 1);
  return { message: 'Ressource supprimée.' };
}

// === RESERVATIONS ===

export async function fetchMyReservations(status?: string): Promise<{ reservations: Reservation[] }> {
  await delay(NETWORK_DELAY);
  let reservations = mockReservations.filter(r => r.userId === mockCurrentUser.id);
  
  if (status) {
    reservations = reservations.filter(r => r.status === status);
  }

  // Tri par date décroissante
  reservations.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return { reservations };
}

export async function fetchReservation(reservationId: string): Promise<Reservation> {
  await delay(NETWORK_DELAY);
  const reservation = mockReservations.find(r => r.id === reservationId);

  if (!reservation) {
    throw {
      error: { code: ErrorCodes.RESERVATION_NOT_FOUND, message: 'Cette réservation n\'existe pas.' },
    } as ApiErrorResponse;
  }

  // Vérifier accès (seulement ses propres réservations ou admin)
  if (reservation.userId !== mockCurrentUser.id && mockCurrentUser.role !== 'admin') {
    throw {
      error: { code: ErrorCodes.FORBIDDEN, message: 'Vous n\'avez pas accès à cette réservation.' },
    } as ApiErrorResponse;
  }

  return reservation;
}

export async function createReservation(data: CreateReservationRequest): Promise<Reservation> {
  await delay(NETWORK_DELAY);

  // Vérifier que la ressource existe
  const resource = mockResources.find(r => r.id === data.resourceId);
  if (!resource) {
    throw {
      error: { code: ErrorCodes.RESOURCE_NOT_FOUND, message: 'Cette ressource n\'existe pas.' },
    } as ApiErrorResponse;
  }

  // Vérifier date pas dans le passé
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (new Date(data.date) < today) {
    throw {
      error: { code: ErrorCodes.PAST_DATE, message: 'Impossible de réserver une date passée.' },
    } as ApiErrorResponse;
  }

  // Vérifier créneau disponible
  const conflict = mockReservations.find(
    r => r.resourceId === data.resourceId &&
         r.date === data.date &&
         r.startTime === data.startTime &&
         r.status !== 'cancelled'
  );
  if (conflict) {
    throw {
      error: { code: ErrorCodes.SLOT_UNAVAILABLE, message: 'Ce créneau n\'est plus disponible.' },
    } as ApiErrorResponse;
  }

  const newReservation: Reservation = {
    id: `resa-${Date.now()}`,
    resourceId: data.resourceId,
    resourceName: resource.name,
    userId: mockCurrentUser.id,
    userName: `${mockCurrentUser.firstName} ${mockCurrentUser.lastName}`,
    date: data.date,
    startTime: data.startTime,
    endTime: data.endTime,
    title: data.title,
    status: 'active',
    createdAt: new Date().toISOString(),
  };

  addReservation(newReservation);
  return newReservation;
}

export async function updateReservationApi(
  reservationId: string,
  data: UpdateReservationRequest
): Promise<Reservation> {
  await delay(NETWORK_DELAY);

  const reservation = mockReservations.find(r => r.id === reservationId);
  if (!reservation) {
    throw {
      error: { code: ErrorCodes.RESERVATION_NOT_FOUND, message: 'Cette réservation n\'existe pas.' },
    } as ApiErrorResponse;
  }

  if (reservation.userId !== mockCurrentUser.id) {
    throw {
      error: { code: ErrorCodes.FORBIDDEN, message: 'Vous ne pouvez pas modifier cette réservation.' },
    } as ApiErrorResponse;
  }

  // Vérifier nouveau créneau si changé
  if (data.date || data.startTime) {
    const newDate = data.date || reservation.date;
    const newStart = data.startTime || reservation.startTime;
    
    const conflict = mockReservations.find(
      r => r.id !== reservationId &&
           r.resourceId === reservation.resourceId &&
           r.date === newDate &&
           r.startTime === newStart &&
           r.status !== 'cancelled'
    );
    if (conflict) {
      throw {
        error: { code: ErrorCodes.SLOT_UNAVAILABLE, message: 'Ce créneau n\'est plus disponible.' },
      } as ApiErrorResponse;
    }
  }

  updateReservation(reservationId, {
    ...data,
    status: 'modified',
    modifiedAt: new Date().toISOString(),
  });

  return mockReservations.find(r => r.id === reservationId)!;
}

export async function cancelReservation(reservationId: string): Promise<Reservation> {
  await delay(NETWORK_DELAY);

  const reservation = mockReservations.find(r => r.id === reservationId);
  if (!reservation) {
    throw {
      error: { code: ErrorCodes.RESERVATION_NOT_FOUND, message: 'Cette réservation n\'existe pas.' },
    } as ApiErrorResponse;
  }

  if (reservation.userId !== mockCurrentUser.id && mockCurrentUser.role !== 'admin') {
    throw {
      error: { code: ErrorCodes.FORBIDDEN, message: 'Vous ne pouvez pas annuler cette réservation.' },
    } as ApiErrorResponse;
  }

  updateReservation(reservationId, {
    status: 'cancelled',
    cancelledAt: new Date().toISOString(),
  });

  return mockReservations.find(r => r.id === reservationId)!;
}

// === ADMIN ===

export async function fetchAllReservations(): Promise<{ reservations: Reservation[] }> {
  await delay(NETWORK_DELAY);
  const sorted = [...mockReservations].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return { reservations: sorted };
}

export async function fetchAdminStats(): Promise<AdminStats> {
  await delay(NETWORK_DELAY);
  return getAdminStats();
}
