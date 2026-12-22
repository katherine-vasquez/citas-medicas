// Central error handling: turns errors into JSON responses with the right HTTP status.
const AppError = require('../utils/AppError');

function notFound(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: err.message, details: err.details });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'The request body is not valid JSON' });
  }
  // Known Prisma errors
  if (err.code === 'P2002') return res.status(409).json({ error: 'Duplicate record' });
  if (err.code === 'P2025') return res.status(404).json({ error: 'Record not found' });

  console.error('[error]', err);
  return res.status(500).json({ error: 'Internal server error' });
}

module.exports = { notFound, errorHandler };
