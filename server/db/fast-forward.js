// Demo helper: moves every review date back, as if days had passed.
// Usage: npm run db:fast-forward -- 2
import { pool } from '../src/config/db.js';

const days = Number(process.argv[2] ?? 1);

try {
  if (!Number.isInteger(days) || days < 1 || days > 365) {
    throw new Error('Give a whole number of days from 1 to 365.');
  }
  const { rowCount } = await pool.query(
    `UPDATE resources
     SET last_reviewed_at = last_reviewed_at - make_interval(days => $1),
         next_review_at = next_review_at - make_interval(days => $1)
     WHERE status = 'completed'`,
    [days]
  );
  console.log(`Moved ${rowCount} completed resources ${days} day(s) forward. Refresh the page.`);
} catch (error) {
  console.error('Fast-forward failed:', error.message || error.code);
  process.exitCode = 1;
} finally {
  await pool.end();
}
