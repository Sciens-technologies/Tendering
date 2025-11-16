import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CreateTenderForm, TenderFormData } from '../../components/create-tender-form/create-tender-form';
import { TenderDetailsModal } from '../../components/tender-details-modal/tender-details-modal';
import { TenderService, Tender } from '../../services/tender.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-tenders-list',
  standalone: true,
  imports: [CommonModule, FormsModule, CreateTenderForm, TenderDetailsModal],
  templateUrl: './tenders-list.html',
  styleUrl: './tenders-list.scss',
})
export class TendersList implements OnInit {
  showCreateForm: boolean = false;
  showDetailsModal: boolean = false;
  selectedTenderId: string | null = null;
  editTenderId: string | null = null;
  isLoading: boolean = false;

  allTenders: Tender[] = [];
  filteredTenders: Tender[] = [];
  searchTerm: string = '';
  statusFilter: string = 'all';
  categoryFilter: string = 'all';
  tenderTypeFilter: string = 'all';
  selectionMethodFilter: string = 'all';
  currentPage: number = 1;
  itemsPerPage: number = 10;
  totalPages: number = 1;
  totalCount: number = 0;

  statusOptions = ['all', 'Active', 'Pending', 'Review', 'Completed'];
  categoryOptions = ['all', 'Open', 'Limited', 'Single'];
  tenderTypeOptions = ['all', 'Goods', 'Services', 'Works'];
  selectionMethodOptions = ['all', 'L1', 'QCBS', 'Item wise L1'];

  constructor(
    private router: Router,
    private tenderService: TenderService
  ) {}

  async ngOnInit() {
    await this.loadTenders();
  }

  async loadTenders() {
    this.isLoading = true;
    try {
      const params: any = {
        limit: this.itemsPerPage,
        offset: (this.currentPage - 1) * this.itemsPerPage
      };

      // Add filters if not 'all' or empty
      if (this.statusFilter !== 'all') {
        params.status = this.statusFilter;
      }
      if (this.categoryFilter !== 'all') {
        params.tender_category = this.categoryFilter;
      }
      if (this.tenderTypeFilter !== 'all') {
        params.tender_type = this.tenderTypeFilter;
      }
      if (this.selectionMethodFilter !== 'all') {
        params.selection_method = this.selectionMethodFilter;
      }
      if (this.searchTerm.trim()) {
        params.search = this.searchTerm.trim();
      }

      // Log the API call for debugging
      console.log('API Call Params:', params);

      const response = await firstValueFrom(this.tenderService.getTenders(params));
      
      // Handle different response formats
      const tenders = response.data || response.tenders || [];
      this.allTenders = tenders.map(tender => this.mapTenderToDisplay(tender));
      this.filteredTenders = [...this.allTenders];
      this.totalCount = response.total || response.count || tenders.length;
      this.updatePagination();
    } catch (error) {
      console.error('Error loading tenders:', error);
      this.allTenders = [];
      this.filteredTenders = [];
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

    const tenderId: string = toString(tender.tender_id) || toString(tender.id) || (tender.tender_reference_no || '');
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

  toggleCreateForm() {
    this.showCreateForm = !this.showCreateForm;
  }

  async onTenderCreated(tenderData: TenderFormData) {
    // Hide form
    this.showCreateForm = false;
    
    // Reload tenders to get the latest from API
    await this.loadTenders();
    
    alert('Tender created successfully!');
  }

  onFormCancelled() {
    this.showCreateForm = false;
    this.editTenderId = null;
  }

  getTenderIdString(tender: Tender): string {
    if (tender.tender_id !== undefined && tender.tender_id !== null) {
      return String(tender.tender_id);
    }
    if (tender.id !== undefined && tender.id !== null) {
      return String(tender.id);
    }
    return tender.tender_reference_no || '';
  }

  viewTenderDetails(tenderId: string) {
    this.selectedTenderId = tenderId;
    this.showDetailsModal = true;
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
    await this.loadTenders();
    
    alert('Tender updated successfully!');
  }

  async onSearch() {
    this.currentPage = 1;
    await this.loadTenders();
  }

  async onFilterChange() {
    this.currentPage = 1;
    await this.loadTenders();
  }


  updatePagination() {
    this.totalPages = Math.ceil(this.totalCount / this.itemsPerPage);
    if (this.currentPage > this.totalPages && this.totalPages > 0) {
      this.currentPage = this.totalPages;
    }
  }

  get paginatedTenders(): Tender[] {
    return this.filteredTenders;
  }

  async goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      await this.loadTenders();
    }
  }

  onPageClick(page: number | string) {
    if (typeof page === 'number') {
      this.goToPage(page);
    }
  }

  async nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      await this.loadTenders();
    }
  }

  async previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      await this.loadTenders();
    }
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

  goBack() {
    this.router.navigate(['/dashboard']);
  }

  async clearFilters() {
    this.searchTerm = '';
    this.statusFilter = 'all';
    this.categoryFilter = 'all';
    this.tenderTypeFilter = 'all';
    this.selectionMethodFilter = 'all';
    this.currentPage = 1;
    await this.loadTenders();
  }

  getPageNumbers(): (number | string)[] {
    const pages: (number | string)[] = [];
    const maxVisible = 5;
    
    if (this.totalPages <= maxVisible) {
      for (let i = 1; i <= this.totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (this.currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(this.totalPages);
      } else if (this.currentPage >= this.totalPages - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = this.totalPages - 3; i <= this.totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push('...');
        for (let i = this.currentPage - 1; i <= this.currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(this.totalPages);
      }
    }
    
    return pages;
  }

  get Math() {
    return Math;
  }
}
