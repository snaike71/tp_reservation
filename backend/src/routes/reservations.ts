import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth';
import { sendEmail, emailTemplates } from '../services/email';

const router = Router();

// Toutes les routes nécessitent une authentification
router.use(authMiddleware);

// GET /api/reservations/me - Mes réservations
router.get('/me', async (req: Request, res: Response) => {
  try {
    const prisma: PrismaClient = (req as any).prisma;
    const user = (req as any).user;
    const status = req.query.status as string;

    const reservations = await prisma.reservation.findMany({
      where: {
        userId: user.id,
        ...(status && { status: status.toUpperCase() as any }),
      },
      include: { resource: true },
      orderBy: { date: 'desc' },
    });

    // Formater pour le frontend
    const formatted = reservations.map(r => ({
      id: r.id,
      resourceId: r.resourceId,
      resourceName: r.resource.name,
      userId: r.userId,
      userName: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email,
      date: r.date.toISOString().split('T')[0],
      startTime: r.startTime,
      endTime: r.endTime,
      title: r.title,
      status: r.status.toLowerCase(),
      createdAt: r.createdAt.toISOString(),
      modifiedAt: r.updatedAt.toISOString(),
      cancelledAt: r.cancelledAt?.toISOString(),
    }));

    res.json({ reservations: formatted });
  } catch (error) {
    console.error('Error fetching reservations:', error);
    res.status(500).json({
      error: { code: 'SERVER_ERROR', message: 'Erreur serveur' },
    });
  }
});

// GET /api/reservations/:id - Détail d'une réservation
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const prisma: PrismaClient = (req as any).prisma;
    const user = (req as any).user;
    const { id } = req.params;

    const reservation = await prisma.reservation.findUnique({
      where: { id },
      include: { resource: true, user: true },
    });

    if (!reservation) {
      return res.status(404).json({
        error: { code: 'RESERVATION_NOT_FOUND', message: 'Réservation non trouvée' },
      });
    }

    // Vérifier l'accès (propriétaire ou admin)
    if (reservation.userId !== user.id && user.role !== 'ADMIN') {
      return res.status(403).json({
        error: { code: 'FORBIDDEN', message: 'Accès non autorisé' },
      });
    }

    res.json({
      id: reservation.id,
      resourceId: reservation.resourceId,
      resourceName: reservation.resource.name,
      userId: reservation.userId,
      userName: `${reservation.user.firstName || ''} ${reservation.user.lastName || ''}`.trim(),
      date: reservation.date.toISOString().split('T')[0],
      startTime: reservation.startTime,
      endTime: reservation.endTime,
      title: reservation.title,
      status: reservation.status.toLowerCase(),
      createdAt: reservation.createdAt.toISOString(),
      modifiedAt: reservation.updatedAt.toISOString(),
      cancelledAt: reservation.cancelledAt?.toISOString(),
    });
  } catch (error) {
    console.error('Error fetching reservation:', error);
    res.status(500).json({
      error: { code: 'SERVER_ERROR', message: 'Erreur serveur' },
    });
  }
});

// POST /api/reservations - Créer une réservation
router.post('/', async (req: Request, res: Response) => {
  try {
    const prisma: PrismaClient = (req as any).prisma;
    const user = (req as any).user;
    const { resourceId, date, startTime, endTime, title } = req.body;

    // Vérifier que la ressource existe
    const resource = await prisma.resource.findUnique({
      where: { id: resourceId },
    });

    if (!resource) {
      return res.status(404).json({
        error: { code: 'RESOURCE_NOT_FOUND', message: 'Ressource non trouvée' },
      });
    }

    // Vérifier que la date n'est pas dans le passé
    const reservationDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (reservationDate < today) {
      return res.status(400).json({
        error: { code: 'PAST_DATE', message: 'Impossible de réserver une date passée' },
      });
    }

    // Vérifier les conflits
    const startOfDay = new Date(date);
    const endOfDay = new Date(date);
    endOfDay.setDate(endOfDay.getDate() + 1);

    const conflict = await prisma.reservation.findFirst({
      where: {
        resourceId,
        date: { gte: startOfDay, lt: endOfDay },
        startTime,
        status: { not: 'CANCELLED' },
      },
    });

    if (conflict) {
      return res.status(409).json({
        error: { code: 'SLOT_UNAVAILABLE', message: 'Ce créneau n\'est plus disponible' },
      });
    }

    // Créer la réservation
    const reservation = await prisma.reservation.create({
      data: {
        userId: user.id,
        resourceId,
        date: new Date(date),
        startTime,
        endTime,
        title,
      },
      include: { resource: true },
    });

    // Envoyer l'email de confirmation à l'utilisateur
    const emailData = {
      userName: `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Utilisateur',
      resourceName: resource.name,
      date: new Date(date).toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
      startTime,
      endTime,
    };
    
    const template = emailTemplates.reservationCreated(emailData);
    sendEmail({ to: user.email, ...template });

    // Envoyer l'email à l'admin
    const admins = await prisma.user.findMany({ where: { role: 'ADMIN' } });
    for (const admin of admins) {
      const adminTemplate = emailTemplates.adminNewReservation({
        ...emailData,
        userEmail: user.email,
      });
      sendEmail({ to: admin.email, ...adminTemplate });
    }

    res.status(201).json({
      id: reservation.id,
      resourceId: reservation.resourceId,
      resourceName: reservation.resource.name,
      userId: reservation.userId,
      userName: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
      date: reservation.date.toISOString().split('T')[0],
      startTime: reservation.startTime,
      endTime: reservation.endTime,
      title: reservation.title,
      status: reservation.status.toLowerCase(),
      createdAt: reservation.createdAt.toISOString(),
    });
  } catch (error) {
    console.error('Error creating reservation:', error);
    res.status(500).json({
      error: { code: 'SERVER_ERROR', message: 'Erreur serveur' },
    });
  }
});

// PUT /api/reservations/:id - Modifier une réservation
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const prisma: PrismaClient = (req as any).prisma;
    const user = (req as any).user;
    const { id } = req.params;
    const { date, startTime, endTime, title } = req.body;

    const existing = await prisma.reservation.findUnique({
      where: { id },
      include: { resource: true },
    });

    if (!existing) {
      return res.status(404).json({
        error: { code: 'RESERVATION_NOT_FOUND', message: 'Réservation non trouvée' },
      });
    }

    if (existing.userId !== user.id) {
      return res.status(403).json({
        error: { code: 'FORBIDDEN', message: 'Vous ne pouvez pas modifier cette réservation' },
      });
    }

    // Vérifier les conflits si date/heure changée
    if (date || startTime) {
      const newDate = date || existing.date.toISOString().split('T')[0];
      const newStart = startTime || existing.startTime;
      
      const startOfDay = new Date(newDate);
      const endOfDay = new Date(newDate);
      endOfDay.setDate(endOfDay.getDate() + 1);

      const conflict = await prisma.reservation.findFirst({
        where: {
          id: { not: id },
          resourceId: existing.resourceId,
          date: { gte: startOfDay, lt: endOfDay },
          startTime: newStart,
          status: { not: 'CANCELLED' },
        },
      });

      if (conflict) {
        return res.status(409).json({
          error: { code: 'SLOT_UNAVAILABLE', message: 'Ce créneau n\'est plus disponible' },
        });
      }
    }

    const reservation = await prisma.reservation.update({
      where: { id },
      data: {
        ...(date && { date: new Date(date) }),
        ...(startTime && { startTime }),
        ...(endTime && { endTime }),
        ...(title !== undefined && { title }),
        // Garder le statut ACTIVE après modification (le champ updatedAt track la modification)
      },
      include: { resource: true },
    });

    // Envoyer l'email de modification
    const emailData = {
      userName: `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Utilisateur',
      resourceName: reservation.resource.name,
      date: reservation.date.toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
      startTime: reservation.startTime,
      endTime: reservation.endTime,
    };
    
    const template = emailTemplates.reservationModified(emailData);
    sendEmail({ to: user.email, ...template });

    res.json({
      id: reservation.id,
      resourceId: reservation.resourceId,
      resourceName: reservation.resource.name,
      userId: reservation.userId,
      userName: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
      date: reservation.date.toISOString().split('T')[0],
      startTime: reservation.startTime,
      endTime: reservation.endTime,
      title: reservation.title,
      status: reservation.status.toLowerCase(),
      createdAt: reservation.createdAt.toISOString(),
      modifiedAt: reservation.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error('Error updating reservation:', error);
    res.status(500).json({
      error: { code: 'SERVER_ERROR', message: 'Erreur serveur' },
    });
  }
});

// DELETE /api/reservations/:id - Annuler une réservation
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const prisma: PrismaClient = (req as any).prisma;
    const user = (req as any).user;
    const { id } = req.params;

    const existing = await prisma.reservation.findUnique({
      where: { id },
      include: { resource: true },
    });

    if (!existing) {
      return res.status(404).json({
        error: { code: 'RESERVATION_NOT_FOUND', message: 'Réservation non trouvée' },
      });
    }

    if (existing.userId !== user.id && user.role !== 'ADMIN') {
      return res.status(403).json({
        error: { code: 'FORBIDDEN', message: 'Vous ne pouvez pas annuler cette réservation' },
      });
    }

    const reservation = await prisma.reservation.update({
      where: { id },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date(),
      },
      include: { resource: true, user: true },
    });

    // Envoyer l'email d'annulation
    const emailData = {
      userName: `${reservation.user.firstName || ''} ${reservation.user.lastName || ''}`.trim() || 'Utilisateur',
      resourceName: reservation.resource.name,
      date: reservation.date.toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
    };
    
    const template = emailTemplates.reservationCancelled(emailData);
    sendEmail({ to: reservation.user.email, ...template });

    res.json({
      id: reservation.id,
      resourceId: reservation.resourceId,
      resourceName: reservation.resource.name,
      userId: reservation.userId,
      userName: `${reservation.user.firstName || ''} ${reservation.user.lastName || ''}`.trim(),
      date: reservation.date.toISOString().split('T')[0],
      startTime: reservation.startTime,
      endTime: reservation.endTime,
      title: reservation.title,
      status: reservation.status.toLowerCase(),
      createdAt: reservation.createdAt.toISOString(),
      cancelledAt: reservation.cancelledAt?.toISOString(),
    });
  } catch (error) {
    console.error('Error cancelling reservation:', error);
    res.status(500).json({
      error: { code: 'SERVER_ERROR', message: 'Erreur serveur' },
    });
  }
});

export { router as reservationsRouter };
