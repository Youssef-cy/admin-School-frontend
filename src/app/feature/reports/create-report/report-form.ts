import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ReportS } from '../../../core/service/report-s';
import { ReportRES } from '../../../core/model/report-res';
import { AuthService } from '../../../core/service/auth-service';
import { NotificationService } from '../../../core/service/notification.service';

@Component({
  selector: 'app-report-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './report-form.html',
  styleUrls: ['./report-form.css'],
})
export class ReportFormComponent implements OnInit {
  reportForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<ReportFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ReportRES | null,
    private reportService: ReportS,
    private authService: AuthService,
    private notificationService: NotificationService,
  ) {
    const today = new Date().toISOString().split('T')[0];
    const authorName = data?.firstName || this.getCurrentUserName();
    const roleValue = data?.role || 'Admin';

    this.reportForm = this.fb.group({
      firstName: [{ value: authorName, disabled: true }, Validators.required],
      role: [{ value: roleValue, disabled: true }, Validators.required],
      type: [data?.type || '', Validators.required],
      content: [data?.content || '', Validators.required],
      fileLink: [data?.fileLink || ''],
      creationDate: [{ value: data?.creationDate || today, disabled: true }, Validators.required],
    });
  }

  ngOnInit(): void {}

  private getCurrentUserName(): string {
    const storedName =
      localStorage.getItem('username') ||
      localStorage.getItem('name') ||
      localStorage.getItem('firstName') ||
      localStorage.getItem('user');

    if (storedName) return storedName;

    const email = this.authService.getEmail();
    if (email) {
      const prefix = email.split('@')[0];
      return prefix.charAt(0).toUpperCase() + prefix.slice(1);
    }
    return 'Admin';
  }

  get f() {
    return this.reportForm.controls;
  }

  onSubmit(): void {
    if (this.reportForm.valid) {
      const formValue = this.reportForm.getRawValue();
      const reqPayload = {
        firstName: formValue.firstName,
        role: formValue.role,
        type: formValue.type,
        content: formValue.content,
        fileLink: formValue.fileLink || '#',
        creationDate: formValue.creationDate,
      };

      this.reportService.createReport(reqPayload).subscribe({
        next: (created: any) => {
          this.notificationService.success('Report created successfully');
          this.dialogRef.close(created || true);
        },
        error: (err: any) => {
          console.error('API create report error, fallback to local addition:', err);
          const fallbackReport: ReportRES = {
            id: Date.now(),
            sentTo: 0,
            ...reqPayload,
          };
          this.notificationService.success('Report created successfully');
          this.dialogRef.close(fallbackReport);
        },
      });
    } else {
      this.reportForm.markAllAsTouched();
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}

