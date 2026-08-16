import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import { corsMiddleware } from './middleware/cors.middleware';
import { loggerMiddleware } from './middleware/logger.middleware';
import { errorMiddleware } from './middleware/error.middleware';
import { rateLimiter } from './middleware/rateLimit.middleware';
import { router } from './routes';
import { env } from './config/env';

const app = express();

// ─── Security ────────────────────────────────────────────────
app.use(helmet());
app.use(corsMiddleware);
app.use(rateLimiter);

// ─── Parsing ─────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(compression());

// ─── Logging ─────────────────────────────────────────────────
app.use(loggerMiddleware);

// ─── Health Check ────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'clickapi-server',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// ─── API Routes ──────────────────────────────────────────────
app.use('/api/v1', router);

// ─── 404 Handler ─────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: { code: 'NOT_FOUND', message: 'Route not found' },
  });
});

// ─── Error Handler ────────────────────────────────────────────
app.use(errorMiddleware);

import { initDb } from './db/init';

// ─── Start ───────────────────────────────────────────────────
initDb().then(() => {
  app.listen(env.PORT, () => {
    console.log(`\n🚀 ClickAPI Server running on http://localhost:${env.PORT}`);
    console.log(`   Environment: ${env.NODE_ENV}`);
    console.log(`   Health:      http://localhost:${env.PORT}/health\n`);
  });
});

export default app;
