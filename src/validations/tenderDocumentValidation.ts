import { body, param } from 'express-validator';

export const createTenderDocumentValidation = [
  body('tender_id')
    .isInt({ min: 1 })
    .withMessage('Tender ID is required and must be a positive integer'),
  
  body('document_type')
    .optional()
    .isIn([
      'Tender Document',
      'Technical Specification',
      'BOQ Format',
      'Terms & Conditions',
      'Draft Contract',
      'Additional Supporting Document'
    ])
    .withMessage('Document type must be one of the allowed types'),
  
  body('file_name')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('File name must not exceed 255 characters'),
  
  body('file_path')
    .trim()
    .notEmpty()
    .withMessage('File path is required')
    .isString()
    .withMessage('File path must be a string'),
  
  body('file_size')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('File size must be a positive number'),
  
  body('mime_type')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('MIME type must not exceed 100 characters'),
  
  body('uploaded_by')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Uploaded by must not exceed 255 characters'),
];

export const updateTenderDocumentValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Document ID must be a positive integer'),
  
  body('document_type')
    .optional()
    .isIn([
      'Tender Document',
      'Technical Specification',
      'BOQ Format',
      'Terms & Conditions',
      'Draft Contract',
      'Additional Supporting Document'
    ])
    .withMessage('Document type must be one of the allowed types'),
  
  body('file_name')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('File name must not exceed 255 characters'),
  
  body('file_path')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('File path cannot be empty')
    .isString()
    .withMessage('File path must be a string'),
  
  body('file_size')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('File size must be a positive number'),
  
  body('mime_type')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('MIME type must not exceed 100 characters'),
  
  body('uploaded_by')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Uploaded by must not exceed 255 characters'),
];

export const getTenderDocumentByIdValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Document ID must be a positive integer'),
];

export const getTenderDocumentsByTenderIdValidation = [
  param('tenderId')
    .isInt({ min: 1 })
    .withMessage('Tender ID must be a positive integer'),
];

export const deleteTenderDocumentValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Document ID must be a positive integer'),
];


