import { DIFFICULTIES, DOMAINS, RESOURCE_TYPES, STATUSES } from '../constants.js';
import { ApiError } from '../utils/ApiError.js';

const MAX_ID = 2147483647; // largest value a PostgreSQL INTEGER can hold

const clean = (value) => (typeof value === 'string' ? value.trim() : '');

// Only http(s) is allowed. This also blocks "javascript:" links, which would
// run code in the browser of whoever clicks them.
function isHttpUrl(value) {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

// Checks the body of POST /api/resources and returns a cleaned copy.
// It collects every problem, so the form can show all of them at once.
export function validateNewResource(body) {
  const resource = {
    title: clean(body?.title),
    description: clean(body?.description),
    domain: clean(body?.domain),
    difficulty: clean(body?.difficulty),
    resourceType: clean(body?.resourceType),
    url: clean(body?.url),
  };
  const fields = {};

  if (!resource.title) fields.title = 'Title is required.';
  else if (resource.title.length > 150) fields.title = 'Title must be 150 characters or fewer.';

  if (!resource.description) fields.description = 'Description is required.';
  else if (resource.description.length > 1000) fields.description = 'Description must be 1000 characters or fewer.';

  if (!DOMAINS.includes(resource.domain)) fields.domain = 'Choose a domain.';
  if (!DIFFICULTIES.includes(resource.difficulty)) fields.difficulty = 'Choose a difficulty.';
  if (!RESOURCE_TYPES.includes(resource.resourceType)) fields.resourceType = 'Choose a resource type.';

  if (!isHttpUrl(resource.url)) fields.url = 'Enter a full link that starts with http:// or https://.';
  else if (resource.url.length > 2048) fields.url = 'URL must be 2048 characters or fewer.';

  if (Object.keys(fields).length > 0) {
    throw new ApiError(400, 'Some fields need your attention.', fields);
  }
  return resource;
}

// Checks the query string of GET /api/resources. Every filter is optional.
export function validateFilters(query) {
  const filters = {
    search: clean(query.search),
    domain: clean(query.domain),
    difficulty: clean(query.difficulty),
  };
  if (filters.domain && !DOMAINS.includes(filters.domain)) {
    throw new ApiError(400, `Domain must be one of: ${DOMAINS.join(', ')}.`);
  }
  if (filters.difficulty && !DIFFICULTIES.includes(filters.difficulty)) {
    throw new ApiError(400, `Difficulty must be one of: ${DIFFICULTIES.join(', ')}.`);
  }
  return filters;
}

export function validateStatus(body) {
  if (!STATUSES.includes(body?.status)) {
    throw new ApiError(400, `Status must be one of: ${STATUSES.join(', ')}.`);
  }
  return body.status;
}

// An empty note is allowed: it removes the current one.
export function validateTakeaway(body) {
  if (typeof body?.takeaway !== 'string') {
    throw new ApiError(400, 'Takeaway must be text.');
  }
  const takeaway = body.takeaway.trim();
  if (takeaway.length > 300) throw new ApiError(400, 'Takeaway must be 300 characters or fewer.');
  return takeaway || null;
}

export function validateReview(body) {
  if (typeof body?.remembered !== 'boolean') {
    throw new ApiError(400, 'Remembered must be true or false.');
  }
  return body.remembered;
}

export function validateId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1 || id > MAX_ID) {
    throw new ApiError(400, 'Resource id must be a positive whole number.');
  }
  return id;
}
