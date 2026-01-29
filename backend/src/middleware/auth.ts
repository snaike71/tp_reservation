import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';

// Middleware pour extraire l'utilisateur depuis le header Clerk
export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    const clerkUserId = req.headers['x-clerk-user-id'] as string;
    const userEmail = req.headers['x-clerk-user-email'] as string;
    const userFirstName = req.headers['x-clerk-user-firstname'] as string;
    const userLastName = req.headers['x-clerk-user-lastname'] as string;

    if (!clerkUserId) {
      return res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentification requise',
        },
      });
    }

    const prisma: PrismaClient = (req as any).prisma;

    // Trouver ou créer l'utilisateur
    let user = await prisma.user.findUnique({
      where: { clerkId: clerkUserId },
    });

    if (!user && userEmail) {
      user = await prisma.user.create({
        data: {
          clerkId: clerkUserId,
          email: userEmail,
          firstName: userFirstName || null,
          lastName: userLastName || null,
        },
      });
    }

    if (!user) {
      return res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Utilisateur non trouvé',
        },
      });
    }

    // Mettre à jour les infos si changées
    if (user.firstName !== userFirstName || user.lastName !== userLastName) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          firstName: userFirstName || user.firstName,
          lastName: userLastName || user.lastName,
        },
      });
    }

    (req as any).user = user;
    next();
  } catch (error) {
    console.error('Auth error:', error);
    res.status(500).json({
      error: {
        code: 'SERVER_ERROR',
        message: 'Erreur d\'authentification',
      },
    });
  }
}

// Middleware pour vérifier le rôle admin
export function adminMiddleware(req: Request, res: Response, next: NextFunction) {
  const user = (req as any).user;
  
  if (!user || user.role !== 'ADMIN') {
    return res.status(403).json({
      error: {
        code: 'FORBIDDEN',
        message: 'Accès réservé aux administrateurs',
      },
    });
  }
  
  next();
}
