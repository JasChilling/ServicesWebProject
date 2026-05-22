export type NotificationItem = {
  id: string;
  userId?: string | null;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
};
