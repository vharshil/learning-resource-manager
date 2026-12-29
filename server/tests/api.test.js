// End-to-end API tests: real Express app, real PostgreSQL, real HTTP requests.
import 'dotenv/config';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { after, before, beforeEach, test } from 'node:test';

const testUrl = process.env.TEST_DATABASE_URL;
if (!testUrl) throw new Error('Set TEST_DATABASE_URL in server/.env before running the tests.');
if (testUrl === process.env.DATABASE_URL) {
  throw new Error('TEST_DATABASE_URL must differ from DATABASE_URL, because the tests empty it.');
}
// Must be set before db.js loads, which is why these two are imported dynamically.
process.env.DATABASE_URL = testUrl;
const { default: app } = await import('../src/app.js');
const { pool } = await import('../src/config/db.js');
const { scheduleReview } = await import('../src/utils/reviewSchedule.js');

let server;
let baseUrl;

const sample = {
  title: 'Binary Search Guide',
  description: 'How binary search works.',
  domain: 'DSA',
  difficulty: 'Beginner',
  resourceType: 'Article',
  url: 'https://example.com/binary-search',
};

async function request(method, path = '', body) {
  const response = await fetch(baseUrl + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

before(async () => {
  await pool.query(await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8'));
  await new Promise((resolve) => { server = app.listen(0, resolve); }); // 0 = any free port
  baseUrl = `http://localhost:${server.address().port}/api/resources`;
});

beforeEach(() => pool.query('TRUNCATE resources RESTART IDENTITY'));

after(async () => {
  server?.close();
  await pool.end();
});

test('creates a resource, trims it and starts it as pending', async () => {
  const { status, body } = await request('POST', '', { ...sample, title: '  Binary Search Guide  ' });
  assert.equal(status, 201);
  assert.equal(body.title, 'Binary Search Guide');
  assert.equal(body.resourceType, 'Article');
  assert.equal(body.status, 'pending');
  assert.equal((await request('GET', `/${body.id}`)).body.title, 'Binary Search Guide');
});

test('reports every invalid field at once', async () => {
  const { status, body } = await request('POST', '', {});
  assert.equal(status, 400);
  assert.deepEqual(Object.keys(body.fields).sort(), Object.keys(sample).sort());
});

test('rejects unsafe links', async () => {
  const { status, body } = await request('POST', '', { ...sample, url: 'javascript:alert(1)' });
  assert.equal(status, 400);
  assert.ok(body.fields.url);
});

test('rejects a duplicate URL with 409', async () => {
  await request('POST', '', sample);
  const { status, body } = await request('POST', '', { ...sample, title: 'Another title' });
  assert.equal(status, 409);
  assert.ok(body.fields.url);
});

test('searches by title and combines filters', async () => {
  await request('POST', '', sample);
  await request('POST', '', { ...sample, title: 'React Basics', domain: 'Web Development', url: 'https://example.com/react' });
  await request('POST', '', { ...sample, title: 'Search Trees', difficulty: 'Advanced', url: 'https://example.com/trees' });

  const titles = async (query) => (await request('GET', query)).body.map((r) => r.title);
  assert.deepEqual(await titles(''), ['Search Trees', 'React Basics', 'Binary Search Guide']);
  assert.deepEqual(await titles('?search=SEARCH'), ['Search Trees', 'Binary Search Guide']);
  assert.deepEqual(await titles('?domain=Web%20Development'), ['React Basics']);
  assert.deepEqual(await titles('?search=search&domain=DSA&difficulty=Advanced'), ['Search Trees']);
  assert.deepEqual(await titles('?search=%25'), []); // % is text, not a wildcard
  assert.deepEqual(await titles(`?search=${encodeURIComponent("' OR 1=1 --")}`), []);
});

test('rejects an unknown filter value', async () => {
  assert.equal((await request('GET', '?domain=Cooking')).status, 400);
  assert.equal((await request('GET', '?difficulty=Impossible')).status, 400);
});

test('marks completed and pending, and the stats follow', async () => {
  const { body: created } = await request('POST', '', sample);
  await request('POST', '', { ...sample, url: 'https://example.com/other' });

  const done = await request('PATCH', `/${created.id}/status`, { status: 'completed' });
  assert.equal(done.body.status, 'completed');
  assert.deepEqual((await request('GET', '/stats')).body, { total: 2, completed: 1, pending: 1, due: 0 });

  await request('PATCH', `/${created.id}/status`, { status: 'pending' });
  assert.deepEqual((await request('GET', '/stats')).body, { total: 2, completed: 0, pending: 2, due: 0 });
});

// Pretends that time has passed by moving the review dates into the past.
const passDays = (days) => pool.query(
  `UPDATE resources SET last_reviewed_at = last_reviewed_at - make_interval(days => $1),
                        next_review_at = next_review_at - make_interval(days => $1)`,
  [days]
);

test('the gap grows when remembered and restarts when forgotten', () => {
  assert.deepEqual(scheduleReview(0, true), { stage: 1, days: 3 });
  assert.deepEqual(scheduleReview(1, true), { stage: 2, days: 7 });
  assert.deepEqual(scheduleReview(4, true), { stage: 4, days: 60 }); // stays at the longest gap
  assert.deepEqual(scheduleReview(3, false), { stage: 0, days: 1 });
});

test('a completed resource fades, becomes due, and is restored by a review', async () => {
  const { body: { id } } = await request('POST', '', sample);
  await request('PATCH', `/${id}/status`, { status: 'completed' });
  assert.equal((await request('POST', `/${id}/reviews`, { remembered: true })).status, 409); // too early

  await passDays(1);
  const { body: due } = await request('GET', '/reviews');
  assert.equal(due.length, 1);
  assert.equal(due[0].memory, 0.6);
  assert.equal((await request('GET', '/stats')).body.due, 1);

  const reviewed = await request('POST', `/${id}/reviews`, { remembered: true });
  assert.equal(reviewed.status, 200);
  assert.equal(reviewed.body.memory, 1);
  assert.equal(reviewed.body.reviewStage, 1);
  assert.equal((await request('POST', `/${id}/reviews`, { remembered: true })).status, 409); // double click
  assert.deepEqual((await request('GET', '/reviews')).body, []);
});

test('completing twice does not reset the schedule', async () => {
  const { body: { id } } = await request('POST', '', sample);
  await request('PATCH', `/${id}/status`, { status: 'completed' });
  await passDays(1);
  const again = await request('PATCH', `/${id}/status`, { status: 'completed' });
  assert.equal(again.body.memory, 0.6);
});

test('saves, clears and validates the takeaway note', async () => {
  const { body: { id } } = await request('POST', '', sample);
  const save = (takeaway) => request('PATCH', `/${id}/takeaway`, { takeaway });
  assert.equal((await save('  Halve the range each step.  ')).body.takeaway, 'Halve the range each step.');
  assert.equal((await save('')).body.takeaway, null);
  assert.equal((await save('x'.repeat(301))).status, 400);
  assert.equal((await save(5)).status, 400);
  assert.equal((await request('POST', `/${id}/reviews`, { remembered: 'yes' })).status, 400);
  assert.equal((await request('POST', '/999/reviews', { remembered: true })).status, 404);
});

test('handles bad ids, bad status, missing resources and unknown routes', async () => {
  assert.equal((await request('GET', '/abc')).status, 400);
  assert.equal((await request('GET', '/999')).status, 404);
  assert.equal((await request('PATCH', '/999/status', { status: 'completed' })).status, 404);
  assert.equal((await request('PATCH', '/1/status', { status: 'done' })).status, 400);
  assert.equal((await request('PATCH', '/1/status')).status, 400);
  assert.equal((await request('GET', '/1/nothing')).status, 404);
});

test('rejects malformed JSON', async () => {
  const response = await fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{ "title": ',
  });
  assert.equal(response.status, 400);
});
