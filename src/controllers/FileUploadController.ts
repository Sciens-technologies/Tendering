import { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import { asyncHandler } from '../middleware/errorHandler';
import { AppError } from '../middleware/errorHandler';

export class FileUploadController {
  static uploadSingle = asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
    if (!req.file) {
      throw new AppError('No file uploaded', 400);
    }

    const file = req.file;
    const uploadType = req.body.uploadType || 'tender-documents';
    
    // Construct file path relative to uploads directory
    const relativePath = path.join('uploads', uploadType, file.filename);
    const absolutePath = path.join(__dirname, '../../', relativePath);

    // Construct URL for file access
    const fileUrl = `http://${req.get('host')}/${relativePath}`;

    const fileInfo = {
      originalName: file.originalname,
      filename: file.filename,
      filePath: relativePath, // Use this in tender documents
      fileUrl: fileUrl, // Direct access URL
      absolutePath: absolutePath,
      fileSize: file.size,
      mimeType: file.mimetype,
      uploadType: uploadType,
      uploadedAt: new Date(),
    };

    res.status(200).json({
      success: true,
      message: 'File uploaded successfully',
      data: fileInfo,
    });
  });
}

