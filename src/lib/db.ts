import { Pool, type PoolClient, type QueryResultRow } from 'pg';
import { env } from './env';

declare global {
  var __pgPool: Pool | undefined;
}

function createPool(): Pool {
  const pool = new Pool({
    connectionString: env.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  });

  pool.on('error', (err) => {
    // Unexpected errors on idle clients should not crash the process.
    console.error('Unexpected PostgreSQL pool error', err);
  });

  return pool;
}

// Reused across hot reloads in dev so we don't exhaust connections.
export const pool = globalThis.__pgPool ?? createPool();

if (env.NODE_ENV !== 'production') {
  globalThis.__pgPool = pool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[],
) {
  return pool.query<T>(text, params);
}

export async function getClient(): Promise<PoolClient> {
  return pool.connect();
}

export async function healthCheck(): Promise<boolean> {
  const result = await pool.query('SELECT 1 AS ok');
  return result.rows[0]?.ok === 1;
}

export async function closePool(): Promise<void> {
  await pool.end();
}
