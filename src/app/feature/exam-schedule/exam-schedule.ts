import { Component, OnInit, signal } from '@angular/core';
import { Exam } from '../../core/service/exam';
import { ExamRES } from '../../core/model/exam-res';
import { MatDialog } from '@angular/material/dialog';
import { CreateExamComponent } from './create-exam/create-exam';
import { RouterLink } from '@angular/router';
import { NotificationService } from '../../core/service/notification.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-exam-schedule',
  imports: [RouterLink],
  templateUrl: './exam-schedule.html',
  styleUrl: './exam-schedule.css',
})
export class ExamSchedule implements OnInit {
  constructor(
    private content: Exam,
    private dilog: MatDialog,
    private notificationService: NotificationService,
  ) {}

  data = signal<ExamRES[]>([]);

  ngOnInit(): void {
    this.getExams();
  }

  getExams() {
    this.content.getExam().subscribe({
      next: (data: ExamRES[]) => {
        this.data.set(data);
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }

  get groupedExams() {
    const groups: { [key: string]: ExamRES[] } = {};

    this.data().forEach((exam) => {
      if (!groups[exam.gradeName]) {
        groups[exam.gradeName] = [];
      }
      groups[exam.gradeName].push(exam);
    });

    return Object.entries(groups);
  }

  opendilog() {
    const dialogRef = this.dilog.open(CreateExamComponent, {
      width: '400px',
    });
    dialogRef.afterClosed().subscribe((res: any) => {
      if (res) this.getExams();
    });
  }

  openEditDialog(exam: ExamRES) {
    const dialogRef = this.dilog.open(CreateExamComponent, {
      width: '400px',
      data: exam,
    });

    dialogRef.afterClosed().subscribe((res: any) => {
      if (res) this.getExams();
    });
  }

  deleteExam(id: number) {
    Swal.fire({
      title: 'Are you sure?',
      text: 'You will not be able to recover this exam!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#db5267',
      cancelButtonColor: '#0F2747',
      confirmButtonText: 'Yes, delete it!',
    }).then((result) => {
      if (result.isConfirmed) {
        this.content.deleteExam(id).subscribe({
          next: () => {
            this.notificationService.success('Exam has been deleted.');
            this.getExams();
          },
          error: (err: any) => {
            this.notificationService.error('Could not delete exam.');
          },
        });
      }
    });
  }
}
