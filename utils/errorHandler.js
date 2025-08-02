const logger = require('./logger'); // Optional: if you have logging setup

/**
 * Custom Error Classes for specific error types
 */
class APIError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

class NotFoundError extends APIError {
  constructor(resource) {
    super(`${resource} not found`, 404);
  }
}

class ValidationError extends APIError {
  constructor(errors) {
    super('Validation failed', 400);
    this.errors = errors;
  }
}

class TMDBServiceError extends APIError {
  constructor(message) {
    super(`TMDB Service Error: ${message}`, 502);
  }
}

/**
 * Global Error Handler Middleware
 */
const errorHandler = (err, req, res, next) => {
  // Log the error (optional)
  logger.error(err.stack);

  // Default error response
  const errorResponse = {
    success: false,
    error: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  };

  // Handle Mongoose validation errors
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(el => el.message);
    return res.status(400).json({
      ...errorResponse,
      error: 'Validation Error',
      errors,
    });
  }

  // Handle duplicate key errors
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(400).json({
      ...errorResponse,
      error: `Duplicate field value: ${field}`,
    });
  }

  // Handle CastError (invalid ObjectId)
  if (err.name === 'CastError') {
    return res.status(400).json({
      ...errorResponse,
      error: `Invalid ${err.path}: ${err.value}`,
    });
  }

  // Handle custom API errors
  if (err instanceof APIError) {
    return res.status(err.statusCode).json({
      ...errorResponse,
      error: err.message,
      ...(err.errors && { errors: err.errors }),
    });
  }

  // Fallback to generic server error
  res.status(500).json(errorResponse);
};

module.exports = {
  errorHandler,
  APIError,
  NotFoundError,
  ValidationError,
  TMDBServiceError,
};