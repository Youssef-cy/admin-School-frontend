import {
  Component,
  computed,
  Input,
  OnChanges,
  OnInit,
  signal,
  SimpleChanges,
  HostListener,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkerService } from '../../../../core/service/worker-service';
import { NotificationService } from '../../../../core/service/notification.service';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { AddEmp } from '../../add-emp/add-emp';
import { GradeService } from '../../../../core/service/grade-service';
import { RoleService } from '../../../../core/service/role-service';
import { forkJoin } from 'rxjs';
import { UserAvatar } from '../../../../shared/user-avatar/user-avatar';

@Component({
  selector: 'app-teachet-table',
  imports: [CommonModule, UserAvatar],
  templateUrl: './table.html',
  styleUrl: './table.css',
})
export class Table implements OnInit, OnChanges {
  @Input() mode: 'teachers' | 'workers' = 'teachers';
  
  activeDropdownId = signal<number | null>(null);

  toggleDropdown(id: number, event: Event) {
    event.stopPropagation();
    if (this.activeDropdownId() === id) {
      this.activeDropdownId.set(null);
    } else {
      this.activeDropdownId.set(id);
    }
  }

  @HostListener('document:click')
  closeDropdown() {
    this.activeDropdownId.set(null);
  }

  constructor(
    private workerservice: WorkerService,
    private routing: Router,
    private dialog: MatDialog,
    private grades: GradeService,
    private roles: RoleService,
    private notificationService: NotificationService,
  ) {}

  data = signal<any[]>([]);
  loading = signal(false);

  currentPage = signal(1);
  pageSize = 10;

  filteredData = computed(() => this.data());

  paginatedData = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.filteredData().slice(start, start + this.pageSize);
  });

  totalPages = computed(() => Math.ceil(this.filteredData().length / this.pageSize) || 1);

  pageRangeText = computed(() => {
    const total = this.filteredData().length;
    if (total === 0) return 'Showing 0 of 0';
    const start = (this.currentPage() - 1) * this.pageSize + 1;
    const end = Math.min(this.currentPage() * this.pageSize, total);
    return `Showing ${start}–${end} of ${total}`;
  });

  pageNumbers = computed(() => {
    const total = this.totalPages();
    const pages = [];
    for (let i = 1; i <= total; i++) pages.push(i);
    return pages;
  });

  ngOnInit() {
    this.loadData();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['mode'] && !changes['mode'].firstChange) {
      this.currentPage.set(1);
      this.loadData();
    }
  }

  loadData() {
    this.loading.set(true);
    const request$ =
      this.mode === 'teachers'
        ? this.workerservice.getTeachers()
        : this.workerservice.getWorkersList();

    request$.subscribe({
      next: (res: any) => {
        const list = Array.isArray(res) ? res : (res.employeesList ?? []);
        
        if (this.mode === 'teachers') {
          // Group teachers by email/id
          const groupedMap = new Map<string, any>();
          for (const emp of list) {
            const key = emp.email || `${emp.firstName}_${emp.lastName}`;
            if (!groupedMap.has(key)) {
              groupedMap.set(key, {
                ...emp,
                assignments: [],
                activeCount: 0,
                totalCount: 0
              });
            }
            const existing = groupedMap.get(key);
            
            existing.totalCount++;
            if (!emp.isDeleted) {
              existing.activeCount++;
            }
            
            // Add assignment details
            const term = emp.term?.term || emp.termName || (emp.termId ? `Term ${emp.termId}` : null);
            const subject = emp.subject || emp.courseName;
            const grade = emp.grade?.name || emp.grade?.grade || emp.term?.grade?.name || emp.term?.grade?.grade || emp.gradeName || (emp.gradeId ? `Grade ${emp.gradeId}` : null);
            
            if (term || subject) {
              const termStr = term || 'Any Term';
              const subjectStr = subject || '—';
              const gradeStr = grade || '—';

              const isDuplicate = existing.assignments.some(
                (a: any) => a.term === termStr && a.subject === subjectStr && a.grade === gradeStr
              );

              if (!isDuplicate) {
                existing.assignments.push({
                  term: termStr,
                  subject: subjectStr,
                  grade: gradeStr
                });
              }
            }
          }
          const groupedList = Array.from(groupedMap.values());
          this.data.set(groupedList);
          this.loading.set(false);
          const max = Math.ceil(groupedList.length / this.pageSize) || 1;
          if (this.currentPage() > max) this.currentPage.set(max);
        } else {
          this.data.set(list);
          this.loading.set(false);
          const max = Math.ceil(list.length / this.pageSize) || 1;
          if (this.currentPage() > max) this.currentPage.set(max);
        }
      },
      error: (err) => {
        console.error('Error loading employees:', err);
        this.loading.set(false);
      },
    });
  }

  navigateToView(id: number) {
    this.routing.navigate(['/teacherProfile', id]);
  }

  openEditDialog(id: number) {
    this.loading.set(true);

    forkJoin({
      profile:
        this.mode === 'teachers'
          ? this.workerservice.getTeacherProfile(id)
          : this.workerservice.getProfile(id),
      gradesList: this.grades.getAllGrades(),
      rolesList: this.roles.getAllRoles(),
    }).subscribe({
      next: ({ profile, gradesList, rolesList }) => {
        this.loading.set(false);
        const dialogRef = this.dialog.open(AddEmp, {
          width: '600px',
          data: { id, profile, gradesList, rolesList, mode: this.mode },
        });
        dialogRef.afterClosed().subscribe((result) => {
          if (result) this.loadData();
        });
      },
      error: (err) => {
        console.error('Failed to load edit data:', err);
        this.loading.set(false);
        const dialogRef = this.dialog.open(AddEmp, {
          width: '600px',
          data: { id, mode: this.mode },
        });
        dialogRef.afterClosed().subscribe((result) => {
          if (result) this.loadData();
        });
      },
    });
  }

  changeStatus(id: number) {
    const request$ =
      this.mode === 'teachers'
        ? this.workerservice.changeTeacherStatus(id)
        : this.workerservice.changeWorkerStatus(id);

    request$.subscribe({
      next: () => {
        this.loadData();
        this.workerservice.reloadEmployees$.next();
        this.notificationService.success('Status changed successfully');
      },
      error: (err) => console.error(err),
    });
  }
}
