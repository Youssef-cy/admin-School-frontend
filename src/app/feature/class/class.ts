import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ClassFormComponent } from './create-class/form-group';
import { ClassService } from '../../core/service/class.service';
import { GradeService } from '../../core/service/grade-service';
import { ClassRES } from '../../core/model/class-res';
import { GradeRES } from '../../core/model/grade-res';
import { NotificationService } from '../../core/service/notification.service';
import swal from 'sweetalert2';
import { forkJoin, firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-class',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './class.html',
  styleUrl: './class.css',
})
export class Class implements OnInit {
  allClasses = signal<ClassRES[]>([]);
  grades = signal<GradeRES[]>([]);
  selectedGradeId = signal<number | null>(null);
  loading = signal<boolean>(false);
  selectedClassIds = signal<Set<number>>(new Set());
  term = signal<null>(null)

  filteredUniqueGrades = computed(() => {
    const allGrades = this.grades();
    // Filter to only include grade 10, 11, and 12
    const targetGrades = allGrades.filter(g => {
      const gName = g.grade ? g.grade.toLowerCase() : '';
      return gName.includes('10') || gName.includes('11') || gName.includes('12');
    });

    // Get unique grade names (keep first occurrence to get an ID)
    const unique: GradeRES[] = [];
    const seen = new Set<string>();
    for (const g of targetGrades) {
      if (!seen.has(g.grade)) {
        seen.add(g.grade);
        unique.push(g);
      }
    }
    return unique;
  });

  classes = computed(() => {
    const gradeId = this.selectedGradeId();
    const allGrades = this.grades();
    const allCls = this.allClasses();
    if (gradeId !== null && allGrades.length > 0) {
      const selectedGradeObj = allGrades.find((g) => g.id == gradeId);
      if (selectedGradeObj) {
        return allCls.filter((c) => c.grade === selectedGradeObj.grade);
      }
    }
    return [];
  });

  constructor(
    private dialog: MatDialog,
    private classService: ClassService,
    private gradeService: GradeService,
    private notificationService: NotificationService,
  ) {}

  ngOnInit(): void {
    this.loading.set(true);
    console.log('SMS_DEBUG: Fetching grades from GradeService...');

    this.gradeService.getAllGrades().subscribe({
      next: (res) => {

        console.log('SMS_DEBUG: Grades received successfully from backend:', res);

        this.grades.set(res || []);

        const filtered = this.filteredUniqueGrades();
        if (filtered.length > 0) {
          this.selectedGradeId.set(filtered[0].id);
          console.log('SMS_DEBUG: Selected default Grade ID:', this.selectedGradeId());
        } else {
          console.warn('SMS_DEBUG: Received empty filtered grades list from backend.');
        }
        this.loadClasses();
      },
      error: (err) => {
        console.error('SMS_DEBUG: Error fetching grades from backend:', err);
        this.loading.set(false);
      },
    });
  }

  loadClasses(): void {
    this.loading.set(true);
    console.log('SMS_DEBUG: Fetching classes from ClassService...');
    this.classService.getAllClasses().subscribe({
      next: (res) => {
        console.log('SMS_DEBUG: Classes received successfully from backend:', res);
        this.allClasses.set(res || []);
        this.selectedClassIds.set(new Set()); // clear selections when data changes
        this.loading.set(false);
      },
      error: (err) => {
        console.error('SMS_DEBUG: Error fetching classes from backend:', err);
        this.loading.set(false);
        this.notificationService.error('Failed to load classes');
      },
    });
  }

  onGradeChange(gradeId: any): void {
    const id = gradeId ? Number(gradeId) : null;
    this.selectedGradeId.set(id);
    this.selectedClassIds.set(new Set());
  }

  openDilog(classObj?: ClassRES) {
    const dialogRef = this.dialog.open(ClassFormComponent, {
      width: '540px',
      maxWidth: '92vw',
      panelClass: 'custom-class-dialog',
      data: classObj || null,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadClasses();
      }
    });
  }

  toggleSelection(classId: number): void {
    this.selectedClassIds.update((set) => {
      const next = new Set(set);
      if (next.has(classId)) {
        next.delete(classId);
      } else {
        next.add(classId);
      }
      return next;
    });
  }

  deleteClass(id: number): void {
    swal
      .fire({
        title: 'Delete Class?',
        text: 'Are you sure you want to delete this class?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, delete it!',
      })
      .then((result) => {
        if (result.isConfirmed) {
          this.loading.set(true);
          this.classService.deleteClass(id).subscribe({
            next: () => {
              this.notificationService.success('Class has been deleted.');
              this.selectedClassIds.update((set) => {
                const next = new Set(set);
                next.delete(id);
                return next;
              });
              this.loadClasses();
            },
            error: (err) => {
              console.error(err);
              this.loading.set(false);
              if (err.status === 409) {
                this.notificationService.error(
                  'Cannot delete class because it contains students or is linked to other records.',
                  'Conflict!',
                );
              } else {
                this.notificationService.error('Failed to delete class.');
              }
            },
          });
        }
      });
  }

  async clearAllClasses(): Promise<void> {
    const currentClasses = this.classes();
    if (!currentClasses || currentClasses.length === 0) return;

    const result = await swal.fire({
      title: 'Clear All Classes?',
      text: `Are you sure you want to delete all ${currentClasses.length} classes for this grade?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, clear all!',
    });

    if (result.isConfirmed) {
      this.loading.set(true);
      let successCount = 0;
      let failCount = 0;

      for (const c of currentClasses) {
        try {
          await firstValueFrom(this.classService.deleteClass(c.id));
          successCount++;
        } catch (err) {
          console.error('Failed to delete class:', c.id, err);
          failCount++;
        }
      }

      this.loading.set(false);
      if (failCount === 0) {
        this.notificationService.success('All classes for this grade have been deleted.');
      } else if (successCount > 0) {
        this.notificationService.warning(
          `Deleted ${successCount} classes. ${failCount} classes could not be deleted because they contain linked records.`,
          'Partial Success',
        );
      } else {
        this.notificationService.error(
          'Failed to delete classes because they contain linked student/session records.',
        );
      }
      this.loadClasses();
    }
  }
}
