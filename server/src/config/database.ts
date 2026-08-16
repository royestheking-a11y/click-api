import { Pool, PoolConfig } from 'pg';
import { env } from './env';

const poolConfig: PoolConfig = {
  host: env.DATABASE_HOST,
  port: env.DATABASE_PORT,
  database: env.DATABASE_NAME,
  user: env.DATABASE_USER,
  password: env.DATABASE_PASSWORD,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
  ssl: env.NODE_ENV === 'production' ? { rejectUnauthorized: true } : false,
};

export const db = new Pool(poolConfig);

// Graceful shutdown
process.on('SIGINT', async () => {
  await db.end();
  console.log('Database pool closed.');
});

process.on('SIGTERM', async () => {
  await db.end();
  console.log('Database pool closed.');
});

/**
 * Test database connectivity on startup.
 * Call this from index.ts before starting the server.
 */
export async function connectDatabase(): Promise<void> {
  try {
    const client = await db.connect();
    const result = await client.query('SELECT NOW()');
    client.release();
    console.log(`✅ Database connected at ${result.rows[0].now}`);
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    throw error;
  }
}
