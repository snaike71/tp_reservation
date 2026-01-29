import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, adminMiddleware } from '../middleware/auth';

const router = Router();

// Helper pour parser les jours (compatible SQLite/PostgreSQL)
function parseDays(days: string | string[]): string[] {
  if (Array.isArray(days)) return days;
  try {
    return JSON.parse(days);
  } catch {
    return days.split(',');
  }
}

// Helper pour stocker les jours
function stringifyDays(days: string[]): string | string[] {
  // PostgreSQL supporte les arrays, SQLite non
  const isPostgres = process.env.DATABASE_URL?.includes('postgresql');
  return isPostgres ? days : JSON.stringify(days);
}

// GET /api/resources - Liste des ressources
router.get('/', async (req: Request, res: Response) => {
  try {
    const prisma: PrismaClient = (req as any).prisma;
    const activeOnly = req.query.active === 'true';

    const resources = await prisma.resource.findMany({
      where: activeOnly ? { isActive: true } : undefined,
      orderBy: { name: 'asc' },
    });

    // Formater pour le frontend
    const formatted = resources.map(r => ({
      id: r.id,
      name: r.name,
      description: r.description,
      capacity: r.capacity,
      isActive: r.isActive,
      availability: {
        days: parseDays(r.days as any),
        startTime: r.startTime,
        endTime: r.endTime,
      },
      rules: {
        minDuration: r.minDuration,
        maxDuration: r.maxDuration,
      },
    }));

    res.json({ resources: formatted });
  } catch (error) {
    console.error('Error fetching resources:', error);
    res.status(500).json({
      error: { code: 'SERVER_ERROR', message: 'Erreur serveur' },
    });
  }
});

// GET /api/resources/:id - Détail d'une ressource avec créneaux
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const prisma: PrismaClient = (req as any).prisma;
    const { id } = req.params;
    const date = req.query.date as string || new Date().toISOString().split('T')[0];

    const resource = await prisma.resource.findUnique({
      where: { id },
    });

    if (!resource) {
      return res.status(404).json({
        error: { code: 'RESOURCE_NOT_FOUND', message: 'Ressource non trouvée' },
      });
    }

    // Récupérer les réservations pour cette date
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const reservations = await prisma.reservation.findMany({
      where: {
        resourceId: id,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
        status: { not: 'CANCELLED' },
      },
      include: { user: true },
    });

    // Générer les créneaux
    const startHour = parseInt(resource.startTime.split(':')[0]);
    const endHour = parseInt(resource.endTime.split(':')[0]);
    const slots = [];

    for (let hour = startHour; hour < endHour; hour++) {
      const start = `${hour.toString().padStart(2, '0')}:00`;
      const end = `${(hour + 1).toString().padStart(2, '0')}:00`;
      
      const reservation = reservations.find(r => r.startTime === start);
      
      slots.push({
        start,
        end,
        available: !reservation,
        reservedBy: reservation ? `${reservation.user.firstName || ''} ${reservation.user.lastName || ''}`.trim() : undefined,
      });
    }

    res.json({
      id: resource.id,
      name: resource.name,
      description: resource.description,
      capacity: resource.capacity,
      isActive: resource.isActive,
      availability: {
        days: parseDays(resource.days as any),
        startTime: resource.startTime,
        endTime: resource.endTime,
      },
      rules: {
        minDuration: resource.minDuration,
        maxDuration: resource.maxDuration,
      },
      slots,
    });
  } catch (error) {
    console.error('Error fetching resource:', error);
    res.status(500).json({
      error: { code: 'SERVER_ERROR', message: 'Erreur serveur' },
    });
  }
});

// POST /api/resources - Créer une ressource (admin)
router.post('/', authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
  try {
    const prisma: PrismaClient = (req as any).prisma;
    const { name, description, capacity, isActive, availability, rules } = req.body;

    const resource = await prisma.resource.create({
      data: {
        name,
        description,
        capacity,
        isActive: isActive ?? true,
        startTime: availability.startTime,
        endTime: availability.endTime,
        days: stringifyDays(availability.days) as any,
        minDuration: rules?.minDuration || 30,
        maxDuration: rules?.maxDuration || 240,
      },
    });

    res.status(201).json(resource);
  } catch (error) {
    console.error('Error creating resource:', error);
    res.status(500).json({
      error: { code: 'SERVER_ERROR', message: 'Erreur serveur' },
    });
  }
});

// PUT /api/resources/:id - Modifier une ressource (admin)
router.put('/:id', authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
  try {
    const prisma: PrismaClient = (req as any).prisma;
    const { id } = req.params;
    const data = req.body;

    const resource = await prisma.resource.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.description && { description: data.description }),
        ...(data.capacity && { capacity: data.capacity }),
        ...(typeof data.isActive === 'boolean' && { isActive: data.isActive }),
        ...(data.availability?.startTime && { startTime: data.availability.startTime }),
        ...(data.availability?.endTime && { endTime: data.availability.endTime }),
        ...(data.availability?.days && { days: stringifyDays(data.availability.days) as any }),
      },
    });

    res.json(resource);
  } catch (error) {
    console.error('Error updating resource:', error);
    res.status(500).json({
      error: { code: 'SERVER_ERROR', message: 'Erreur serveur' },
    });
  }
});

// DELETE /api/resources/:id - Supprimer une ressource (admin)
router.delete('/:id', authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
  try {
    const prisma: PrismaClient = (req as any).prisma;
    const { id } = req.params;

    await prisma.resource.delete({ where: { id } });

    res.json({ message: 'Ressource supprimée' });
  } catch (error) {
    console.error('Error deleting resource:', error);
    res.status(500).json({
      error: { code: 'SERVER_ERROR', message: 'Erreur serveur' },
    });
  }
});

export { router as resourcesRouter };
