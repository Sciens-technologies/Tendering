import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TenderService, Tender, TenderDocument } from '../../services/tender.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-tender-details-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './tender-details-modal.html',
  styleUrl: './tender-details-modal.scss',
})
export class TenderDetailsModal implements OnInit, OnChanges {
  @Input() tenderId: string | null = null;
  @Input() showModal: boolean = false;
  @Output() closeModal = new EventEmitter<void>();
  @Output() editTender = new EventEmitter<string>();

  tender: Tender | null = null;
  isLoading: boolean = false;
  error: string | null = null;

  constructor(private tenderService: TenderService) {}

  async ngOnInit() {
    console.log('TenderDetailsModal ngOnInit:', { tenderId: this.tenderId, showModal: this.showModal });
    if (this.tenderId && this.showModal) {
      await this.loadTenderDetails();
    } else {
      console.warn('TenderDetailsModal ngOnInit: Missing tenderId or showModal is false', { 
        tenderId: this.tenderId, 
        showModal: this.showModal 
      });
    }
  }

  async ngOnChanges(changes: SimpleChanges) {
    console.log('ngOnChanges triggered:', changes);
    console.log('Current values:', { tenderId: this.tenderId, showModal: this.showModal });
    
    // Clear data when modal closes
    if (changes['showModal'] && changes['showModal'].currentValue === false) {
      this.tender = null;
      this.error = null;
      return;
    }
    
    // Check if modal just opened
    const modalJustOpened = changes['showModal'] && 
      changes['showModal'].currentValue === true && 
      (changes['showModal'].previousValue === false || changes['showModal'].firstChange);
    
    // Check if tenderId changed
    const tenderIdChanged = changes['tenderId'] && 
      changes['tenderId'].currentValue !== changes['tenderId'].previousValue;
    
    // If modal is open and we have a tenderId, load the data
    if (this.showModal && this.tenderId) {
      if (modalJustOpened || tenderIdChanged) {
        console.log('Loading tender details - modal opened or ID changed');
        // Small delay to ensure both inputs are fully set
        setTimeout(async () => {
          if (this.showModal && this.tenderId) {
            console.log('Actually loading now:', { tenderId: this.tenderId, showModal: this.showModal });
            await this.loadTenderDetails();
          } else {
            console.warn('Cannot load - missing data:', { tenderId: this.tenderId, showModal: this.showModal });
          }
        }, 10);
      }
    } else {
      console.warn('Cannot load tender - missing requirements:', { 
        showModal: this.showModal, 
        tenderId: this.tenderId 
      });
    }
  }

  async loadTenderDetails() {
    if (!this.tenderId) {
      this.error = 'No tender ID provided';
      return;
    }

    this.isLoading = true;
    this.error = null;
    this.tender = null;
    
    try {
      const response = await firstValueFrom(this.tenderService.getTenderById(this.tenderId));
      
      // Handle different response formats - check if response has data property
      if (response && typeof response === 'object') {
        // If response has a data property (wrapped response), use it
        if ('data' in response && (response as any)['data']) {
          this.tender = (response as any)['data'] as Tender;
        } else if ('success' in response && (response as any)['data']) {
          // Handle { success: true, data: {...} } format
          this.tender = (response as any)['data'] as Tender;
        } else {
          // Otherwise use response directly
          this.tender = response as Tender;
        }
      }
      
      if (!this.tender) {
        this.error = 'No tender data received';
      }
    } catch (error: any) {
      console.error('Error loading tender details:', error);
      this.error = error?.error?.message || error?.message || 'Failed to load tender details. Please check if the API server is running.';
      this.tender = null;
    } finally {
      this.isLoading = false;
    }
  }

  onClose() {
    this.tender = null;
    this.error = null;
    this.closeModal.emit();
  }

  onEdit() {
    if (this.tenderId) {
      this.editTender.emit(this.tenderId);
    }
  }

  formatDate(dateString: string | undefined): string {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateString;
    }
  }

  formatCurrency(amount: number | string | undefined): string {
    if (amount === undefined || amount === null) return 'N/A';
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (isNaN(numAmount)) return 'N/A';
    return `$${numAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  formatFileSize(sizeInKB: number | string): string {
    const size = typeof sizeInKB === 'string' ? parseFloat(sizeInKB) : sizeInKB;
    if (isNaN(size)) return 'N/A';
    if (size < 1024) {
      return `${size.toFixed(2)} KB`;
    } else {
      return `${(size / 1024).toFixed(2)} MB`;
    }
  }

  getTenderTypeDisplay(tenderType: string | undefined): string {
    if (!tenderType) return '';
    const normalized = tenderType.toLowerCase();
    if (normalized === 'single-cover') {
      return 'Single Cover (Financial only) Request for Proposal';
    } else if (normalized === 'two-cover') {
      return 'Two Cover (Technical + Financial) Request for Proposal';
    }
    return tenderType;
  }

  isTrue(value: boolean | string | undefined): boolean {
    if (value === true) return true;
    if (value === 'Yes' || value === 'yes') return true;
    return false;
  }

  getYesNo(value: boolean | string | undefined): string {
    return this.isTrue(value) ? 'Yes' : 'No';
  }

  isGreaterThanZero(value: number | string | undefined | null): boolean {
    if (value === undefined || value === null) return false;
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    return !isNaN(numValue) && numValue > 0;
  }

  getDocumentUrl(doc: TenderDocument): string | null {
    // Use download_url if available
    if (doc.download_url) {
      return doc.download_url;
    }
    
    // Use fileUrl if available
    if (doc.fileUrl) {
      return doc.fileUrl;
    }
    
    // Construct URL from file_path
    if (doc.file_path) {
      // If file_path is already a full URL, return it
      if (doc.file_path.startsWith('http://') || doc.file_path.startsWith('https://')) {
        return doc.file_path;
      }
      
      // Otherwise, construct the URL from the file path
      // Remove leading slash if present and construct full URL
      const path = doc.file_path.startsWith('/') ? doc.file_path.substring(1) : doc.file_path;
      return `https://api.tendering.theconnect.tech/${path}`;
    }
    
    return null;
  }
}
