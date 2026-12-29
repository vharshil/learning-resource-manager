// Creates the table and inserts the sample data. Run with: npm run db:setup
import { readFile } from 'node:fs/promises';
import { pool } from '../src/config/db.js';

const readSql = (file) => readFile(new URL(file, import.meta.url), 'utf8');

try {
  await pool.query(await readSql('./schema.sql'));
  await pool.query(await readSql('./seed.sql'));
  const { rows } = await pool.query('SELECT COUNT(*)::int AS total FROM resources');
  console.log(`Database ready. It holds ${rows[0].total} resources.`);
} catch (error) {
  console.error('Database setup failed:', error.message || error.code);
  console.error('Check that PostgreSQL is running and DATABASE_URL in server/.env is correct.');
  process.exitCode = 1;
} finally {
  await pool.end();
}
