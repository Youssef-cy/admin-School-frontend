import { CommonModule } from '@angular/common';
import { NgForm } from '@angular/forms';
import { Component, Optional, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { Exam } from '../../../core/service/exam';
import { ExamREQ } from '../../../core/model/exam-req';
import { CancelBtn } from '../../../shared/cancel-btn/cancel-btn';
import { SaveBtn } from '../../../shared/save-btn/save-btn';
import { PublishBtn } from '../../../shared/publish-btn/publish-btn';
import { NotificationService } from '../../../core/service/notification.service';

@Component({
  selector: 'app-create-exam',
  standalone: true,
  imports: [CommonModule, FormsModule, CancelBtn, SaveBtn, PublishBtn],
  templateUrl: './create-exam.html',
  styleUrl: './create-exam.css',
})
export class CreateExamComponent {
  constructor(
    private examService: Exam,
    private notificationService: NotificationService,
    @Optional() @Inject(MAT_DIALOG_DATA) public data: any,
    @Optional() private dialogRef: MatDialogRef<CreateExamComponent>,
  ) {
    if (this.data) {
      this.isEditMode = true;
      this.editId = this.data.id;
      let parsedGradeId = 0;
      const gName = (this.data.gradeName || '').trim();
      if (gName === 'Grade 10') parsedGradeId = 1;
      else if (gName === 'Grade 11') parsedGradeId = 2;
      else if (gName === 'Grade 12') parsedGradeId = 3;

      this.exam = {
        courseName: this.data.courseName || '',
        duration: this.data.duration || 0,
        gradeId: parsedGradeId,
        committeeName: this.data.committeeName || '',
        examDate: this.data.examDate ? this.data.examDate.substring(0, 10) : '',
        examTime: this.data.examTime ? this.data.examTime.substring(0, 5) : '',
        status: this.data.status || 'Scheduled',
        examType: this.data.examType || '',
      };
    }
  }

  isEditMode = false;
  editId: number | null = null;

  exam: ExamREQ = {
    courseName: '',
    duration: 0,
    gradeId: 0,
    committeeName: '',
    examDate: '',
    examTime: '',
    status: 'Scheduled',
    examType: '',
  };

  close() {
    if (this.dialogRef) {
      this.dialogRef.close();
    }
  }

  createExam(form: NgForm) {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    if (this.isEditMode && this.editId) {
      this.examService.updateExam(this.editId, this.exam).subscribe({
        next: () => {
          this.notificationService.success('Exam Updated Successfully');
          if (this.dialogRef) {
            this.dialogRef.close(true);
          }
        },
        error: (err) => {
          this.notificationService.error('Unable to update exam.');
        },
      });
    } else {
      this.examService.createExam(this.exam).subscribe({
        next: () => {
          this.notificationService.success('Exam Created Successfully');

          form.resetForm({
            status: 'Scheduled',
            gradeId: 0,
            courseName: '',
            committeeName: '',
            examDate: '',
            examTime: '',
            duration: 0,
            examType: '',
          });

          if (this.dialogRef) {
            this.dialogRef.close(true);
          }
        },
        error: (err) => {
          this.notificationService.error('Unable to create exam.');
        },
      });
    }
  }
}
