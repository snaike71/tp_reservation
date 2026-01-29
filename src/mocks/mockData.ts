import { Resource, ResourceWithSlots, TimeSlot } from '../types/resource';
import { Reservation, ReservationStatus } from '../types/reservation';
import { User } from '../types/user';
import { AdminStats } from '../types/api';

// Utilisateur de démo
export const mockCurrentUser: User = {
  id: 'user_demo123',
  email: 'marie.martin@email.com',
  firstName: 'Marie',
  lastName: 'Martin',
  role: 'user',
  createdAt: '2024-01-01T10:00:00Z',
};

// Admin de démo
export const mockAdminUser: User = {
  id: 'user_admin456',
  email: 'admin@email.com',
  firstName: 'Admin',
  lastName: 'System',
  role: 'admin',
  createdAt: '2023-12-01T10:00:00Z',
};

// Ressources
export const mockResources: Resource[] = [
  {
    id: 'res-1',
    name: 'Salle Paris',
    description: 'Grande salle de réunion avec vue panoramique sur la ville. Équipée pour les présentations et visioconférences.',
    capacity: 10,
    isActive: true,
    availability: {
      days: ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'],
      startTime: '08:00',
      endTime: '19:00',
    },
    rules: { minDuration: 30, maxDuration: 240 },
  },
  {
    id: 'res-2',
    name: 'Salle Londres',
    description: 'Salle moyenne pour réunions de travail en petit comité.',
    capacity: 6,
    isActive: true,
    availability: {
      days: ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'],
      startTime: '08:00',
      endTime: '19:00',
    },
    rules: { minDuration: 30, maxDuration: 180 },
  },
  {
    id: 'res-3',
    name: 'Salle Berlin',
    description: 'Grande salle équipée pour les conférences et événements.',
    capacity: 20,
    isActive: true,
    availability: {
      days: ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'],
      startTime: '09:00',
      endTime: '18:00',
    },
    rules: { minDuration: 60, maxDuration: 480 },
  },
  {
    id: 'res-4',
    name: 'Salle Tokyo',
    description: 'Petit espace pour les réunions confidentielles ou calls.',
    capacity: 4,
    isActive: true,
    availability: {
      days: ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'],
      startTime: '08:00',
      endTime: '20:00',
    },
    rules: { minDuration: 15, maxDuration: 120 },
  },
  {
    id: 'res-5',
    name: 'Salle New York',
    description: 'Salle moderne avec équipement complet.',
    capacity: 12,
    isActive: false, // Désactivée pour test
    availability: {
      days: ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'],
      startTime: '08:00',
      endTime: '19:00',
    },
    rules: { minDuration: 30, maxDuration: 240 },
  },
];

// Réservations
export let mockReservations: Reservation[] = [
  {
    id: 'resa-1',
    resourceId: 'res-1',
    resourceName: 'Salle Paris',
    userId: 'user_demo123',
    userName: 'Marie Martin',
    date: new Date().toISOString().split('T')[0],
    startTime: '10:00',
    endTime: '11:00',
    title: 'Réunion équipe hebdomadaire',
    status: 'active',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'resa-2',
    resourceId: 'res-2',
    resourceName: 'Salle Londres',
    userId: 'user_demo123',
    userName: 'Marie Martin',
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    startTime: '14:00',
    endTime: '15:00',
    title: 'Call client',
    status: 'active',
    createdAt: new Date(Date.now() - 43200000).toISOString(),
  },
  {
    id: 'resa-3',
    resourceId: 'res-1',
    resourceName: 'Salle Paris',
    userId: 'user_demo123',
    userName: 'Marie Martin',
    date: new Date(Date.now() - 172800000).toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '10:00',
    title: 'Réunion passée',
    status: 'past',
    createdAt: new Date(Date.now() - 259200000).toISOString(),
  },
];

// Générer les créneaux horaires
export function generateTimeSlots(resource: Resource, date: string): TimeSlot[] {
  const slots: TimeSlot[] = [];
  const startHour = parseInt(resource.availability.startTime.split(':')[0]);
  const endHour = parseInt(resource.availability.endTime.split(':')[0]);

  // Réservations pour cette ressource et cette date
  const dayReservations = mockReservations.filter(
    r => r.resourceId === resource.id && r.date === date && r.status !== 'cancelled'
  );

  for (let hour = startHour; hour < endHour; hour++) {
    const start = `${hour.toString().padStart(2, '0')}:00`;
    const end = `${(hour + 1).toString().padStart(2, '0')}:00`;
    
    const reservation = dayReservations.find(r => r.startTime === start);
    
    slots.push({
      start,
      end,
      available: !reservation,
      ...(reservation && { reservedBy: reservation.userName }),
    });
  }

  return slots;
}

// Obtenir une ressource avec ses créneaux
export function getResourceWithSlots(resourceId: string, date: string): ResourceWithSlots | null {
  const resource = mockResources.find(r => r.id === resourceId);
  if (!resource) return null;

  return {
    ...resource,
    slots: generateTimeSlots(resource, date),
  };
}

// Ajouter une réservation
export function addReservation(reservation: Reservation) {
  mockReservations = [...mockReservations, reservation];
}

// Modifier une réservation
export function updateReservation(id: string, updates: Partial<Reservation>) {
  mockReservations = mockReservations.map(r =>
    r.id === id ? { ...r, ...updates } : r
  );
}

// Stats admin
export function getAdminStats(): AdminStats {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const activeCount = mockReservations.filter(r => r.status === 'active').length;
  const cancelledCount = mockReservations.filter(r => r.status === 'cancelled').length;
  
  const thisWeek = mockReservations.filter(r => {
    const resDate = new Date(r.createdAt);
    return resDate >= weekAgo;
  }).length;

  // Ressource la plus utilisée
  const resourceCounts: Record<string, number> = {};
  mockReservations.forEach(r => {
    resourceCounts[r.resourceId] = (resourceCounts[r.resourceId] || 0) + 1;
  });
  
  let mostUsed = null;
  let maxCount = 0;
  Object.entries(resourceCounts).forEach(([resId, count]) => {
    if (count > maxCount) {
      const res = mockResources.find(r => r.id === resId);
      if (res) {
        mostUsed = { id: resId, name: res.name, count };
        maxCount = count;
      }
    }
  });

  return {
    totalReservations: mockReservations.length,
    activeReservations: activeCount,
    cancelledReservations: cancelledCount,
    totalUsers: 45,
    mostUsedResource: mostUsed,
    reservationsThisWeek: thisWeek,
  };
}
