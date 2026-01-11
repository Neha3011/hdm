import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { AppError, errorHandler } from '../../src/middleware/errorHandler.js';

describe('Error Handler Middleware', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockReq = {};
    mockRes = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis()
    };
    mockNext = vi.fn();
  });

  describe('AppError class', () => {
    it('should create AppError with required fields', () => {
      const error = new AppError(400, 'BAD_REQUEST', 'Invalid request');

      expect(error.statusCode).toBe(400);
      expect(error.code).toBe('BAD_REQUEST');
      expect(error.message).toBe('Invalid request');
      expect(error.details).toBeUndefined();
    });

    it('should create AppError with details', () => {
      const details = { field: 'email', reason: 'invalid format' };
      const error = new AppError(400, 'VALIDATION_ERROR', 'Validation failed', details);

      expect(error.statusCode).toBe(400);
      expect(error.details).toEqual(details);
    });

    it('should be instance of Error', () => {
      const error = new AppError(500, 'INTERNAL_ERROR', 'Something went wrong');

      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(AppError);
    });
  });

  describe('errorHandler middleware', () => {
    it('should handle AppError', () => {
      const error = new AppError(400, 'BAD_REQUEST', 'Bad request');

      errorHandler(error, mockReq as Request, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: {
          code: 'BAD_REQUEST',
          message: 'Bad request',
          details: undefined
        }
      });
    });

    it('should handle AppError with details', () => {
      const details = { errors: [{ field: 'name', message: 'required' }] };
      const error = new AppError(400, 'VALIDATION_ERROR', 'Validation failed', details);

      errorHandler(error, mockReq as Request, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Validation failed',
          details
        }
      });
    });

    it('should handle generic Error as 500', () => {
      const error = new Error('Something went wrong');

      errorHandler(error, mockReq as Request, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'An unexpected error occurred',
          details: undefined
        }
      });
    });

    it('should handle Error with no message', () => {
      const error = new Error();

      errorHandler(error, mockReq as Request, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'An unexpected error occurred',
          details: undefined
        }
      });
    });

    it('should handle different status codes', () => {
      const errors = [
        { code: 404, name: 'NOT_FOUND', message: 'Not found' },
        { code: 401, name: 'UNAUTHORIZED', message: 'Unauthorized' },
        { code: 403, name: 'FORBIDDEN', message: 'Forbidden' },
        { code: 409, name: 'CONFLICT', message: 'Conflict' },
        { code: 422, name: 'UNPROCESSABLE', message: 'Unprocessable' }
      ];

      errors.forEach(({ code, name, message }) => {
        const error = new AppError(code, name, message);
        vi.clearAllMocks();

        errorHandler(error, mockReq as Request, mockRes as Response, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(code);
        expect(mockRes.json).toHaveBeenCalledWith({
          error: {
            code: name,
            message: message,
            details: undefined
          }
        });
      });
    });
  });
});
