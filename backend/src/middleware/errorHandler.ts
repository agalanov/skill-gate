import { Request, Response, NextFunction } from 'express';

interface AppError extends Error {
  name: string;
  code?: string;
}

const errorHandler = (err: AppError, req: Request, res: Response, next: NextFunction): void => {
  console.error(err.stack);

  if (err.name === 'ValidationError') {
    res.status(400).json({
      error: 'Validation Error',
      details: err.message
    });
    return;
  }

  if (err.code === '23505') {
    res.status(409).json({
      error: 'Duplicate entry',
      details: 'Resource already exists'
    });
    return;
  }

  if (err.name === 'JsonWebTokenError') {
    res.status(401).json({
      error: 'Invalid token',
      details: err.message
    });
    return;
  }

  if (err.name === 'TokenExpiredError') {
    res.status(401).json({
      error: 'Token expired',
      details: 'Please login again'
    });
    return;
  }

  res.status(500).json({
    error: 'Internal Server Error',
    details: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
};

export { errorHandler };
