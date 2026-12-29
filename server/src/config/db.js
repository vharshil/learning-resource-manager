import 'dotenv/config';
import pg from 'pg';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is missing. Copy server/.env.example to server/.env and fill it in.');
}

// A pool keeps a few connections open and reuses them, which is much faster
// than opening a new connection for every request.
export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

// Without this handler, a dropped idle connection would crash the server.
pool.on('error', (error) => console.error('Idle database connection failed:', error.message));
