import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { activityDB } from '../db/mockStorage';

const router = Router();
router.use(authMiddleware);

// GET /api/v1/activity
router.get('/', (req, res): any => {
  const userId = (req as any).user.id;
  
  const userActivity = Array.from(activityDB.values())
    .filter(a => a.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.json({
    success: true,
    data: {
      activities: userActivity
    }
  });
});

export default router;
