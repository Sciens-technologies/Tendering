import { Request, Response, NextFunction } from 'express';
import { validationResult, ValidationChain } from 'express-validator';
import { ValidationError } from './errorHandler';

export const validate = (validations: ValidationChain[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await Promise.all(validations.map(validation => validation.run(req)));

      const errors = validationResult(req);
      if (errors.isEmpty()) {
        return next();
      }

      const errorMessages = errors.array().map(err => {
        // Handle different error types from express-validator
        let field = 'unknown';
        
        if (err.type === 'field') {
          // FieldValidationError has 'path' property
          field = (err as any).path || 'unknown';
        } else if (err.type === 'alternative' || err.type === 'unknown_fields') {
          // AlternativeValidationError and UnknownFieldsError may have different structures
          field = (err as any).path || (err as any).param || 'unknown';
        } else {
          // Fallback for other error types
          field = (err as any).param || (err as any).path || 'unknown';
        }
        
        return {
          field: field,
          message: err.msg || 'Validation error',
        };
      });

      // Always return error details as JSON string for proper parsing
      const errorMessage = JSON.stringify(errorMessages);

      // Pass error to error handler using next() instead of throwing
      return next(new ValidationError(errorMessage));
    } catch (error: any) {
      // Catch any unexpected errors and pass to error handler
      return next(error);
    }
  };
};




