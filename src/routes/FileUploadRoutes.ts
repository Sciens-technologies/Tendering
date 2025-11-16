import { Router } from 'express';
import { FileUploadController } from '../controllers/FileUploadController';
import { uploadSingle } from '../middleware/upload';
import { body, param, query } from 'express-validator';
import { validate } from '../middleware/validationHandler';

export class FileUploadRoutes {
  private router: Router;

  constructor() {
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    // Upload single file
    this.router.post(
      '/upload',
      uploadSingle,
      validate([
        body('uploadType')
          .optional()
          .isString()
          .withMessage('Upload type must be a string'),
      ]),
      FileUploadController.uploadSingle
    );

    
  }

  public getRouter(): Router {
    return this.router;
  }
}

