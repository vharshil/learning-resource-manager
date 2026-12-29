// The only file that contains SQL. Everything else calls these functions.
import { pool } from '../config/db.js';
import { FIRST_INTERVAL_DAYS } from '../utils/reviewSchedule.js';

// Estimated share of a completed resource that is still remembered, 0 to 1.
// It is 1 right after a review, 0.6 when the next review is due, and keeps
// falling after that. The curve is 0.6 ^ (time passed / time until review).
const MEMORY = `
  CASE WHEN status = 'completed' THEN
    ROUND(POWER(0.6,
      EXTRACT(EPOCH FROM NOW() - last_reviewed_at) /
      EXTRACT(EPOCH FROM next_review_at - last_reviewed_at)
    ), 2)::float
  END
`;

// The database uses snake_case and JavaScript uses camelCase, so rename here.
const COLUMNS = `
  id, title, description, domain, difficulty,
  resource_type AS "resourceType", url, status,
  takeaway, review_stage AS "reviewStage", next_review_at AS "nextReviewAt",
  ${MEMORY} AS memory,
  created_at AS "createdAt", updated_at AS "updatedAt"
`;

// In LIKE patterns % and _ are wildcards. Escape them so that searching for
// "100%" looks for that exact text.
const escapeLike = (text) => text.replace(/[\\%_]/g, '\\$&');

export async function findAll({ search, domain, difficulty }) {
  const conditions = [];
  const values = [];

  // Values never go into the SQL text. They are sent separately as $1, $2...
  // which is what prevents SQL injection.
  if (search) {
    values.push(`%${escapeLike(search)}%`);
    conditions.push(`title ILIKE $${values.length}`);
  }
  if (domain) {
    values.push(domain);
    conditions.push(`domain = $${values.length}`);
  }
  if (difficulty) {
    values.push(difficulty);
    conditions.push(`difficulty = $${values.length}`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const { rows } = await pool.query(
    `SELECT ${COLUMNS} FROM resources ${where} ORDER BY created_at DESC, id DESC`,
    values
  );
  return rows;
}

export async function findById(id) {
  const { rows } = await pool.query(`SELECT ${COLUMNS} FROM resources WHERE id = $1`, [id]);
  return rows[0];
}

export async function create({ title, description, domain, difficulty, resourceType, url }) {
  const { rows } = await pool.query(
    `INSERT INTO resources (title, description, domain, difficulty, resource_type, url)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING ${COLUMNS}`,
    [title, description, domain, difficulty, resourceType, url]
  );
  return rows[0];
}

// Completing starts the review schedule. A resource that is already completed is
// left alone, so sending the same request twice does not reset its schedule.
export async function markCompleted(id) {
  const { rows } = await pool.query(
    `UPDATE resources
     SET status = 'completed', review_stage = 0, last_reviewed_at = NOW(),
         next_review_at = NOW() + make_interval(days => $2), updated_at = NOW()
     WHERE id = $1 AND status = 'pending'
     RETURNING ${COLUMNS}`,
    [id, FIRST_INTERVAL_DAYS]
  );
  return rows[0] ?? findById(id);
}

// Going back to pending clears the schedule but keeps the student's note.
export async function markPending(id) {
  const { rows } = await pool.query(
    `UPDATE resources
     SET status = 'pending', review_stage = 0, last_reviewed_at = NULL,
         next_review_at = NULL, updated_at = NOW()
     WHERE id = $1
     RETURNING ${COLUMNS}`,
    [id]
  );
  return rows[0];
}

export async function updateTakeaway(id, takeaway) {
  const { rows } = await pool.query(
    `UPDATE resources SET takeaway = $2, updated_at = NOW() WHERE id = $1 RETURNING ${COLUMNS}`,
    [id, takeaway]
  );
  return rows[0];
}

// Completed resources whose review time has come, longest overdue first.
export async function findDueReviews() {
  const { rows } = await pool.query(
    `SELECT ${COLUMNS} FROM resources WHERE next_review_at <= NOW() ORDER BY next_review_at, id`
  );
  return rows;
}

// The WHERE clause checks again that the review is due, so a double click
// cannot count one review twice. Returns undefined when it is not due.
export async function saveReview(id, { stage, days }) {
  const { rows } = await pool.query(
    `UPDATE resources
     SET review_stage = $2, last_reviewed_at = NOW(),
         next_review_at = NOW() + make_interval(days => $3), updated_at = NOW()
     WHERE id = $1 AND next_review_at <= NOW()
     RETURNING ${COLUMNS}`,
    [id, stage, days]
  );
  return rows[0];
}

export async function getStats() {
  const { rows } = await pool.query(
    `SELECT COUNT(*)::int AS total,
            COUNT(*) FILTER (WHERE status = 'completed')::int AS completed,
            COUNT(*) FILTER (WHERE status = 'pending')::int AS pending,
            COUNT(*) FILTER (WHERE next_review_at <= NOW())::int AS due
     FROM resources`
  );
  return rows[0];
}
