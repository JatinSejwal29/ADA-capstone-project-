const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');
const { nodeEnv } = require('../config/env');

// 404 handler for unknown routes.
const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

// Centralized error handler: converts known errors into consistent JSON responses.
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details || null;

  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  } else if (err.code === 11000) {
    statusCode = 409;
    message = `Duplicate value for: ${Object.keys(err.keyValue || {}).join(', ')}`;
  } else if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Malformed JSON in request body';
  }

  if (statusCode >= 500) logger.error(err.stack || message);

  const body = { success: false, message };
  if (details) body.details = details;
  if (nodeEnv === 'development' && statusCode >= 500) body.stack = err.stack;
  res.status(statusCode).json(body);
};

module.exports = { notFound, errorHandler };
