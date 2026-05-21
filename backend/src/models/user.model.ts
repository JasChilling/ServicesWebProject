import { prisma } from '../db/prisma.js';
import type { UserRoleValue } from '../shared/enums/index.js';

export type User = {
  id: string;
  name: string;
  email: string;
  role: UserRoleValue;
  createdAt: string;
};

export type UserWithPassword = User & {
  passwordHash: string;
};

type PrismaUser = Awaited<ReturnType<typeof prisma.user.findFirst>>;

function mapUser(row: NonNullable<PrismaUser>): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    createdAt: row.createdAt.toISOString()
  };
}

function mapUserWithPassword(row: NonNullable<PrismaUser>): UserWithPassword {
  return {
    ...mapUser(row),
    passwordHash: row.passwordHash
  };
}

export async function createUser(input: {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRoleValue;
}) {
  const user = await prisma.user.create({
    data: input
  });

  return mapUser(user);
}

export async function findUserByEmail(email: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  return user ? mapUserWithPassword(user) : null;
}

export async function findUserById(id: string) {
  const user = await prisma.user.findUnique({ where: { id } });
  return user ? mapUser(user) : null;
}

export async function listUsers() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' }
  });

  return users.map(mapUser);
}
