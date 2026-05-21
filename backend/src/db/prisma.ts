import { PrismaPg } from '@prisma/adapter-pg';
import { env } from '../config/env.js';
import { PrismaClient } from '../generated/prisma/client.js';

const adapter = new PrismaPg(env.databaseUrl);

export const prisma = new PrismaClient({
  adapter
});

export async function closePrisma() {
  await prisma.$disconnect();
}
