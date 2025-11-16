import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CreateTenderForm, TenderFormData } from '../../components/create-tender-form/create-tender-form';
import { TenderDetailsModal } from '../../components/tender-details-modal/tender-details-modal';
import { TenderService, Tender } from '../../services/tender.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, CreateTenderForm, TenderDetailsModal],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  currentDate: Date = new Date();
  showCreateForm: boolean = false;
  showDetailsModal: boolean = false;
  selectedTenderId: string | null = null;
  editTenderId: string | null = null;
  isLoading: boolean = false;
  
  stats = [
    { label: 'Active Tenders', value: '24', icon: '📋', color: '#1e3a5f' },
    { label: 'Pending Approvals', value: '12', icon: '⏳', color: '#ffc107' },
    { label: 'Completed', value: '156', icon: '✅', color: '#28a745' },
    { label: 'Total Value', value: '$2.4M', icon: '💰', color: '#4a6fa5' }
  ];

  recentTenders: Tender[] = [];

  constructor(
    private router: Router,
    private tenderService: TenderService
  ) {}

  async ngOnInit() {
    await this.loadRecentTenders();
  }

  async loadRecentTenders() {
    this.isLoading = true;
    try {
      const response = await firstValueFrom(
        this.tenderService.getTenders({ limit: 4, offset: 0 })
      );
      
      // Handle different response formats
      const tenders = response.data || response.tenders || [];
      this.recentTenders = tenders.map(tender => this.mapTenderToDisplay(tender));
    } catch (error) {
      console.error('Error loading tenders:', error);
      // Fallback to empty array or show error message
      this.recentTenders = [];
    } finally {
      this.isLoading = false;
    }
  }

  private mapTenderToDisplay(tender: Tender): Tender {
    // Helper to convert to string
    const toString = (val: string | number | undefined | null): string => {
      if (val === undefined || val === null) return '';
      return String(val);
    };

    // Ensure we always have an id - use tender_id first, then id, then tender_reference_no
    const tenderId: string = toString(tender.tender_id) || toString(tender.id) || (tender.tender_reference_no || '');
    console.log('Mapping tender:', { 
      tender_id: tender.tender_id, 
      id: tender.id, 
      referenceNo: tender.tender_reference_no, 
      mappedId: tenderId 
    });

    return {
      id: tenderId,
      tender_id: tender.tender_id || tender.id || tenderId,
      tender_reference_no: (tender.tender_reference_no || toString(tender.tender_id) || toString(tender.id) || tenderId) as string,
      title: tender.tender_title || tender.title || 'Untitled Tender',
      status: tender.status || 'Pending',
      date: tender.date || tender.created_at?.split('T')[0] || new Date().toISOString().split('T')[0],
      value: tender.value || (tender.emd_amount ? `$${typeof tender.emd_amount === 'string' ? parseFloat(tender.emd_amount).toLocaleString() : tender.emd_amount.toLocaleString()}` : 'N/A'),
      category: tender.tender_type || tender.category,
      description: tender.description
    };
  }

  logout() {
    this.router.navigate(['/login']);
  }

  viewAllTenders() {
    console.log('Navigating to tenders list...');
    this.router.navigate(['/tenders']).then(
      (success) => console.log('Navigation successful:', success),
      (error) => console.error('Navigation error:', error)
    );
  }

  toggleCreateForm() {
    this.showCreateForm = !this.showCreateForm;
  }

  async onTenderCreated(tenderData: TenderFormData) {
    // Hide form
    this.showCreateForm = false;
    
    // Reload tenders to get the latest from API
    await this.loadRecentTenders();
    
    // Update stats
    this.stats[0].value = String(parseInt(this.stats[0].value) + 1);
    this.stats[1].value = String(parseInt(this.stats[1].value) + 1);
    
    alert('Tender created successfully!');
  }

  onFormCancelled() {
    this.showCreateForm = false;
    this.editTenderId = null;
  }

  viewTenderDetails(tender: Tender | string) {
    // Handle both tender object and string ID
    let tenderId: string;
    if (typeof tender === 'string') {
      tenderId = tender;
    } else {
      tenderId = this.getTenderId(tender);
    }
    
    console.log('viewTenderDetails called:', { tender, tenderId });
    
    if (!tenderId || tenderId.trim() === '') {
      console.error('viewTenderDetails: tenderId is empty!', { tender, tenderId });
      alert('Error: Tender ID is missing. Cannot view tender details.');
      return;
    }
    
    // Set tenderId first, then modal to ensure proper change detection
    this.selectedTenderId = tenderId.trim();
    // Use setTimeout to ensure change detection picks up both changes
    setTimeout(() => {
      this.showDetailsModal = true;
      console.log('Modal state:', { selectedTenderId: this.selectedTenderId, showDetailsModal: this.showDetailsModal });
    }, 0);
  }

  getTenderId(tender: Tender): string {
    // Handle both number and string tender_id
    const tenderId = tender.tender_id !== undefined && tender.tender_id !== null 
      ? String(tender.tender_id) 
      : (tender.id !== undefined && tender.id !== null ? String(tender.id) : '');
    return tenderId || tender.tender_reference_no || '';
  }

  closeDetailsModal() {
    this.showDetailsModal = false;
    this.selectedTenderId = null;
  }

  onEditTender(tenderId: string) {
    this.showDetailsModal = false;
    this.selectedTenderId = null;
    this.editTenderId = tenderId;
    this.showCreateForm = true;
  }

  async onTenderUpdated(tenderData: TenderFormData) {
    // Hide form
    this.showCreateForm = false;
    this.editTenderId = null;
    
    // Reload tenders to get the latest from API
    await this.loadRecentTenders();
    
    alert('Tender updated successfully!');
  }

  getStatusClass(status: string | undefined): string {
    if (!status) return '';
    const statusMap: { [key: string]: string } = {
      'Active': 'status-active',
      'Pending': 'status-pending',
      'Review': 'status-review',
      'Completed': 'status-completed'
    };
    return statusMap[status] || '';
  }
}
