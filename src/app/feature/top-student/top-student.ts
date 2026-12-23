import { Component, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Marks } from '../../core/service/marks';
import { MarkI } from '../../core/model/markRES';

@Component({
  selector: 'app-top-students',
  templateUrl: './top-student.html',
  styleUrls: ['./top-student.css'],
})
export class TopStudentsComponent implements OnInit {
  constructor(private content: Marks, private router: Router) {}

  allData = signal<MarkI[]>([]);
  grades = signal<string[]>([]);
  data = signal<MarkI[]>([]);

  currentPage = signal(1);
  pageSize = 10;

  ngOnInit() {
    this.getMarks();
  }

  getMarks() {
    this.content.getMarks().subscribe({
      next: (res) => {
        this.allData.set(res);
        this.data.set(res);

        this.grades.set([...new Set(res.map((x) => x.gradeName))]);

        // Adjust page if out of bounds
        const totalItems = this.data().length;
        const maxPage = Math.ceil(totalItems / this.pageSize) || 1;
        if (this.currentPage() > maxPage) {
          this.currentPage.set(maxPage);
        }
      },
      error: (err) => console.log(err),
    });
  }

  filterByGrade(grade: string) {
    this.currentPage.set(1);
    if (grade === 'All grades') {
      this.data.set(this.allData());
      return;
    }

    this.data.set(this.allData().filter((x) => x.gradeName === grade));
  }

  get paginatedData() {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.data().slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.ceil(this.data().length / this.pageSize) || 1;
  }

  get pageRangeText(): string {
    const total = this.data().length;
    if (total === 0) return 'Showing 0 of 0';
    const start = (this.currentPage() - 1) * this.pageSize + 1;
    const end = Math.min(this.currentPage() * this.pageSize, total);
    return `Showing ${start}–${end} of ${total}`;
  }

  get pageNumbers(): number[] {
    const total = this.totalPages;
    const pages = [];
    for (let i = 1; i <= total; i++) {
      pages.push(i);
    }
    return pages;
  }

  viewStudent(student: any) {
    const id = student.studentId || student.StudentId || student.student_id || student.id;
    if (id) {
      this.router.navigate(['/studentProfile', id]);
    } else {
      console.error('Could not find student ID in:', student);
    }
  }
}
