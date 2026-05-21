import bcrypt from 'bcryptjs';
import { prisma } from './prisma.js';

async function main() {
  const passwordHash = await bcrypt.hash('password', 10);

  await prisma.user.upsert({
    where: { email: 'admin@traffic.local' },
    update: {},
    create: {
      name: 'Admin Traffic',
      email: 'admin@traffic.local',
      passwordHash,
      role: 'ADMIN'
    }
  });

  await prisma.user.upsert({
    where: { email: 'operator@traffic.local' },
    update: {},
    create: {
      name: 'Operator Traffic',
      email: 'operator@traffic.local',
      passwordHash,
      role: 'OPERATOR'
    }
  });

  await prisma.trafficZone.upsert({
    where: { name: 'Centre Ville Tunis' },
    update: {},
    create: {
      name: 'Centre Ville Tunis',
      latitude: 36.8065,
      longitude: 10.1815,
      radiusMeters: 900,
      density: 78,
      level: 'HIGH'
    }
  });

  await prisma.trafficZone.upsert({
    where: { name: 'Lac 1' },
    update: {},
    create: {
      name: 'Lac 1',
      latitude: 36.8351,
      longitude: 10.2383,
      radiusMeters: 700,
      density: 44,
      level: 'MEDIUM'
    }
  });

  await prisma.trafficZone.upsert({
    where: { name: 'Ariana' },
    update: {},
    create: {
      name: 'Ariana',
      latitude: 36.8665,
      longitude: 10.1647,
      radiusMeters: 800,
      density: 25,
      level: 'LOW'
    }
  });

  await prisma.vehicle.upsert({
    where: { plateNumber: 'TU-1001' },
    update: {},
    create: {
      plateNumber: 'TU-1001',
      type: 'Bus',
      status: 'ACTIVE',
      description: 'Transport public - ligne centre'
    }
  });

  await prisma.vehicle.upsert({
    where: { plateNumber: 'TU-2204' },
    update: {},
    create: {
      plateNumber: 'TU-2204',
      type: 'Ambulance',
      status: 'ACTIVE',
      description: 'Vehicule prioritaire'
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
