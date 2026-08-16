import { v4 as uuidv4 } from 'uuid';
import { Notification, ActivityLog, NotificationType, NotificationCategory, ActivityAction } from '@clickapi/types';
import { notificationsDB, activityDB } from '../db/mockStorage';

export function emitNotification(
  userId: string,
  title: string,
  message: string,
  type: NotificationType = 'info',
  category: NotificationCategory = 'system',
  link?: string
): void {
  const notif: Notification = {
    id: uuidv4(),
    userId,
    title,
    message,
    type,
    category,
    read: false,
    link,
    createdAt: new Date().toISOString()
  };
  notificationsDB.set(notif.id, notif);
}

export function logActivity(
  userId: string,
  action: ActivityAction,
  details?: string,
  resourceType?: string,
  resourceId?: string,
  status: 'success' | 'failed' = 'success'
): void {
  const log: ActivityLog = {
    id: uuidv4(),
    userId,
    action,
    resourceType,
    resourceId,
    details,
    status,
    createdAt: new Date().toISOString()
  };
  activityDB.set(log.id, log);
}
