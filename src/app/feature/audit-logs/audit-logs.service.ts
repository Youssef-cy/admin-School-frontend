import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuditLog, PageResponse } from './audit-model';

@Injectable({
  providedIn: 'root',
})
export class AuditLogsService {
  private apiUrl = 'http://localhost:8081/api/v1/audit-logs';

  constructor(private http: HttpClient) {}

  getAuditLogs(page: number = 0, size: number = 20, action?: string): Observable<PageResponse<AuditLog>> {
    let params = new HttpParams().set('page', page.toString()).set('size', size.toString());

    if (action && action.trim() !== '') {
      params = params.set('action', action);
    }

    return this.http
      .get<PageResponse<AuditLog>>(this.apiUrl, { params })
      .pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'An unknown error occurred!';

    if (error.error instanceof ErrorEvent) {
      errorMessage = `Client-side Error: ${error.error.message}`;
    } else {
      errorMessage = `Server Error Code: ${error.status}\nMessage: ${error.message}`;
    }

    console.error('AuditLogsService Error:', errorMessage);
    return throwError(() => new Error('Failed to fetch audit logs. Please try again later.'));
  }
}
