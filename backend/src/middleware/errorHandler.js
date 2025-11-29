export const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Default error
  let error = {
    message: err.message || 'Internal Server Error',
    status: err.status || 500
  };

  // PostgreSQL specific errors
  if (err.code === '23505') { // Unique violation
    error.message = 'Resource already exists';
    error.status = 409;
  } else if (err.code === '23503') { // Foreign key violation
    error.message = 'Referenced resource does not exist';
    error.status = 400;
  } else if (err.code === '23502') { // Not null violation
    error.message = 'Required field missing';
    error.status = 400;
  } else if (err.code === '42P01') { // Undefined table
    error.message = 'Database table not found';
    error.status = 500;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    error.message = 'Invalid token';
    error.status = 401;
  } else if (err.name === 'TokenExpiredError') {
    error.message = 'Token expired';
    error.status = 401;
  }

  res.status(error.status).json({
    error: error.message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};