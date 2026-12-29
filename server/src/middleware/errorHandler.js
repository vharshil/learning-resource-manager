import { ApiError } from '../utils/ApiError.js';

const PG_UNIQUE_VIOLATION = '23505';

export function notFound(req, res, next) {
  next(new ApiError(404, `No route for ${req.method} ${req.originalUrl}`));
}

// Express recognises error middleware by its four parameters, so `next` has to
// stay even though it is not used.
export function errorHandler(error, req, res, next) {
  if (error instanceof ApiError) {
    return res.status(error.status).json({ message: error.message, fields: error.fields });
  }

  // `url` is the only UNIQUE column a request can write to.
  if (error.code === PG_UNIQUE_VIOLATION) {
    const message = 'A resource with this URL already exists.';
    return res.status(409).json({ message, fields: { url: message } });
  }

  // Thrown by express.json() for a malformed or oversized body.
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Request body is not valid JSON.' });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request body is too large.' });
  }

  // Unexpected: log the details for us, but do not leak them to the user.
  console.error(error);
  res.status(500).json({ message: 'Something went wrong on the server. Please try again.' });
}
