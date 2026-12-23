import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { WorkerREQ } from '../model/worker-req';
import { WorkerRES } from '../model/worker-res';
import { TeacherI } from '../model/teacher-i';
import { TeacherReq } from '../model/teacher-req';

@Injectable({
  providedIn: 'root',
})
export class WorkerService {
  public reloadEmployees$ = new BehaviorSubject<void>(undefined);

  constructor(private http: HttpClient) {}
  private EmployeeUrl: string = 'http://localhost:8081/API/Employees';
  private WorkerUrl: string = 'http://localhost:8081/API/Workers';
  private TeacherUrl: string = 'http://localhost:8081/API/Teacher';

  // ─── All Employees (for overview stats) ───────────────────────────
  allWorkers(): Observable<WorkerRES> {
    return this.http.get<WorkerRES>(this.EmployeeUrl);
  }

  // ─── Teachers ─────────────────────────────────────────────────────
  getTeachers(): Observable<TeacherI[]> {
    return this.http.get<TeacherI[]>(this.TeacherUrl);
  }

  createTeacher(teacher: TeacherReq): Observable<TeacherI> {
    return this.http.post<TeacherI>(this.TeacherUrl, teacher);
  }

  updateTeacher(id: number, teacher: TeacherReq): Observable<TeacherI> {
    return this.http.put<TeacherI>(`${this.TeacherUrl}/${id}`, teacher);
  }

  changeTeacherStatus(id: number): Observable<void> {
    return this.http.put<void>(`${this.WorkerUrl}/${id}/deactivate`, {});
  }

  // ─── Workers ──────────────────────────────────────────────────────
  getWorkersList(): Observable<TeacherI[]> {
    return this.http.get<TeacherI[]>(this.WorkerUrl);
  }

  createWorker(worker: WorkerREQ): Observable<WorkerREQ> {
    return this.http.post<WorkerREQ>(this.WorkerUrl, worker);
  }

  updateWorker(id: number, worker: WorkerREQ): Observable<WorkerREQ> {
    return this.http.put<WorkerREQ>(`${this.WorkerUrl}/${id}`, worker);
  }

  changeWorkerStatus(id: number): Observable<void> {
    return this.http.put<void>(`${this.WorkerUrl}/${id}/deactivate`, {});
  }

  // ─── Generic status change (backward compat) ──────────────────────
  changeStatus(id: number): Observable<void> {
    return this.http.put<void>(`${this.WorkerUrl}/${id}/deactivate`, {});
  }

  // ─── Profile (full data for edit/view) ────────────────────────────
  /** Fetches complete employee profile. Uses responseType:'text' to avoid
   *  Angular's JSON parser causing ok:false on valid 200 responses. */
  getTeacherProfile(id: number): Observable<any> {
    return this.http.get<any>(`${this.TeacherUrl}/Profile/${id}`);
  }

  getProfile(id: number): Observable<any> {
    return this.http.get<any>(`${this.EmployeeUrl}/Profile/${id}`);
  }
}
