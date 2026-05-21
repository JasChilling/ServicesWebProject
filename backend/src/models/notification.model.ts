import { prisma } from '../db/prisma.js';

export type Notification = {
  id: string;
  userId: string | null;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
};

type PrismaNotification = Awaited<ReturnType<typeof prisma.notification.findFirst>>;

function mapNotification(row: NonNullable<PrismaNotification>): Notification {
  return {
    id: row.id,
    userId: row.userId,
    title: row.title,
    message: row.message,
    read: row.read,
    createdAt: row.createdAt.toISOString()
  };
}

export async function createNotification(input: {
  userId?: string | null;
  title: string;
  message: string;
}) {
  const notification = await prisma.notification.create({
    data: {
      userId: input.userId ?? null,
      title: input.title,
      message: input.message
    }
  });

  return mapNotification(notification);
}

export async function listNotifications(input: {
  userId: string;
  isAdmin: boolean;
  unreadOnly?: boolean | null;
}) {
  const notifications = await prisma.notification.findMany({
    where: {
      ...(!input.isAdmin ? { OR: [{ userId: null }, { userId: input.userId }] } : {}),
      ...(input.unreadOnly ? { read: false } : {})
    },
    orderBy: { createdAt: 'desc' }
  });

  return notifications.map(mapNotification);
}

export async function markNotificationRead(id: string, userId: string, isAdmin: boolean) {
  const notification = await prisma.notification.findFirst({
    where: {
      id,
      ...(!isAdmin ? { OR: [{ userId: null }, { userId }] } : {})
    }
  });

  if (!notification) {
    return null;
  }

  const updated = await prisma.notification.update({
    where: { id },
    data: { read: true }
  });

  return mapNotification(updated);
}
