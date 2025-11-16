import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FileUploadService } from '../../services/file-upload.service';
import { TenderService, CreateTenderRequest, TenderDocument, Tender, TenderResponse } from '../../services/tender.service';
import { ToasterService } from '../../services/toaster.service';
import { firstValueFrom } from 'rxjs';

export interface TenderFormData {
  tenderType: string;
  tenderTitle: string;
  tenderReferenceNo: string;
  description: string;
  tenderTypeCategory: string;
  selectionMethod: string;
  department: string;
  division: string;
  tenderCategory: string;
  tenderValidity: string;
  preQualificationL1: string;
  minTechnicalScoreL1: string;
  preQualificationQCBS: string;
  technicalWeightage: string;
  financialWeightage: string;
  minTechnicalScoreQCBS: string;
  tenderPublicationDate: string;
  preBidQueryDate: string;
  preBidQueryTime: string;
  bidSubmissionDate: string;
  bidSubmissionTime: string;
  preBidMeetingRequired: string;
  preBidMeetingDate: string;
  preBidMeetingTime: string;
  preBidMeetingLocation: string;
  bidOpeningDate: string;
  bidOpeningTime: string;
  emdRequired: string;
  emdAmount: string;
  emdExemptionAllowed: string;
  emdSubmissionMode: string;
  tenderFee: string;
  tenderFeePaymentMode: string;
  performanceSecurity: string;
  tenderDocument: File | null;
  tenderDocumentUrl?: string;
  technicalSpecification: File | null;
  technicalSpecificationUrl?: string;
  boqFormat: File | null;
  boqFormatUrl?: string;
  termsConditions: File | null;
  termsConditionsUrl?: string;
  draftContract: File | null;
  draftContractUrl?: string;
  additionalDocuments: File | null;
  additionalDocumentsUrl?: string;
}

@Component({
  selector: 'app-create-tender-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './create-tender-form.html',
  styleUrl: './create-tender-form.scss',
})
export class CreateTenderForm implements OnInit, OnChanges {
  @Input() showForm: boolean = false;
  @Input() editTenderId: string | null = null;
  @Output() tenderCreated = new EventEmitter<TenderFormData>();
  @Output() cancelled = new EventEmitter<void>();

  isUploading: boolean = false;
  isCreating: boolean = false;
  isUpdating: boolean = false;
  uploadProgress: number = 0;
  showFileError: boolean = false;
  isLoadingTender: boolean = false;

  // Allowed MIME types for file uploads
  private readonly allowedMimeTypes = [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/jpg',
    // Document formats
    'application/msword', // .doc
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
    'application/vnd.ms-excel', // .xls
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
    'application/vnd.ms-powerpoint', // .ppt
    'application/vnd.openxmlformats-officedocument.presentationml.presentation', // .pptx
    'text/plain', // .txt
    'application/rtf', // .rtf
  ];

  // Maximum file size: 10 MB in bytes
  private readonly maxFileSize = 10 * 1024 * 1024; // 10 MB

  // Field name mapping for better error messages
  private readonly fieldNameMap: { [key: string]: string } = {
    tenderDocument: 'Tender Document (RFP / RFQ)',
    technicalSpecification: 'Technical Specification',
    boqFormat: 'BOQ Format',
    termsConditions: 'Terms & Conditions',
    draftContract: 'Draft Contract / Agreement',
    additionalDocuments: 'Additional Supporting Documents'
  };

  constructor(
    private fileUploadService: FileUploadService,
    private tenderService: TenderService,
    private toasterService: ToasterService
  ) {}

  newTender: TenderFormData = {
    tenderType: '',
    tenderTitle: '',
    tenderReferenceNo: '',
    description: '',
    tenderTypeCategory: '',
    selectionMethod: '',
    department: '',
    division: '',
    tenderCategory: '',
    tenderValidity: '',
    preQualificationL1: '',
    minTechnicalScoreL1: '',
    preQualificationQCBS: '',
    technicalWeightage: '',
    financialWeightage: '',
    minTechnicalScoreQCBS: '',
    tenderPublicationDate: '',
    preBidQueryDate: '',
    preBidQueryTime: '',
    bidSubmissionDate: '',
    bidSubmissionTime: '',
    preBidMeetingRequired: 'No',
    preBidMeetingDate: '',
    preBidMeetingTime: '',
    preBidMeetingLocation: '',
    bidOpeningDate: '',
    bidOpeningTime: '',
    emdRequired: 'No',
    emdAmount: '',
    emdExemptionAllowed: 'No',
    emdSubmissionMode: 'Online',
    tenderFee: '',
    tenderFeePaymentMode: 'Online',
    performanceSecurity: '',
    tenderDocument: null,
    technicalSpecification: null,
    boqFormat: null,
    termsConditions: null,
    draftContract: null,
    additionalDocuments: null
  };

  async ngOnInit() {
    if (this.editTenderId) {
      await this.loadTenderForEdit();
    } else {
      this.generateTenderReference();
      this.setTenderPublicationDate();
    }
  }

  async ngOnChanges(changes: SimpleChanges) {
    if (changes['editTenderId'] || changes['showForm']) {
      if (this.editTenderId && this.showForm) {
        await this.loadTenderForEdit();
      } else if (!this.editTenderId && this.showForm) {
        this.resetForm();
      }
    }
  }

  async loadTenderForEdit() {
    if (!this.editTenderId) return;

    this.isLoadingTender = true;
    try {
      const response = await firstValueFrom(this.tenderService.getTenderById(this.editTenderId));
      const tender = ((response as TenderResponse)?.data ?? response) as Tender | undefined;
      if (!tender) {
        throw new Error('Tender data not found for editing');
      }
      console.log('Loaded tender data for edit:', tender);
      
      // Helper function to split datetime into date and time
      const splitDateTime = (dateTimeString: string | undefined): { date: string; time: string } => {
        if (!dateTimeString) return { date: '', time: '' };
        try {
          const date = new Date(dateTimeString);
          const dateStr = date.toISOString().split('T')[0];
          const timeStr = date.toTimeString().split(' ')[0].substring(0, 5); // HH:mm format
          return { date: dateStr, time: timeStr };
        } catch {
          return { date: '', time: '' };
        }
      };

      // Populate form with tender data - Basic fields first
      this.newTender.tenderType = tender.tender_type_cover || tender.tenderType || '';
      this.newTender.tenderTitle = tender.tender_title || tender.title || '';
      this.newTender.tenderReferenceNo =
        tender.tender_reference_no ||
        (tender.tender_id !== undefined && tender.tender_id !== null ? String(tender.tender_id) :
          tender.id !== undefined && tender.id !== null ? String(tender.id) : '');
      this.newTender.description = tender.description || '';
      this.newTender.tenderTypeCategory = tender.tender_type || tender.category || '';
      this.newTender.selectionMethod = tender.selection_method || '';
      this.newTender.department = tender.department || '';
      this.newTender.division = tender.division || '';
      this.newTender.tenderCategory = tender.tender_category || '';
      this.newTender.tenderValidity = tender.tender_validity_days?.toString() || '';
      
      // Parse dates if available
      const publicationSource = tender.publication_date || tender.created_at;
      if (publicationSource) {
        const date = new Date(publicationSource);
        this.newTender.tenderPublicationDate = date.toISOString().split('T')[0];
      }

      // Parse pre-bid query date and time
      const preBidQuery = splitDateTime(tender.prebid_query_submission);
      this.newTender.preBidQueryDate = preBidQuery.date;
      this.newTender.preBidQueryTime = preBidQuery.time;

      // Parse bid submission date and time
      const bidSubmission = splitDateTime(tender.bid_submission_end);
      this.newTender.bidSubmissionDate = bidSubmission.date;
      this.newTender.bidSubmissionTime = bidSubmission.time;

      // Parse bid opening date and time
      const bidOpening = splitDateTime(tender.bid_opening_datetime);
      this.newTender.bidOpeningDate = bidOpening.date;
      this.newTender.bidOpeningTime = bidOpening.time;

      // Pre-bid meeting fields
      this.newTender.preBidMeetingRequired = this.boolToYesNo(tender.prebid_meeting_required) || 'No';
      if (tender.prebid_meeting_required) {
        const preBidMeeting = splitDateTime(tender.prebid_meeting_datetime);
        this.newTender.preBidMeetingDate = preBidMeeting.date;
        this.newTender.preBidMeetingTime = preBidMeeting.time;
        this.newTender.preBidMeetingLocation = tender.prebid_meeting_location || '';
      }

      // EMD fields
      this.newTender.emdRequired = this.boolToYesNo(tender.emd_required) || 'No';
      if (tender.emd_required) {
        this.newTender.emdAmount = tender.emd_amount?.toString() || '';
        this.newTender.emdExemptionAllowed = this.boolToYesNo(tender.emd_exemption_allowed) || 'No';
        this.newTender.emdSubmissionMode = tender.emd_submission_mode || 'Online';
      }

      // Tender fee fields
      this.newTender.tenderFee = tender.tender_fee?.toString() || '';
      this.newTender.tenderFeePaymentMode = tender.tender_fee_payment_mode || 'Online';

      // Performance security
      this.newTender.performanceSecurity = tender.performance_security_percent?.toString() || '';

      // Check selection method and populate conditional fields
      const selectionMethod = tender.selection_method || '';
      
      // L1 fields (check directly from tender data, not from getter)
      if (selectionMethod === 'L1' || selectionMethod === 'Item wise L1') {
        this.newTender.preQualificationL1 = this.boolToYesNo(tender.pre_qualification);
        const minScore = tender.minimum_technical_score ?? tender.min_technical_score;
        this.newTender.minTechnicalScoreL1 = minScore?.toString() || '';
      }

      // QCBS fields (check directly from tender data, not from getter)
      if (selectionMethod === 'QCBS') {
        this.newTender.preQualificationQCBS = this.boolToYesNo(tender.pre_qualification);
        this.newTender.technicalWeightage = tender.technical_weightage?.toString() || '';
        this.newTender.financialWeightage = tender.financial_weightage?.toString() || '';
        const minScore = tender.minimum_technical_score ?? tender.min_technical_score;
        this.newTender.minTechnicalScoreQCBS = minScore?.toString() || '';
      }
      
      console.log('Form data after loading:', this.newTender);
      
      // Note: For edit mode, we might want to make tender document optional
      // since existing documents are already uploaded
      this.showFileError = false;
    } catch (error: any) {
      console.error('Error loading tender for edit:', error);
      this.toasterService.error('Failed to load tender data. Please try again.');
    } finally {
      this.isLoadingTender = false;
    }
  }

  generateTenderReference() {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    this.newTender.tenderReferenceNo = `TEN/${year}/${random}`;
  }

  setTenderPublicationDate() {
    this.newTender.tenderPublicationDate = new Date().toISOString().split('T')[0];
  }

  onFileChange(event: Event, field: string) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      
      // Validate file type
      if (!this.isValidFileType(file)) {
        const fieldName = this.fieldNameMap[field] || field;
        this.toasterService.error(
          `${fieldName}: Invalid file type. Allowed types: PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, TXT, RTF, JPEG, PNG, JPG`
        );
        // Reset the input
        input.value = '';
        (this.newTender as any)[field] = null;
        if (field === 'tenderDocument') {
          this.showFileError = false;
        }
        return;
      }

      // Validate file size
      if (!this.isValidFileSize(file)) {
        const fieldName = this.fieldNameMap[field] || field;
        const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
        this.toasterService.error(
          `${fieldName}: File size (${fileSizeMB} MB) exceeds the maximum allowed size of 10 MB`
        );
        // Reset the input
        input.value = '';
        (this.newTender as any)[field] = null;
        if (field === 'tenderDocument') {
          this.showFileError = false;
        }
        return;
      }

      // File is valid, assign it
      (this.newTender as any)[field] = file;
      if (field === 'tenderDocument') {
        this.showFileError = false;
      }
    }
  }

  private isValidFileType(file: File): boolean {
    return this.allowedMimeTypes.includes(file.type);
  }

  private isValidFileSize(file: File): boolean {
    return file.size <= this.maxFileSize;
  }

  get isL1Selected(): boolean {
    return this.newTender.selectionMethod === 'L1' || this.newTender.selectionMethod === 'Item wise L1';
  }

  get isQCBSSelected(): boolean {
    return this.newTender.selectionMethod === 'QCBS';
  }

  parseFloat(value: string | number | null | undefined): number {
    if (value === null || value === undefined) return 0;
    return parseFloat(String(value)) || 0;
  }

  private boolToYesNo(value: boolean | string | undefined | null): string {
    if (value === true || value === 'Yes' || value === 'yes') return 'Yes';
    if (value === false || value === 'No' || value === 'no') return 'No';
    return '';
  }

  get qcbsWeightageSum(): number {
    if (!this.isQCBSSelected) return 0;
    return this.parseFloat(this.newTender.technicalWeightage) + this.parseFloat(this.newTender.financialWeightage);
  }

  get isQcbsWeightageValid(): boolean {
    if (!this.isQCBSSelected) return true;
    return this.qcbsWeightageSum === 100;
  }

  async onSubmitTender(form: any) {
    console.log('Form submission started', form);
    console.log('Form data:', this.newTender);
    
    // Custom validation for required fields
    const validationErrors: string[] = [];
    
    // Basic required fields
    if (!this.newTender.tenderType) {
      validationErrors.push('Tender cover type is required');
    }
    if (!this.newTender.tenderTitle || this.newTender.tenderTitle.trim().length < 5) {
      validationErrors.push('Tender title is required (minimum 5 characters)');
    }
    if (!this.newTender.description || this.newTender.description.trim().length < 20) {
      validationErrors.push('Description is required (minimum 20 characters)');
    }
    if (!this.newTender.tenderTypeCategory) {
      validationErrors.push('Tender type is required');
    }
    if (!this.newTender.selectionMethod) {
      validationErrors.push('Selection method is required');
    }
    if (!this.newTender.department || this.newTender.department.trim().length < 3) {
      validationErrors.push('Department is required (minimum 3 characters)');
    }
    if (!this.newTender.tenderCategory) {
      validationErrors.push('Tender category is required');
    }
    if (!this.newTender.tenderValidity || parseInt(this.newTender.tenderValidity) < 1) {
      validationErrors.push('Tender validity is required (minimum 1 day)');
    }
    
    // Date and time fields
    if (!this.newTender.preBidQueryDate) {
      validationErrors.push('Pre-bid query submission date is required');
    }
    if (!this.newTender.preBidQueryTime) {
      validationErrors.push('Pre-bid query submission time is required');
    }
    if (!this.newTender.bidSubmissionDate) {
      validationErrors.push('Bid submission end date is required');
    }
    if (!this.newTender.bidSubmissionTime) {
      validationErrors.push('Bid submission end time is required');
    }
    if (!this.newTender.bidOpeningDate) {
      validationErrors.push('Bid opening date is required');
    }
    if (!this.newTender.bidOpeningTime) {
      validationErrors.push('Bid opening time is required');
    }
    
    // Pre-bid meeting fields
    if (!this.newTender.preBidMeetingRequired) {
      validationErrors.push('Pre-bid meeting required selection is required');
    }
    if (this.newTender.preBidMeetingRequired === 'Yes') {
      if (!this.newTender.preBidMeetingDate) {
        validationErrors.push('Pre-bid meeting date is required');
      }
      if (!this.newTender.preBidMeetingTime) {
        validationErrors.push('Pre-bid meeting time is required');
      }
      if (!this.newTender.preBidMeetingLocation || this.newTender.preBidMeetingLocation.trim().length === 0) {
        validationErrors.push('Pre-bid meeting location is required');
      }
    }
    
    // EMD fields
    if (!this.newTender.emdRequired) {
      validationErrors.push('EMD required selection is required');
    }
    if (this.newTender.emdRequired === 'Yes') {
      if (!this.newTender.emdAmount || parseFloat(this.newTender.emdAmount) <= 0) {
        validationErrors.push('EMD amount is required when EMD is required');
      }
    }
    
    // Selection method specific fields
    if (this.newTender.selectionMethod === 'L1' || this.newTender.selectionMethod === 'Item wise L1') {
      if (!this.newTender.preQualificationL1) {
        validationErrors.push('Pre-qualification is required for L1 selection method');
      }
    }
    
    if (this.newTender.selectionMethod === 'QCBS') {
      if (!this.newTender.preQualificationQCBS) {
        validationErrors.push('Pre-qualification is required for QCBS selection method');
      }
      if (!this.newTender.technicalWeightage || parseFloat(this.newTender.technicalWeightage) <= 0) {
        validationErrors.push('Technical weightage is required for QCBS');
      }
      if (!this.newTender.financialWeightage || parseFloat(this.newTender.financialWeightage) <= 0) {
        validationErrors.push('Financial weightage is required for QCBS');
      }
      const technical = parseFloat(this.newTender.technicalWeightage) || 0;
      const financial = parseFloat(this.newTender.financialWeightage) || 0;
      if (technical + financial !== 100) {
        validationErrors.push('Technical and Financial weightage must sum to 100%');
      }
    }
    
    // Show validation errors if any
    if (validationErrors.length > 0) {
      // Mark all form controls as touched to show validation errors
      if (form && form.controls) {
        Object.keys(form.controls).forEach(key => {
          form.controls[key].markAsTouched();
        });
      }
      // Show first error in toaster
      if (validationErrors.length > 0) {
        this.toasterService.error(validationErrors[0]);
      }
      console.error('Validation errors:', validationErrors);
      return;
    }

    // Validate required file (only for new tenders, not for edit)
    if (!this.editTenderId && !this.newTender.tenderDocument) {
      this.showFileError = true;
      this.toasterService.error('Tender Document (RFP / RFQ): Please upload the required file');
      return;
    }
    this.showFileError = false;

    // Additional validation for QCBS weightage
    if (this.isQCBSSelected) {
      const technical = parseFloat(this.newTender.technicalWeightage) || 0;
      const financial = parseFloat(this.newTender.financialWeightage) || 0;
      if (technical + financial !== 100) {
        this.toasterService.error('Technical and Financial weightage must sum to 100%');
        return;
      }
    }

    this.isUploading = true;
    this.uploadProgress = 0;

    try {
      // Get existing documents if editing
      let existingDocuments: TenderDocument[] = [];
      if (this.editTenderId) {
        try {
          const existingResponse = await firstValueFrom(this.tenderService.getTenderById(this.editTenderId));
          const existingTender = ((existingResponse as TenderResponse)?.data ?? existingResponse) as Tender | undefined;
          existingDocuments = existingTender?.documents || [];
        } catch (error) {
          console.warn('Could not load existing documents:', error);
        }
      }

      // Collect all files to upload
      const filesToUpload: Array<{ file: File; field: string }> = [];

      if (this.newTender.tenderDocument) {
        filesToUpload.push({ file: this.newTender.tenderDocument, field: 'tenderDocument' });
      }
      if (this.newTender.technicalSpecification) {
        filesToUpload.push({ file: this.newTender.technicalSpecification, field: 'technicalSpecification' });
      }
      if (this.newTender.boqFormat) {
        filesToUpload.push({ file: this.newTender.boqFormat, field: 'boqFormat' });
      }
      if (this.newTender.termsConditions) {
        filesToUpload.push({ file: this.newTender.termsConditions, field: 'termsConditions' });
      }
      if (this.newTender.draftContract) {
        filesToUpload.push({ file: this.newTender.draftContract, field: 'draftContract' });
      }
      if (this.newTender.additionalDocuments) {
        filesToUpload.push({ file: this.newTender.additionalDocuments, field: 'additionalDocuments' });
      }

      // Upload all new files
      const uploadResults: Array<{ field: string; success: boolean; response?: any; file?: File }> = [];
      
      for (const { file, field } of filesToUpload) {
        try {
          const response = await firstValueFrom(this.fileUploadService.uploadFile(file, 'tender-documents'));
          console.log(`Upload response for ${field}:`, JSON.stringify(response, null, 2));
          
          // Handle wrapped response format { success: true, data: {...} }
          const hasSuccess = response && response['success'] === true;
          const hasData = response && response['data'] && typeof response['data'] === 'object';
          const hasLegacyFields = response && (response['fileUrl'] || response['filePath'] || response['fileId']);
          
          if (hasSuccess || hasData || hasLegacyFields) {
            console.log(`Upload successful for ${field}`);
            uploadResults.push({ field, success: true, response, file });
          } else {
            console.warn(`Upload response for ${field} is invalid:`, response);
            uploadResults.push({ field, success: false, file, response });
          }
        } catch (error: any) {
          console.error(`Error uploading ${field}:`, error);
          console.error(`Error details:`, error?.error || error?.message || error);
          uploadResults.push({ field, success: false, file, response: error });
        }
      }
      
      console.log('All upload results:', uploadResults);

      // Check if all required files uploaded successfully (only for new tenders)
      if (!this.editTenderId) {
        const failedUploads = uploadResults.filter(r => !r.success);
        if (failedUploads.length > 0) {
          const failedFields = failedUploads.map(r => this.fieldNameMap[r.field] || r.field).join(', ');
          this.toasterService.error(`Failed to upload: ${failedFields}. Please try again.`);
          this.isUploading = false;
          return;
        }
      }

      // Build documents array for API - merge existing with new
      const documentTypeMap: { [key: string]: string } = {
        tenderDocument: 'Tender Document',
        technicalSpecification: 'Technical Specification',
        boqFormat: 'BOQ Format',
        termsConditions: 'Terms & Conditions',
        draftContract: 'Draft Contract',
        additionalDocuments: 'Additional Supporting Document'
      }; 

      const allowedDocumentTypes = new Set<string>(Object.values(documentTypeMap));
      console.log('uploadResults', uploadResults);
      
      const newDocuments: TenderDocument[] = uploadResults
        .filter(r => r.success && r.response && r.file)
        .map(({ field, response, file }) => {
          try {
            // Extract data from wrapped response or use response directly
            const responseData = (response && response['data']) ? response['data'] : response;
            
            if (!responseData || typeof responseData !== 'object') {
              console.warn(`Invalid response data for ${field}:`, responseData);
              return null;
            }
            
            const mappedType = documentTypeMap[field] || field;
            
            // Get file path - convert to the format backend expects (/uploads/tenders/...)
            let filePath = responseData['filePath'] || responseData['fileUrl'] || responseData['fileId'] || '';
            
            // Convert filePath format if needed
            if (filePath) {
              // If it's a full URL, extract the path
              if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
                try {
                  const url = new URL(filePath);
                  filePath = url.pathname;
                } catch (e) {
                  // If URL parsing fails, try to extract path manually
                  const match = filePath.match(/\/uploads\/[^?]*/);
                  if (match) {
                    filePath = match[0];
                  }
                }
              }
              
              // Ensure it starts with /
              if (!filePath.startsWith('/')) {
                filePath = '/' + filePath;
              }
              
              // Replace tender-documents with tenders if needed
              if (filePath.includes('tender-documents')) {
                filePath = filePath.replace('tender-documents', 'tenders');
              }
            }
            
            // Get file size - use from response if available, otherwise from file
            const fileSizeValue = responseData['fileSize'] || (file ? file.size : 0);
            const fileSize = typeof fileSizeValue === 'number' 
              ? (fileSizeValue / 1024) // Convert bytes to KB
              : (parseFloat(String(fileSizeValue)) / 1024);
            
            // Get file name - use from response if available, otherwise from file
            const fileName = responseData['originalName'] || responseData['filename'] || (file ? file.name : 'unknown');
            
            // Get mime type
            const mimeType = responseData['mimeType'] || (file ? file.type : 'application/octet-stream');

            if (!filePath || !mappedType) {
              console.warn(`Missing filePath or document_type for ${field}:`, { filePath, mappedType, responseData });
              return null;
            }

            return {
              document_type: mappedType,
              file_name: fileName,
              file_path: filePath,
              file_size: fileSize, // In KB
              mime_type: mimeType,
              uploaded_by: 'Administrator'
            } as TenderDocument;
          } catch (error: any) {
            console.error(`Error processing document for ${field}:`, error);
            console.error(`Response was:`, response);
            return null;
          }
        })
        .filter((doc): doc is TenderDocument => !!doc && !!doc.file_path && !!doc.document_type);

      const mergedDocuments = this.editTenderId
        ? [...existingDocuments, ...newDocuments]
        : newDocuments;

      const documents: TenderDocument[] = mergedDocuments.filter(doc =>
        !!doc &&
        !!doc.file_path &&
        !!doc.document_type &&
        allowedDocumentTypes.has(doc.document_type)
      );

      console.log('Final documents array:', documents);

      // Transform form data to API format
      const apiData = this.transformToApiFormat(documents);

      // Create or update tender via API
      this.isUploading = false;
      
      if (this.editTenderId) {
        // Update existing tender
        this.isUpdating = true;
        try {
          const tenderResponse = await firstValueFrom(this.tenderService.updateTender(this.editTenderId, apiData));
          
          // Emit the tender data with API response
          this.tenderCreated.emit({ ...this.newTender });
          
          this.toasterService.success('Tender updated successfully!');
          
          // Reset form
          this.resetForm();
        } catch (error: any) {
          console.error('Error updating tender:', error);
          const errorMessage = error?.error?.message || error?.message || 'Error updating tender. Please try again.';
          this.toasterService.error(errorMessage);
        } finally {
          this.isUpdating = false;
        }
      } else {
        // Create new tender
        this.isCreating = true;
        try {
          const tenderResponse = await firstValueFrom(this.tenderService.createTender(apiData));
          
          // Emit the tender data with API response
          this.tenderCreated.emit({ ...this.newTender });
          
          this.toasterService.success('Tender created successfully!');
          
          // Reset form
          this.resetForm();
        } catch (error: any) {
          console.error('Error creating tender:', error);
          const errorMessage = error?.error?.message || error?.message || 'Error creating tender. Please try again.';
          this.toasterService.error(errorMessage);
        } finally {
          this.isCreating = false;
        }
      }
    } catch (error: any) {
      console.error('Error in onSubmitTender:', error);
      console.error('Error details:', error?.error || error?.message || error);
      const errorMessage = error?.error?.message || error?.message || 'Error uploading files. Please try again.';
      this.toasterService.error(`Error: ${errorMessage}`);
      this.isUploading = false;
      this.uploadProgress = 0;
    }
  }

  onCancel() {
    this.resetForm();
    this.cancelled.emit();
  }

  private transformToApiFormat(documents: TenderDocument[]): CreateTenderRequest {
    // Combine date and time fields
    const combineDateTime = (date: string, time: string): string => {
      if (!date || !time) return '';
      return new Date(`${date}T${time}`).toISOString();
    };

    const toBoolean = (value: string): boolean | undefined => {
      if (value === 'Yes') return true;
      if (value === 'No') return false;
      return undefined;
    };

    const parseNumber = (value: string | number | null | undefined): number | undefined => {
      if (value === null || value === undefined || value === '') return undefined;
      
      // If it's already a number, return it
      if (typeof value === 'number') {
        return isNaN(value) ? undefined : value;
      }
      
      // If it's a string, parse it
      if (typeof value === 'string') {
        // Remove non-numeric characters except decimal point and minus sign
        const cleaned = value.replace(/[^0-9.\-]/g, '');
        if (!cleaned) return undefined;
        const num = parseFloat(cleaned);
        return isNaN(num) ? undefined : num;
      }
      
      return undefined;
    };

    const parseInteger = (value: string | number | null | undefined): number | undefined => {
      if (value === null || value === undefined || value === '') return undefined;
      
      // If it's already a number, return it as integer
      if (typeof value === 'number') {
        return isNaN(value) ? undefined : Math.floor(value);
      }
      
      // If it's a string, parse it
      if (typeof value === 'string') {
        const num = parseInt(value, 10);
        return isNaN(num) ? undefined : num;
      }
      
      return undefined;
    };

    const publicationDateIso = this.newTender.tenderPublicationDate
      ? new Date(this.newTender.tenderPublicationDate).toISOString()
      : undefined;

    const tenderValidityDays = parseInteger(this.newTender.tenderValidity) ?? 0;

    const apiData: CreateTenderRequest = {
      tender_title: this.newTender.tenderTitle,
      selection_method: this.newTender.selectionMethod,
      tender_type: this.newTender.tenderTypeCategory,
      tender_type_cover: this.newTender.tenderType,
      description: this.newTender.description,
      department: this.newTender.department,
      division: this.newTender.division || undefined,
      tender_category: this.newTender.tenderCategory,
      tender_validity_days: tenderValidityDays,
      publication_date: publicationDateIso,
      prebid_query_submission: combineDateTime(this.newTender.preBidQueryDate, this.newTender.preBidQueryTime),
      bid_submission_end: combineDateTime(this.newTender.bidSubmissionDate, this.newTender.bidSubmissionTime),
      prebid_meeting_required: this.newTender.preBidMeetingRequired === 'Yes',
      bid_opening_datetime: combineDateTime(this.newTender.bidOpeningDate, this.newTender.bidOpeningTime),
      emd_required: this.newTender.emdRequired === 'Yes',
      documents: documents
    };

    if (apiData.prebid_meeting_required) {
      apiData.prebid_meeting_datetime = combineDateTime(
        this.newTender.preBidMeetingDate,
        this.newTender.preBidMeetingTime
      );
      apiData.prebid_meeting_location = this.newTender.preBidMeetingLocation || undefined;
    }

    if (apiData.emd_required) {
      const emdAmount = parseNumber(this.newTender.emdAmount);
      if (emdAmount !== undefined) {
        apiData.emd_amount = emdAmount;
      }
      const emdExemption = toBoolean(this.newTender.emdExemptionAllowed);
      if (emdExemption !== undefined) {
        apiData.emd_exemption_allowed = emdExemption;
      }
      apiData.emd_submission_mode = this.newTender.emdSubmissionMode || undefined;
    }

    const tenderFee = parseNumber(this.newTender.tenderFee);
    if (tenderFee !== undefined) {
      apiData.tender_fee = tenderFee;
      apiData.tender_fee_payment_mode = this.newTender.tenderFeePaymentMode || undefined;
    }
    // console.log('performanceSecurity', this.newTender.performanceSecurity);
    const performanceSecurity = parseNumber(this.newTender.performanceSecurity);
    if (performanceSecurity !== undefined) {
      apiData.performance_security_percent = performanceSecurity;
    }

    // Selection-method specific fields
    if (this.isL1Selected) {
      const preQualification = toBoolean(this.newTender.preQualificationL1);
      if (preQualification !== undefined) {
        apiData.pre_qualification = preQualification;
      }
      const minScore = parseNumber(this.newTender.minTechnicalScoreL1);
      if (minScore !== undefined) {
        apiData.minimum_technical_score = minScore;
        apiData.min_technical_score = minScore;
      }
    }

    if (this.isQCBSSelected) {
      const preQualification = toBoolean(this.newTender.preQualificationQCBS);
      if (preQualification !== undefined) {
        apiData.pre_qualification = preQualification;
      }
      const technicalWeightage = parseNumber(this.newTender.technicalWeightage);
      if (technicalWeightage !== undefined) {
        apiData.technical_weightage = technicalWeightage;
      }
      const financialWeightage = parseNumber(this.newTender.financialWeightage);
      if (financialWeightage !== undefined) {
        apiData.financial_weightage = financialWeightage;
      }
      const minScore = parseNumber(this.newTender.minTechnicalScoreQCBS);
      if (minScore !== undefined) {
        apiData.minimum_technical_score = minScore;
        apiData.min_technical_score = minScore;
      }
    }

    return apiData;
  }

  resetForm() {
    this.newTender = {
      tenderType: '',
      tenderTitle: '',
      tenderReferenceNo: '',
      description: '',
      tenderTypeCategory: '',
      selectionMethod: '',
      department: '',
      division: '',
      tenderCategory: '',
      tenderValidity: '',
      preQualificationL1: '',
      minTechnicalScoreL1: '',
      preQualificationQCBS: '',
      technicalWeightage: '',
      financialWeightage: '',
      minTechnicalScoreQCBS: '',
      tenderPublicationDate: '',
      preBidQueryDate: '',
      preBidQueryTime: '',
      bidSubmissionDate: '',
      bidSubmissionTime: '',
      preBidMeetingRequired: 'No',
      preBidMeetingDate: '',
      preBidMeetingTime: '',
      preBidMeetingLocation: '',
      bidOpeningDate: '',
      bidOpeningTime: '',
      emdRequired: 'No',
      emdAmount: '',
      emdExemptionAllowed: 'No',
      emdSubmissionMode: 'Online',
      tenderFee: '',
      tenderFeePaymentMode: 'Online',
      performanceSecurity: '',
      tenderDocument: null,
      technicalSpecification: null,
      boqFormat: null,
      termsConditions: null,
      draftContract: null,
      additionalDocuments: null
    };
    this.generateTenderReference();
    this.setTenderPublicationDate();
  }
}
