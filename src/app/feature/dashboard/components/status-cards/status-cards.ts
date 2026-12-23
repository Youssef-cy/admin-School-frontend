import { Component, signal, OnInit } from '@angular/core';
import { DashboardS } from '../../../../core/service/dashboard';
import { StudentS } from '../../../../core/service/student-s';
import { TranslatePipe } from '../../../../core/service/translate.pipe';

@Component({
  selector: 'app-status-cards',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './status-cards.html',
  styleUrl: './status-cards.css',
})
export class StatusCards implements OnInit {
  totalStudentsCount = signal<number>(0);
  presentStudentsCount = signal<number>(0);
  absentStudentsCount = signal<number>(0);

  constructor(
    private content: DashboardS,
    private studentService: StudentS
  ) {}

  ngOnInit() {
    this.getAllDashboard();
  }

  getAllDashboard() {
    this.content.getDashboardContent().subscribe({
      next: (data: any) => {
        const absent = data?.absentForStudents ?? 0;
        this.absentStudentsCount.set(absent);

        const totalFromApi = data?.totalStudents ?? data?.totalStudentsCount;
        const presentFromApi = data?.presentStudents ?? data?.presentForStudents;

        if (totalFromApi !== undefined && totalFromApi !== null) {
          const total = totalFromApi;
          const present =
            presentFromApi !== undefined && presentFromApi !== null
              ? presentFromApi
              : Math.max(0, total - absent);

          this.totalStudentsCount.set(total);
          this.presentStudentsCount.set(present);
        } else {
          this.studentService.getAllStudent().subscribe({
            next: (students) => {
              const total = students ? students.length : 0;
              const present = Math.max(0, total - absent);
              this.totalStudentsCount.set(total);
              this.presentStudentsCount.set(present);
            },
            error: (err) => console.log(err),
          });
        }
      },
      error: (err) => {
        console.log(err);
      },
    });
  }
}
