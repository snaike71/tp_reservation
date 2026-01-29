import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.use(authMiddleware);

// GET /api/users/me - Profil utilisateur
router.get('/me', async (req: Request, res: Response) => {
  const user = (req as any).user;
  
  res.json({
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role.toLowerCase(),
    createdAt: user.createdAt.toISOString(),
  });
});

// DELETE /api/users/me - Supprimer son compte
router.delete('/me', async (req: Request, res: Response) => {
  try {
    const prisma: PrismaClient = (req as any).prisma;
    const user = (req as any).user;

    await prisma.user.delete({
      where: { id: user.id },
    });

    res.json({ message: 'Compte supprimé' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      error: { code: 'SERVER_ERROR', message: 'Erreur serveur' },
    });
  }
});

export { router as usersRouter };
