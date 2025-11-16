import { Request, Response, NextFunction } from 'express';

export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400);
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string = 'Resource') {
    super(`${resource} not found`, 404);
  }
}

export class DatabaseError extends AppError {
  constructor(message: string) {
    super(`Database error: ${message}`, 500);
  }
}

export const errorHandler = (
  err: Error | AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  let statusCode = 500;
  let message = 'Internal Server Error';
  let errorDetails: any = null;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    
    // Try to parse validation error details if it's JSON
    if (err instanceof ValidationError) {
      try {
        const parsed = JSON.parse(message);
        if (Array.isArray(parsed)) {
          errorDetails = parsed;
          message = 'Validation failed';
        }
      } catch {
        // Not JSON, use message as is
      }
    }
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = err.message;
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid ID format';
  }

  // Log error (but don't make it seem like a crash)
  if (process.env.NODE_ENV === 'development') {
    if (statusCode >= 500) {
      console.error(`[${statusCode}] ${message}`);
      if (err.stack) {
        console.error('Stack:', err.stack);
      }
    } else {
      // For validation errors (400), just log as info
      console.log(`[${statusCode}] ${message}`);
    }
  }

  // Ensure response hasn't been sent already
  if (!res.headersSent) {
    // Send error response - never crash, always return JSON
    res.status(statusCode).json({
      success: false,
      error: {
        message,
        ...(errorDetails && { details: errorDetails }),
        ...(process.env.NODE_ENV === 'development' && statusCode >= 500 && { stack: err.stack }),
      },
    });
  }
};

export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

