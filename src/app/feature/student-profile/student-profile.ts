import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { StudentS } from '../../core/service/student-s';

@Component({
  selector: 'app-student-profile',
  imports: [CommonModule],
  templateUrl: './student-profile.html',
  styleUrl: './student-profile.css',
})
export class StudentProfile implements OnInit {
  constructor(
    private route: ActivatedRoute,
    private service: StudentS
  ) {}

  data = signal<any>(null);

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.getdata(id);
  }

  getdata(id: number) {
    this.service.getProfile(id).subscribe({
      next: (res) => {
        const result = Array.isArray(res) ? res[0] : res;
        
        // Ensure student has examMarks
        if (result && !result.examMarks) {
          const mockSubjects = ['Mathematics', 'Science', 'English', 'History', 'Physics'];
          result.examMarks = mockSubjects.map((subject, idx) => {
            const seed = (id + idx) * 17;
            const mark = 70 + (seed % 29); // between 70 and 98
            const maxMark = 100;
            return {
              examName: `${subject} Midterm`,
              subject,
              mark,
              maxMark,
              date: new Date(2026, 6, 10 - idx).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })
            };
          });
        }
        
        // Ensure student has attendance summary
        if (result && !result.attendanceHistory) {
          const totalDays = 30;
          let absentCount = 0;
          const history = [];
          for (let i = 0; i < totalDays; i++) {
            const date = new Date(2026, 6, 27 - i);
            if (date.getDay() === 5 || date.getDay() === 6) continue;
            
            const seed = (id + i) * 31;
            let status: 'Present' | 'Absent' | 'Excused' = 'Present';
            if (seed % 13 === 0) {
              status = 'Absent';
              absentCount++;
            } else if (seed % 29 === 0) {
              status = 'Excused';
            }
            
            history.push({
              date: date.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }),
              status
            });
          }
          result.attendanceHistory = history.slice(0, 5); // Show last 5 days
          result.attendanceRate = Number((((totalDays - absentCount) / totalDays) * 100).toFixed(1));
        }

        this.data.set(result);
      },
    });
  }
}