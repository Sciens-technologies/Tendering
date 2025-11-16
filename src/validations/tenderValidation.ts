import { body, query, param } from 'express-validator';

export const createTenderValidation = [
  body('tender_title')
    .trim()
    .notEmpty()
    .withMessage('Tender title is required')
    .isLength({ max: 255 })
    .withMessage('Tender title must not exceed 255 characters'),
  
  body('documents')
    .optional()
    .isArray()
    .withMessage('Documents must be an array'),
  
  body('documents.*.document_type')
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
  
  body('documents.*.file_name')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('File name must not exceed 255 characters'),
  
  body('documents.*.file_path')
    .optional()
    .notEmpty()
    .withMessage('File path cannot be empty if provided')
    .isString()
    .withMessage('File path must be a string'),
  
  body('documents.*.file_size')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('File size must be a positive number'),
  
  body('documents.*.mime_type')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('MIME type must not exceed 100 characters'),
  
  body('documents.*.uploaded_by')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Uploaded by must not exceed 255 characters'),
  
  body('description')
    .optional()
    .isString()
    .withMessage('Description must be a string'),
  
  body('tender_type')
    .optional()
    .isIn(['Goods', 'Services', 'Works'])
    .withMessage('Tender type must be one of: Goods, Services, Works'),
  
  body('tender_type_cover')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Tender type cover must not exceed 255 characters'),
  
  body('selection_method')
    .notEmpty()
    .withMessage('Selection method is required')
    .isIn(['L1', 'QCBS', 'Item wise L1'])
    .withMessage('Selection method must be one of: L1, QCBS, Item wise L1'),
  
  body('pre_qualification')
    .optional()
    .isBoolean()
    .withMessage('Pre-qualification must be a boolean'),
  
  body('minimum_technical_score')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Minimum technical score must be between 0 and 100'),
  
  body('technical_weightage')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Technical weightage must be between 0 and 100'),
  
  body('financial_weightage')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Financial weightage must be between 0 and 100'),
  
  body('qcb_score_formula')
    .optional()
    .isString()
    .withMessage('QCBS score formula must be a string'),
  
  body('department')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Department must not exceed 255 characters'),
  
  body('division')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Division must not exceed 255 characters'),
  
  body('tender_category')
    .optional()
    .isIn(['Open', 'Limited', 'Single'])
    .withMessage('Tender category must be one of: Open, Limited, Single'),
  
  body('tender_validity_days')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Tender validity days must be a positive integer'),
  
  body('prebid_query_submission')
    .optional()
    .isISO8601()
    .withMessage('Prebid query submission must be a valid date'),
  
  body('bid_submission_end')
    .optional()
    .isISO8601()
    .withMessage('Bid submission end must be a valid date'),
  
  body('prebid_meeting_required')
    .optional()
    .isBoolean()
    .withMessage('Prebid meeting required must be a boolean'),
  
  body('prebid_meeting_datetime')
    .optional()
    .isISO8601()
    .withMessage('Prebid meeting datetime must be a valid date'),
  
  body('prebid_meeting_location')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Prebid meeting location must not exceed 255 characters'),
  
  body('bid_opening_datetime')
    .optional()
    .isISO8601()
    .withMessage('Bid opening datetime must be a valid date'),
  
  body('emd_required')
    .optional()
    .isBoolean()
    .withMessage('EMD required must be a boolean'),
  
  body('emd_amount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('EMD amount must be a positive number'),
  
  body('emd_exemption_allowed')
    .optional()
    .isBoolean()
    .withMessage('EMD exemption allowed must be a boolean'),
  
  body('emd_submission_mode')
    .optional()
    .isString()
    .withMessage('EMD submission mode must be a string'),
  
  body('tender_fee')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Tender fee must be a positive number'),
  
  body('tender_fee_payment_mode')
    .optional()
    .isIn(['Online', 'Offline'])
    .withMessage('Tender fee payment mode must be Online or Offline'),
  
  body('performance_security_percent')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Performance security percent must be between 0 and 100'),
];

export const updateTenderValidation = [
  param('id')
    .notEmpty()
    .withMessage('Tender ID is required')
    .custom((value) => {
      const id = parseInt(value, 10);
      if (isNaN(id) || id <= 0) {
        throw new Error('Tender ID must be a positive integer');
      }
      return true;
    }),
  
  body('tender_title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Tender title cannot be empty')
    .isLength({ max: 255 })
    .withMessage('Tender title must not exceed 255 characters'),
  
  body('documents')
    .optional()
    .isArray()
    .withMessage('Documents must be an array'),
  
  body('documents.*.document_type')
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
  
  body('documents.*.file_name')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('File name must not exceed 255 characters'),
  
  body('documents.*.file_path')
    .if((value, { req }) => req.body.documents && Array.isArray(req.body.documents))
    .optional()
    .notEmpty()
    .withMessage('File path cannot be empty')
    .isString()
    .withMessage('File path must be a string'),
  
  body('documents.*.file_size')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('File size must be a positive number'),
  
  body('documents.*.mime_type')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('MIME type must not exceed 100 characters'),
  
  body('documents.*.uploaded_by')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Uploaded by must not exceed 255 characters'),
  
  body('description')
    .optional()
    .isString()
    .withMessage('Description must be a string'),
  
  body('tender_type')
    .optional()
    .isIn(['Goods', 'Services', 'Works'])
    .withMessage('Tender type must be one of: Goods, Services, Works'),
  
  body('tender_type_cover')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Tender type cover must not exceed 255 characters'),
  
  body('selection_method')
    .optional()
    .isIn(['L1', 'QCBS', 'Item wise L1'])
    .withMessage('Selection method must be one of: L1, QCBS, Item wise L1'),
  
  body('pre_qualification')
    .optional()
    .isBoolean()
    .withMessage('Pre-qualification must be a boolean'),
  
  body('minimum_technical_score')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Minimum technical score must be between 0 and 100'),
  
  body('technical_weightage')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Technical weightage must be between 0 and 100'),
  
  body('financial_weightage')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Financial weightage must be between 0 and 100'),
  
  body('qcb_score_formula')
    .optional()
    .isString()
    .withMessage('QCBS score formula must be a string'),
  
  body('department')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Department must not exceed 255 characters'),
  
  body('division')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Division must not exceed 255 characters'),
  
  body('tender_category')
    .optional()
    .isIn(['Open', 'Limited', 'Single'])
    .withMessage('Tender category must be one of: Open, Limited, Single'),
  
  body('tender_validity_days')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Tender validity days must be a positive integer'),
  
  body('prebid_query_submission')
    .optional()
    .isISO8601()
    .withMessage('Prebid query submission must be a valid date'),
  
  body('bid_submission_end')
    .optional()
    .isISO8601()
    .withMessage('Bid submission end must be a valid date'),
  
  body('prebid_meeting_required')
    .optional()
    .isBoolean()
    .withMessage('Prebid meeting required must be a boolean'),
  
  body('prebid_meeting_datetime')
    .optional()
    .isISO8601()
    .withMessage('Prebid meeting datetime must be a valid date'),
  
  body('prebid_meeting_location')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Prebid meeting location must not exceed 255 characters'),
  
  body('bid_opening_datetime')
    .optional()
    .isISO8601()
    .withMessage('Bid opening datetime must be a valid date'),
  
  body('emd_required')
    .optional()
    .isBoolean()
    .withMessage('EMD required must be a boolean'),
  
  body('emd_amount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('EMD amount must be a positive number'),
  
  body('emd_exemption_allowed')
    .optional()
    .isBoolean()
    .withMessage('EMD exemption allowed must be a boolean'),
  
  body('emd_submission_mode')
    .optional()
    .isString()
    .withMessage('EMD submission mode must be a string'),
  
  body('tender_fee')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Tender fee must be a positive number'),
  
  body('tender_fee_payment_mode')
    .optional()
    .isIn(['Online', 'Offline'])
    .withMessage('Tender fee payment mode must be Online or Offline'),
  
  body('performance_security_percent')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Performance security percent must be between 0 and 100'),
];

export const getTendersValidation = [
  query('tender_type')
    .optional()
    .isIn(['Goods', 'Services', 'Works'])
    .withMessage('Tender type must be one of: Goods, Services, Works'),
  
  query('selection_method')
    .optional()
    .isIn(['L1', 'QCBS', 'Item wise L1'])
    .withMessage('Selection method must be one of: L1, QCBS, Item wise L1'),
  
  query('tender_category')
    .optional()
    .isIn(['Open', 'Limited', 'Single'])
    .withMessage('Tender category must be one of: Open, Limited, Single'),
  
  query('department')
    .optional()
    .trim()
    .isString()
    .withMessage('Department must be a string'),
  
  query('status')
    .optional()
    .isIn(['Active', 'Closed', 'Draft', 'active', 'closed', 'draft'])
    .withMessage('Status must be one of: Active, Closed, Draft'),
  
  query('search')
    .optional()
    .trim()
    .isString()
    .withMessage('Search must be a string'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  
  query('offset')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Offset must be a non-negative integer'),
];

export const getTenderByIdValidation = [
  param('id')
    .notEmpty()
    .withMessage('Tender ID is required')
    .custom((value) => {
      const id = parseInt(value, 10);
      if (isNaN(id) || id <= 0) {
        throw new Error('Tender ID must be a positive integer');
      }
      return true;
    }),
];

export const deleteTenderValidation = [
  param('id')
    .notEmpty()
    .withMessage('Tender ID is required')
    .custom((value) => {
      const id = parseInt(value, 10);
      if (isNaN(id) || id <= 0) {
        throw new Error('Tender ID must be a positive integer');
      }
      return true;
    }),
];

