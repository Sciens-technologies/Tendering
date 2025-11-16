import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface TenderDocument {
  document_id?: number;
  tender_id?: number;
  document_type: string;
  file_name: string;
  file_path: string;
  file_size: number | string;
  mime_type: string;
  uploaded_by: string;
  uploaded_at?: string;
  fileUrl?: string;
  download_url?: string;
}

export interface CreateTenderRequest {
  tender_title: string;
  selection_method: string;
  tender_type: string;
  tender_type_cover?: string; // single-cover or two-cover
  description: string;
  department: string;
  division?: string;
  tender_category: string;
  tender_validity_days: number;
  publication_date?: string;
  prebid_query_submission: string;
  bid_submission_end: string;
  prebid_meeting_required: boolean;
  prebid_meeting_datetime?: string;
  prebid_meeting_location?: string;
  bid_opening_datetime: string;
  emd_required: boolean;
  emd_amount?: number;
  emd_exemption_allowed?: boolean;
  emd_submission_mode?: string;
  tender_fee?: number;
  tender_fee_payment_mode?: string;
  performance_security_percent?: number;
  documents: TenderDocument[];
  // L1 fields
  pre_qualification?: boolean | string;
  min_technical_score?: number;
  minimum_technical_score?: number;
  // QCBS fields
  technical_weightage?: number;
  financial_weightage?: number;
  qcb_score_formula?: string;
}

export interface TenderResponse {
  success?: boolean;
  message?: string;
  data?: Tender;
  id?: string;
  [key: string]: any;
}

export interface Tender {
  id?: string | number; // Legacy field
  tender_id?: string | number; // Primary ID field from API (can be number or string)
  tender_reference_no?: string;
  tender_title?: string;
  title?: string;
  selection_method?: string;
  tender_type?: string;
  tender_type_cover?: string; // Can be "single-cover", "two-cover", "Premium Cover Type", etc.
  tenderType?: string; // Alternative field name
  description?: string;
  department?: string;
  division?: string;
  tender_category?: string;
  tender_validity_days?: number;
  status?: string;
  date?: string;
  created_at?: string;
  updated_at?: string;
  publication_date?: string;
  value?: string;
  emd_amount?: number | string; // Can be number or string from API
  emd_required?: boolean;
  emd_exemption_allowed?: boolean;
  emd_submission_mode?: string;
  tender_fee?: number | string; // Can be number or string from API
  tender_fee_payment_mode?: string;
  performance_security_percent?: number | string; // Can be number or string from API
  prebid_query_submission?: string;
  bid_submission_end?: string;
  prebid_meeting_required?: boolean;
  prebid_meeting_datetime?: string;
  prebid_meeting_location?: string;
  bid_opening_datetime?: string;
  pre_qualification?: boolean | string; // Can be boolean or string
  min_technical_score?: number | null;
  minimum_technical_score?: number | null; // Alternative field name from API
  technical_weightage?: number | null;
  financial_weightage?: number | null;
  qcb_score_formula?: string | null;
  documents?: TenderDocument[];
  category?: string;
  [key: string]: any; // Allow additional fields from API
}

export interface TendersListResponse {
  data?: Tender[];
  tenders?: Tender[];
  total?: number;
  count?: number;
  [key: string]: any;
}

export interface TenderQueryParams {
  limit?: number;
  offset?: number;
  tender_type?: string;
  selection_method?: string;
  tender_category?: string;
  department?: string;
  status?: string;
  search?: string;
}

@Injectable({
  providedIn: 'root'
})
export class TenderService {
  private apiUrl = 'https://api.tendering.theconnect.tech/api/tenders' //'http://localhost:3000/api/tenders';
  // private apiUrl = 'http://localhost:3000/api/tenders';

  constructor(private http: HttpClient) {}

  createTender(tenderData: CreateTenderRequest): Observable<TenderResponse> {
    return this.http.post<TenderResponse>(this.apiUrl, tenderData, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  getTenders(params?: TenderQueryParams): Observable<TendersListResponse> {
    let httpParams = new HttpParams();
    
    if (params) {
      if (params.limit !== undefined) {
        httpParams = httpParams.set('limit', params.limit.toString());
      }
      if (params.offset !== undefined) {
        httpParams = httpParams.set('offset', params.offset.toString());
      }
      if (params.tender_type) {
        httpParams = httpParams.set('tender_type', params.tender_type);
      }
      if (params.selection_method) {
        httpParams = httpParams.set('selection_method', params.selection_method);
      }
      if (params.tender_category) {
        httpParams = httpParams.set('tender_category', params.tender_category);
      }
      if (params.department) {
        httpParams = httpParams.set('department', params.department);
      }
      if (params.status) {
        httpParams = httpParams.set('status', params.status);
      }
      if (params.search) {
        httpParams = httpParams.set('search', params.search);
      }
    }

    return this.http.get<TendersListResponse>(this.apiUrl, { params: httpParams });
  }

  getTenderById(id: string): Observable<Tender | TenderResponse> {
    // API might return wrapped response { success, message, data } or direct Tender
    return this.http.get<Tender | TenderResponse>(`${this.apiUrl}/${id}`);
  }

  updateTender(id: string, tenderData: CreateTenderRequest): Observable<TenderResponse> {
    return this.http.put<TenderResponse>(`${this.apiUrl}/${id}`, tenderData, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }
}

