import { Router } from 'express';
import { authRoutes } from './auth.routes';
import { apiRouter } from './api.routes';
import { recordingRouter } from './recording.routes';
import marketplaceRouter from './marketplace.routes';
import billingRouter from './billing.routes';
import analyticsRouter from './analytics.routes';
import notificationsRouter from './notifications.routes';
import activityRouter from './activity.routes';
import { voiceRouter } from './voice.routes';

const router = Router();

// Mount all route modules
router.use('/auth', authRoutes);
router.use('/recordings', recordingRouter);
router.use('/apis', apiRouter);
router.use('/marketplace', marketplaceRouter);
router.use('/billing', billingRouter);
router.use('/analytics', analyticsRouter);
router.use('/notifications', notificationsRouter);
router.use('/activity', activityRouter);
router.use('/voice', voiceRouter);

// Export main API router
export { router };
