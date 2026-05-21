import {
  createNotification,
  listNotifications,
  markNotificationRead
} from '../models/notification.model.js';
import type { User } from '../models/user.model.js';
import { UserRole } from '../shared/enums/index.js';
import { notFound } from '../shared/errors.js';
import { emitRealtime } from '../sockets/realtime.js';
import { validate } from '../validators/common.validator.js';
import {
  markNotificationReadSchema,
  sendNotificationSchema,
  type SendNotificationInput
} from '../validators/notification.validator.js';

export async function sendNotification(input: SendNotificationInput) {
  const data = validate(sendNotificationSchema, input);
  const notification = await createNotification(data);

  emitRealtime('notification:new', notification);
  return notification;
}

export async function getNotifications(user: User, unreadOnly?: boolean | null) {
  return listNotifications({
    userId: user.id,
    isAdmin: user.role === UserRole.ADMIN,
    unreadOnly
  });
}

export async function readNotification(id: string, user: User) {
  const data = validate(markNotificationReadSchema, { id });
  const notification = await markNotificationRead(data.id, user.id, user.role === UserRole.ADMIN);

  if (!notification) {
    throw notFound('Notification');
  }

  emitRealtime('notification:read', notification);
  return notification;
}
