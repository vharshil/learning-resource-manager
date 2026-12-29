import app from './app.js';
import { pool } from './config/db.js';

// API_PORT is for your own computer. Hosting services set PORT themselves.
const port = process.env.API_PORT || process.env.PORT || 4000;

// Fail at startup with a clear message instead of on the first request.
try {
  await pool.query('SELECT 1 FROM resources LIMIT 1');
} catch (error) {
  console.error('Cannot read the resources table:', error.message || error.code);
  console.error('Check DATABASE_URL in server/.env, then run: npm run db:setup');
  process.exit(1);
}

app.listen(port, (error) => {
  if (error) {
    console.error(`Could not start on port ${port}:`, error.message);
    process.exit(1);
  }
  console.log(`API running at http://localhost:${port}/api/resources`);
});
