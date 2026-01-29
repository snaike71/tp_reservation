import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, adminMiddleware } from '../middleware/auth';

const router = Router();

// Route spéciale : promouvoir le premier admin (pas besoin d'être admin)
// Fonctionne uniquement s'il n'y a pas encore d'admin dans la base
router.post('/promote-first-admin', authMiddleware, async (req: Request, res: Response) => {
  try {
    const prisma: PrismaClient = (req as any).prisma;
    const user = (req as any).user;

    // Vérifier s'il existe déjà un admin
    const existingAdmin = await prisma.user.findFirst({
      where: { role: 'ADMIN' },
    });

    if (existingAdmin) {
      return res.status(400).json({
        error: {
          code: 'ADMIN_EXISTS',
          message: 'Un administrateur existe déjà. Demandez-lui de vous promouvoir.',
        },
      });
    }

    // Promouvoir l'utilisateur actuel en admin
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: { role: 'ADMIN' },
    });

    res.json({
      message: 'Vous êtes maintenant administrateur !',
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        role: updatedUser.role.toLowerCase(),
      },
    });
  } catch (error) {
    console.error('Error promoting first admin:', error);
    res.status(500).json({
      error: { code: 'SERVER_ERROR', message: 'Erreur serveur' },
    });
  }
});

// Routes admin protégées
router.use(authMiddleware);
router.use(adminMiddleware);

// GET /api/admin/stats - Statistiques
router.get('/stats', async (req: Request, res: Response) => {
  try {
    const prisma: PrismaClient = (req as any).prisma;

    const [
      totalReservations,
      activeReservations,
      cancelledReservations,
      totalUsers,
      reservationsThisWeek,
    ] = await Promise.all([
      prisma.reservation.count(),
      prisma.reservation.count({ where: { status: 'ACTIVE' } }),
      prisma.reservation.count({ where: { status: 'CANCELLED' } }),
      prisma.user.count(),
      prisma.reservation.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          },
        },
      }),
    ]);

    // Ressource la plus utilisée
    const resourceStats = await prisma.reservation.groupBy({
      by: ['resourceId'],
      _count: { resourceId: true },
      orderBy: { _count: { resourceId: 'desc' } },
      take: 1,
    });

    let mostUsedResource = null;
    if (resourceStats.length > 0) {
      const resource = await prisma.resource.findUnique({
        where: { id: resourceStats[0].resourceId },
      });
      if (resource) {
        mostUsedResource = {
          id: resource.id,
          name: resource.name,
          count: resourceStats[0]._count.resourceId,
        };
      }
    }

    res.json({
      totalReservations,
      activeReservations,
      cancelledReservations,
      totalUsers,
      mostUsedResource,
      reservationsThisWeek,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      error: { code: 'SERVER_ERROR', message: 'Erreur serveur' },
    });
  }
});

// GET /api/admin/reservations - Toutes les réservations
router.get('/reservations', async (req: Request, res: Response) => {
  try {
    const prisma: PrismaClient = (req as any).prisma;

    const reservations = await prisma.reservation.findMany({
      include: { resource: true, user: true },
      orderBy: { createdAt: 'desc' },
    });

    const formatted = reservations.map(r => ({
      id: r.id,
      resourceId: r.resourceId,
      resourceName: r.resource.name,
      userId: r.userId,
      userName: `${r.user.firstName || ''} ${r.user.lastName || ''}`.trim() || r.user.email,
      date: r.date.toISOString().split('T')[0],
      startTime: r.startTime,
      endTime: r.endTime,
      title: r.title,
      status: r.status.toLowerCase(),
      createdAt: r.createdAt.toISOString(),
    }));

    res.json({ reservations: formatted });
  } catch (error) {
    console.error('Error fetching all reservations:', error);
    res.status(500).json({
      error: { code: 'SERVER_ERROR', message: 'Erreur serveur' },
    });
  }
});

// POST /api/admin/users/:id/promote - Promouvoir un utilisateur en admin
router.post('/users/:id/promote', async (req: Request, res: Response) => {
  try {
    const prisma: PrismaClient = (req as any).prisma;
    const { id } = req.params;

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Utilisateur non trouvé' },
      });
    }

    if (user.role === 'ADMIN') {
      return res.status(400).json({
        error: { code: 'ALREADY_ADMIN', message: 'Cet utilisateur est déjà admin' },
      });
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: { role: 'ADMIN' },
    });

    res.json({
      message: 'Utilisateur promu admin',
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        role: updatedUser.role.toLowerCase(),
      },
    });
  } catch (error) {
    console.error('Error promoting user:', error);
    res.status(500).json({
      error: { code: 'SERVER_ERROR', message: 'Erreur serveur' },
    });
  }
});

// POST /api/admin/users/:id/demote - Rétrograder un admin en user
router.post('/users/:id/demote', async (req: Request, res: Response) => {
  try {
    const prisma: PrismaClient = (req as any).prisma;
    const currentUser = (req as any).user;
    const { id } = req.params;

    if (currentUser.id === id) {
      return res.status(400).json({
        error: { code: 'CANNOT_DEMOTE_SELF', message: 'Vous ne pouvez pas vous rétrograder vous-même' },
      });
    }

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Utilisateur non trouvé' },
      });
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: { role: 'USER' },
    });

    res.json({
      message: 'Utilisateur rétrogradé',
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        role: updatedUser.role.toLowerCase(),
      },
    });
  } catch (error) {
    console.error('Error demoting user:', error);
    res.status(500).json({
      error: { code: 'SERVER_ERROR', message: 'Erreur serveur' },
    });
  }
});

// GET /api/admin/users - Liste tous les utilisateurs
router.get('/users', async (req: Request, res: Response) => {
  try {
    const prisma: PrismaClient = (req as any).prisma;

    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
    });

    const formatted = users.map(u => ({
      id: u.id,
      email: u.email,
      firstName: u.firstName,
      lastName: u.lastName,
      role: u.role.toLowerCase(),
      createdAt: u.createdAt.toISOString(),
    }));

    res.json({ users: formatted });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      error: { code: 'SERVER_ERROR', message: 'Erreur serveur' },
    });
  }
});

export { router as adminRouter };
