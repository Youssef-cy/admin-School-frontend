import { Component, OnInit, signal, Inject, Optional, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { WorkerService } from '../../../core/service/worker-service';
import { NotificationService } from '../../../core/service/notification.service';
import { AddBtn } from '../../../shared/add-btn/add-btn';
import { CancelBtn } from '../../../shared/cancel-btn/cancel-btn';
import { GradeService } from '../../../core/service/grade-service';
import { GradeRES } from '../../../core/model/grade-res';
import { RoleService } from '../../../core/service/role-service';
import { Role } from '../../../core/model/role';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-add-emp',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, AddBtn, CancelBtn],
  templateUrl: './add-emp.html',
  styleUrl: './add-emp.css',
})
export class AddEmp implements OnInit {
  form: FormGroup;
  isEditMode = false;
  /** 'teachers' | 'workers' — controls which fields to show and which API to call */
  mode: 'teachers' | 'workers' = 'teachers';

  constructor(
    private fb: FormBuilder,
    private workerservice: WorkerService,
    private grades: GradeService,
    private roles: RoleService,
    private notificationService: NotificationService,
    @Optional() @Inject(MAT_DIALOG_DATA) public editData: any,
    @Optional() private dialogRef: MatDialogRef<AddEmp>,
  ) {
    this.form = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      firstNameAnArabic: [
        '',
        [Validators.required, Validators.minLength(2), Validators.maxLength(50)],
      ],
      lastName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      lastNameAnArabic: [
        '',
        [Validators.required, Validators.minLength(2), Validators.maxLength(50)],
      ],
      nationalId: [null, [Validators.required, Validators.pattern(/^[0-9]{14}$/)]],
      email: ['', [Validators.required, Validators.email]],
      address: ['', [Validators.required, Validators.minLength(3)]],
      gender: ['M', Validators.required],
      nationality: ['', Validators.required],
      birthDate: ['', Validators.required],
      role: [2, [Validators.required, Validators.min(1)]],
      isDeleted: [false],
      religion: ['', Validators.required],
      // Teacher-only fields
      education: [''],
      employeeHistory: [''],
      numberYearsOfExperience: [0, [Validators.min(0), Validators.max(60)]],
      subject: [''],
      subjectType: [''],
      subjectDescription: [''],
      gradeId: [[]],
      termId: [1],
      materialLink: [''],
    });
  }

  grade = signal<GradeRES[]>([]);
  Roles = signal<Role[]>([]);

  uniqueGrades = computed(() => {
    const all = this.grade();
    const unique: GradeRES[] = [];
    const seen = new Set<string>();
    for (const g of all) {
      if (g.grade && !seen.has(g.grade)) {
        seen.add(g.grade);
        unique.push(g);
      }
    }
    return unique;
  });

  get isTeacherMode(): boolean {
    return this.mode === 'teachers';
  }

  getAllRoles() {
    this.roles.getAllRoles().subscribe({
      next: (data) => this.Roles.set(data),
    });
  }

  getAllGrades() {
    this.grades.getAllGrades().subscribe({
      next: (data) => this.grade.set(data),
    });
  }

  /** Convert backend date (array or string) to yyyy-MM-dd for HTML date input */
  formatDate(dateInput: any): string {
    if (!dateInput) return '';
    if (Array.isArray(dateInput)) {
      const year = dateInput[0];
      const month = String(dateInput[1]).padStart(2, '0');
      const day = String(dateInput[2]).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
    if (typeof dateInput === 'string') {
      return dateInput.substring(0, 10);
    }
    return '';
  }

  populateForm(rawProfile: any) {
    if (!rawProfile) return;
    const profile = Array.isArray(rawProfile) ? rawProfile[0] : rawProfile;
    const user = profile?.teacher?.user ?? profile;

    this.form.patchValue({
      firstName: user.firstName ?? profile.firstName ?? '',
      firstNameAnArabic: user.firstNameInArabic ?? profile.firstNameInArabic ?? '',
      lastName: user.lastName ?? profile.lastName ?? '',
      lastNameAnArabic: user.lastNameInArabic ?? profile.lastNameInArabic ?? '',
      nationalId: user.nationalNumber ?? profile.nationalNumber ?? null,
      email: user.email ?? profile.email ?? '',
      address: user.address ?? profile.address ?? '',
      gender: user.gender ?? profile.gender ?? 'M',
      nationality: user.nationality ?? profile.nationality ?? '',
      birthDate: this.formatDate(user.birthDate ?? profile.birthDate),
      role: user.role?.id ?? profile.roleId ?? 2,
      isDeleted: user.isDeleted ?? profile.isDeleted ?? false,
      religion: user.religion ?? profile.religion ?? '',
    });

    if (this.isTeacherMode || profile.teacher || profile.teacherId) {
      let selectedGrades: number[] = [];
      if (profile.gradeIds && Array.isArray(profile.gradeIds)) {
        selectedGrades = profile.gradeIds;
      } else if (profile.gradeId) {
        selectedGrades = [profile.gradeId];
      } else if (profile.grade?.id) {
        selectedGrades = [profile.grade.id];
      } else if (profile.teacher?.grade?.id) {
        selectedGrades = [profile.teacher.grade.id];
      }

      this.form.patchValue({
        education: profile.teacher?.education ?? profile.education ?? '',
        employeeHistory: profile.teacher?.employmentHistory ?? profile.employmentHistory ?? '',
        numberYearsOfExperience:
          profile.teacher?.numberOfYearsOfExperience ?? profile.numberOfYearsOfExperience ?? 0,
        subject: profile.subject ?? profile.courseName ?? '',
        subjectType: profile.subjectType ?? profile.courseType ?? '',
        subjectDescription: profile.subjectDescription ?? profile.description ?? '',
        gradeId: selectedGrades,
        termId: profile.termId ?? profile.term?.id ?? 1,
        materialLink: profile.materials ?? '',
      });
    }
  }

  ngOnInit(): void {
    if (this.editData?.mode) {
      this.mode = this.editData.mode;
    }

    if (this.editData?.gradesList && this.editData?.rolesList) {
      this.grade.set(this.editData.gradesList);
      this.Roles.set(this.editData.rolesList);
    } else {
      this.getAllGrades();
      this.getAllRoles();
    }

    if (this.editData?.id) {
      this.isEditMode = true;

      if (this.editData.profile) {
        this.populateForm(this.editData.profile);
      } else {
        const profile$ =
          this.mode === 'teachers'
            ? this.workerservice.getTeacherProfile(this.editData.id)
            : this.workerservice.getProfile(this.editData.id);

        profile$.subscribe({
          next: (res) => {
            const profile = Array.isArray(res) ? res[0] : res;
            this.populateForm(profile);
          },
          error: (err) => console.error('Failed to load profile', err),
        });
      }
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const data = { ...this.form.value };

    if (!this.isTeacherMode) {
      // Strip teacher-only fields for worker submit
      delete data.education;
      delete data.employeeHistory;
      delete data.numberYearsOfExperience;
      delete data.subject;
      delete data.subjectType;
      delete data.subjectDescription;
      delete data.gradeId;
      delete data.termId;
      delete data.materialLink;
      data.role = 5;
    } else {
      data.materials = data.materialLink;
      delete data.materialLink;

      // Extract array of numbers for grade selection
      const rawGrades = Array.isArray(data.gradeId) ? data.gradeId : (data.gradeId ? [data.gradeId] : []);
      const numGrades = rawGrades.map((val: any) => Number(val)).filter((val: number) => !isNaN(val));
      const uniqueGrades = Array.from(new Set(numGrades));

      data.gradeIds = uniqueGrades;
      data.gradeId = uniqueGrades.length > 0 ? uniqueGrades[0] : null;
    }

    if (this.isEditMode) {
      const id = this.editData.id;
      const request$: Observable<any> = this.isTeacherMode
        ? this.workerservice.updateTeacher(id, data)
        : this.workerservice.updateWorker(id, data);

      request$.subscribe({
        next: () => {
          this.notificationService.success(
            `${this.isTeacherMode ? 'Teacher' : 'Worker'} Updated Successfully`,
          );
          if (this.dialogRef) this.dialogRef.close(true);
        },
        error: () =>
          this.notificationService.error(
            `Failed to update ${this.isTeacherMode ? 'teacher' : 'worker'}`,
          ),
      });
    } else {
      const request$: Observable<any> = this.isTeacherMode
        ? this.workerservice.createTeacher(data)
        : this.workerservice.createWorker(data);

      request$.subscribe({
        next: (res: any) => {
          this.notificationService.success(
            `${this.isTeacherMode ? 'Teacher' : 'Worker'} Created Successfully`,
          );
          this.form.reset({
            gender: 'M',
            role: this.isTeacherMode ? 2 : 1,
            isDeleted: false,
            numberYearsOfExperience: 0,
          });
          if (this.dialogRef) this.dialogRef.close(true);
        },
        error: () =>
          this.notificationService.error(
            `Error while creating ${this.isTeacherMode ? 'teacher' : 'worker'}`,
          ),
      });
    }
  }

  cancel(): void {
    if (this.dialogRef) this.dialogRef.close();
  }

  isGradeSelected(gradeName: string): boolean {
    const selectedIds = this.form.get('gradeId')?.value;
    if (!Array.isArray(selectedIds) || selectedIds.length === 0) return false;
    const matches = this.grade().filter(g => g.grade === gradeName);
    return matches.some(g => selectedIds.includes(g.id));
  }

  toggleGradeSelection(gradeName: string): void {
    const ctrl = this.form.get('gradeId');
    if (!ctrl) return;
    const current = Array.isArray(ctrl.value) ? [...ctrl.value] : [];
    const targetIds = this.grade()
      .filter(g => g.grade === gradeName)
      .map(g => g.id);

    const anySelected = targetIds.some(id => current.includes(id));
    let next: number[];
    if (anySelected) {
      next = current.filter(id => !targetIds.includes(id));
    } else {
      next = [...current];
      for (const id of targetIds) {
        if (!next.includes(id)) {
          next.push(id);
        }
      }
    }
    ctrl.setValue(Array.from(new Set(next)));
    ctrl.markAsTouched();
  }

  onlyNumbers(event: KeyboardEvent) {
    const charCode = event.which || event.keyCode;
    if (charCode < 48 || charCode > 57) event.preventDefault();
  }
}
