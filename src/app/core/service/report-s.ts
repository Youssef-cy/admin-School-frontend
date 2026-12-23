import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ReportRES } from '../model/report-res';

@Injectable({
  providedIn: 'root',
})
export class ReportS {
  constructor(private http: HttpClient) {}
  private baseUrl: string = 'http://localhost:8081/API/Report';
  getAllReports(): Observable<ReportRES[]> {
    return this.http.get<ReportRES[]>(this.baseUrl);
  }

  createReport(req: any): Observable<ReportRES> {
    return this.http.post<ReportRES>(this.baseUrl, req);
  }

  generateCustomReport(req: any): Observable<any[]> {
    return this.http.post<any[]>(`${this.baseUrl}/Custom`, req);
  }

  exportCustomReport(req: any): Observable<Blob> {
    return this.http.post(`${this.baseUrl}/Custom`, req, { responseType: 'blob' });
  }
}
