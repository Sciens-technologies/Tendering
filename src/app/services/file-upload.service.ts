import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface FileUploadResponse {
  success?: boolean;
  message?: string;
  data?: {
    originalName?: string;
    filename?: string;
    filePath?: string;
    fileUrl?: string;
    absolutePath?: string;
    fileSize?: number;
    mimeType?: string;
    uploadType?: string;
    uploadedAt?: string;
  };
  // Legacy fields for backward compatibility
  fileId?: string;
  fileName?: string;
  fileUrl?: string;
  [key: string]: any;
}

@Injectable({
  providedIn: 'root'
})
export class FileUploadService {
  private apiUrl = 'https://api.tendering.theconnect.tech/api/files/upload' // //'http://localhost:3000/api/files/upload';
  // private apiUrl ='http://localhost:3000/api/files/upload';
  constructor(private http: HttpClient) {}

  uploadFile(file: File, uploadType: string = 'tender-documents'): Observable<FileUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('uploadType', uploadType);

    return this.http.post<FileUploadResponse>(this.apiUrl, formData);
  }

  uploadMultipleFiles(files: File[], uploadType: string = 'tender-documents'): Observable<FileUploadResponse[]> {
    const uploadObservables = files.map(file => this.uploadFile(file, uploadType));
    return new Observable(observer => {
      const results: FileUploadResponse[] = [];
      let completed = 0;

      uploadObservables.forEach((obs, index) => {
        obs.subscribe({
          next: (response) => {
            if (response) {
              results[index] = response;
            }
          },
          error: (error) => {
            observer.error(error);
          },
          complete: () => {
            completed++;
            if (completed === uploadObservables.length) {
              observer.next(results);
              observer.complete();
            }
          }
        });
      });
    });
  }
}

