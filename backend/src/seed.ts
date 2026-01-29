import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Helper pour stocker les jours selon la DB
function getDays(days: string[]): string | string[] {
  const isPostgres = process.env.DATABASE_URL?.includes('postgresql');
  return isPostgres ? days : JSON.stringify(days);
}

async function main() {
  console.log('🌱 Seeding database...');

  // Supprimer les données existantes (pour éviter les doublons)
  await prisma.reservation.deleteMany();
  await prisma.resource.deleteMany();
  await prisma.user.deleteMany();

  // Créer les ressources
  const resources = await Promise.all([
    prisma.resource.create({
      data: {
        name: 'Salle Paris',
        description: 'Grande salle de réunion avec vue panoramique sur la ville. Équipée pour les présentations et visioconférences.',
        capacity: 10,
        isActive: true,
        startTime: '08:00',
        endTime: '19:00',
        days: getDays(['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi']) as any,
        minDuration: 30,
        maxDuration: 240,
      },
    }),
    prisma.resource.create({
      data: {
        name: 'Salle Londres',
        description: 'Salle moyenne pour réunions de travail en petit comité.',
        capacity: 6,
        isActive: true,
        startTime: '08:00',
        endTime: '19:00',
        days: getDays(['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi']) as any,
        minDuration: 30,
        maxDuration: 180,
      },
    }),
    prisma.resource.create({
      data: {
        name: 'Salle Berlin',
        description: 'Grande salle équipée pour les conférences et événements.',
        capacity: 20,
        isActive: true,
        startTime: '09:00',
        endTime: '18:00',
        days: getDays(['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi']) as any,
        minDuration: 60,
        maxDuration: 480,
      },
    }),
    prisma.resource.create({
      data: {
        name: 'Salle Tokyo',
        description: 'Petit espace pour les réunions confidentielles ou calls.',
        capacity: 4,
        isActive: true,
        startTime: '08:00',
        endTime: '20:00',
        days: getDays(['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi']) as any,
        minDuration: 15,
        maxDuration: 120,
      },
    }),
  ]);

  console.log(`✅ Created ${resources.length} resources`);

  console.log('');
  console.log('📌 NOTE: Le premier utilisateur qui se connecte peut devenir admin');
  console.log('   en appelant POST /api/admin/promote-first-admin');
  console.log('   (uniquement s\'il n\'y a pas encore d\'admin dans la base)');
  console.log('');
  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('Error seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
