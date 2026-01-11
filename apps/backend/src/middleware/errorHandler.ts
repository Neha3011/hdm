import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger.js';

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  logger.error(`Error: ${err.message}`);

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        details: err.details
      }
    });
  }

  // HBase specific errors
  if (err.message?.includes('TableNotFoundException')) {
    return res.status(404).json({
      error: {
        code: 'TABLE_NOT_FOUND',
        message: 'The specified table does not exist'
      }
    });
  }

  if (err.message?.includes('NamespaceNotFoundException')) {
    return res.status(404).json({
      error: {
        code: 'NAMESPACE_NOT_FOUND',
        message: 'The specified namespace does not exist'
      }
    });
  }

  // Generic error
  return res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
      details: process.env.NODE_ENV === 'development' ? { stack: err.stack } : undefined
    }
  });
}
