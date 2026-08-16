import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { notificationsDB } from '../db/mockStorage';

const router = Router();
router.use(authMiddleware);

// GET /api/v1/notifications
router.get('/', (req, res): any => {
  const userId = (req as any).user.id;
  const userNotifications = Array.from(notificationsDB.values())
    .filter(n => n.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.json({
    success: true,
    data: {
      notifications: userNotifications,
      unreadCount: userNotifications.filter(n => !n.read).length
    }
  });
});

// PATCH /api/v1/notifications/:id/read
router.patch('/:id/read', (req, res): any => {
  const userId = (req as any).user.id;
  const id = req.params.id as string;
  
  const notif = notificationsDB.get(id);
  if (!notif) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Not found' } });
  if (notif.userId !== userId) return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Unauthorized' } });

  notif.read = true;
  notificationsDB.set(id, notif);

  res.json({ success: true, data: { notification: notif } });
});

// PATCH /api/v1/notifications/read-all
router.patch('/read-all', (req, res): any => {
  const userId = (req as any).user.id;
  
  Array.from(notificationsDB.values()).forEach(n => {
    if (n.userId === userId && !n.read) {
      n.read = true;
      notificationsDB.set(n.id, n);
    }
  });

  res.json({ success: true, data: { message: 'All marked as read' } });
});

export default router;
