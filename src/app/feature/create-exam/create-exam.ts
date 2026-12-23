import { NgForm } from '@angular/forms';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Exam } from '../../core/service/exam';
import { ExamREQ } from '../../core/model/exam-req';
import { CancelBtn } from '../../shared/cancel-btn/cancel-btn';
import { SaveBtn } from '../../shared/save-btn/save-btn';
import { PublishBtn } from '../../shared/publish-btn/publish-btn';
import { MatDialogRef } from '@angular/material/dialog';
import { NotificationService } from '../../core/service/notification.service';

import { CommonModule } from '@angular/common';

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
    private dialogRef: MatDialogRef<CreateExamComponent>,
    private notificationService: NotificationService,
  ) {}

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
    this.dialogRef.close();
  }

  createExam(form: NgForm) {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    console.log(form.value);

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
      },
      error: (err) => {
        console.log(err);
        this.notificationService.error('Unable to create exam.');
      },
    });
  }
}
