import { Request, Response, NextFunction } from 'express';
import { TenderModel, Tender } from '../models/Tender';
import { TenderDocumentModel, TenderDocument } from '../models/TenderDocument';
import { asyncHandler, ValidationError } from '../middleware/errorHandler';

export interface TenderWithDocuments extends Tender {
  documents?: TenderDocument[];
}

export class TenderController {
  static create = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { documents, ...tenderData } = req.body;
    const tender = await TenderModel.create(tenderData as Tender);
    
    // Create documents if provided
    let createdDocuments: TenderDocument[] = [];
    if (documents && Array.isArray(documents) && documents.length > 0) {
      const documentPromises = documents.map((doc: Partial<TenderDocument>) => {
        return TenderDocumentModel.create({
          ...doc,
          tender_id: tender.tender_id!,
        } as TenderDocument);
      });
      createdDocuments = await Promise.all(documentPromises);
    }
    
    const response: TenderWithDocuments = {
      ...tender,
      documents: createdDocuments,
    };
    
    res.status(201).json({
      success: true,
      message: 'Tender created successfully',
      data: response,
    });
  });

  static getAll = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const filters = {
      tender_type: req.query.tender_type as string | undefined,
      selection_method: req.query.selection_method as string | undefined,
      tender_category: req.query.tender_category as string | undefined,
      department: req.query.department as string | undefined,
      status: req.query.status as string | undefined,
      search: req.query.search as string | undefined,
      limit: req.query.limit ? parseInt(req.query.limit as string, 10) : undefined,
      offset: req.query.offset ? parseInt(req.query.offset as string, 10) : undefined,
    };

    const result = await TenderModel.findAll(filters);
    
    res.status(200).json({
      success: true,
      message: 'Tenders retrieved successfully',
      data: result.tenders,
      pagination: {
        total: result.total,
        limit: filters.limit || 10,
        offset: filters.offset || 0,
      },
    });
  });

  static getById = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const tenderId = parseInt(req.params.id, 10);
    
    if (isNaN(tenderId) || tenderId <= 0) {
      throw new ValidationError('Invalid tender ID');
    }
    
    const tender = await TenderModel.findById(tenderId);
    const documents = await TenderDocumentModel.findByTenderId(tenderId);
    
    // Add full download URLs to documents (only if file_path exists)
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const documentsWithUrls = (documents || []).map((doc: TenderDocument) => {
      const docWithUrl: any = { ...doc };
      // Only add download_url if file_path exists and is not empty
      if (doc.file_path && doc.file_path.trim() !== '') {
        // Normalize file_path: remove leading slash if present, ensure it starts with uploads/
        let normalizedPath = doc.file_path.trim();
        if (normalizedPath.startsWith('/')) {
          normalizedPath = normalizedPath.substring(1);
        }
        // Ensure it starts with uploads/ (in case it doesn't)
        if (!normalizedPath.startsWith('uploads/')) {
          normalizedPath = `uploads/${normalizedPath}`;
        }
        // Replace uploads/tenders/ with uploads/tender-documents/ to match actual folder structure
        normalizedPath = normalizedPath.replace(/uploads\/tenders\//g, 'uploads/tender-documents/');
        docWithUrl.download_url = `${baseUrl}/${normalizedPath}`;
      }
      return docWithUrl;
    });
    
    // Format the response with all tender details
    const response: TenderWithDocuments = {
      ...tender,
      documents: documentsWithUrls,
    };
    
    res.status(200).json({
      success: true,
      message: 'Tender retrieved successfully',
      data: response,
    });
  });

  static update = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const tenderId = parseInt(req.params.id, 10);
    
    if (isNaN(tenderId) || tenderId <= 0) {
      throw new ValidationError('Invalid tender ID');
    }
    
    const { documents, ...tenderData } = req.body;
    const tender = await TenderModel.update(tenderId, tenderData as Partial<Tender>);
    
    // Update documents if provided
    let updatedDocuments: TenderDocument[] = [];
    if (documents && Array.isArray(documents)) {
      // Get existing documents
      const existingDocuments = await TenderDocumentModel.findByTenderId(tenderId);
      
      // Delete all existing documents and create new ones
      // (You can implement a more sophisticated update logic if needed)
      if (documents.length > 0) {
        // Delete existing documents
        for (const doc of existingDocuments) {
          await TenderDocumentModel.delete(doc.document_id!);
        }
        
        // Create new documents
        const documentPromises = documents.map((doc: Partial<TenderDocument>) => {
          return TenderDocumentModel.create({
            ...doc,
            tender_id: tenderId,
          } as TenderDocument);
        });
        updatedDocuments = await Promise.all(documentPromises);
      }
    } else {
      // If documents not provided, get existing ones
      updatedDocuments = await TenderDocumentModel.findByTenderId(tenderId);
    }
    
    // Add full download URLs to documents (only if file_path exists)
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const documentsWithUrls = (updatedDocuments || []).map((doc: TenderDocument) => {
      const docWithUrl: any = { ...doc };
      // Only add download_url if file_path exists and is not empty
      if (doc.file_path && doc.file_path.trim() !== '') {
        // Normalize file_path: remove leading slash if present, ensure it starts with uploads/
        let normalizedPath = doc.file_path.trim();
        if (normalizedPath.startsWith('/')) {
          normalizedPath = normalizedPath.substring(1);
        }
        // Ensure it starts with uploads/ (in case it doesn't)
        if (!normalizedPath.startsWith('uploads/')) {
          normalizedPath = `uploads/${normalizedPath}`;
        }
        // Replace uploads/tenders/ with uploads/tender-documents/ to match actual folder structure
        normalizedPath = normalizedPath.replace(/uploads\/tenders\//g, 'uploads/tender-documents/');
        docWithUrl.download_url = `${baseUrl}/${normalizedPath}`;
      }
      return docWithUrl;
    });
    
    // Format response similar to getById for consistency
    const response: TenderWithDocuments = {
      ...tender,
      documents: documentsWithUrls,
    };
    
    res.status(200).json({
      success: true,
      message: 'Tender updated successfully',
      data: response,
    });
  });

  static delete = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const tenderId = parseInt(req.params.id, 10);
    await TenderModel.delete(tenderId);
    // Documents will be automatically deleted due to CASCADE constraint
    
    res.status(200).json({
      success: true,
      message: 'Tender deleted successfully',
    });
  });
}

