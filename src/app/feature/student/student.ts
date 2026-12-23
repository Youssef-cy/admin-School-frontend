import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common'; 
import { StudentS } from '../../core/service/student-s';
import { StudentI } from '../../core/model/student-i';
import { TopNavbar } from "./components/top-navbar/top-navbar";
import { Router } from '@angular/router';
import { UserAvatar } from '../../shared/user-avatar/user-avatar';

@Component({
  selector: 'app-students',
  standalone: true,
  imports: [CommonModule, TopNavbar, UserAvatar],
  templateUrl: './student.html',
  styleUrls: ['./student.css']
})
export class StudentsComponent implements OnInit {
  data = signal<StudentI[]>([])
  grades = signal<string[]>([]);
  searchText = signal<string>('');
  selectedGrade = signal<string>('ALL');

  currentPage = signal(1);
  pageSize = 10;

  constructor(
    private content: StudentS,
    private routing: Router
  ) {}

  ngOnInit(): void {
    this.getAll()
  }

  getAll() {
    this.content.getAllStudent().subscribe({
      next: (data) => {
        this.data.set(data);

        const uniqueGrades = Array.from(
          new Set(data.map(s => s.gradeName))
        );

        this.grades.set(uniqueGrades);

        // Adjust page if out of bounds
        const totalItems = this.filteredStudents.length;
        const maxPage = Math.ceil(totalItems / this.pageSize) || 1;
        if (this.currentPage() > maxPage) {
          this.currentPage.set(maxPage);
        }
      },
      error: (err) => console.log(err)
    });
  }

  get filteredStudents() {
    const grade = this.selectedGrade();
    const search = this.searchText().toLowerCase();

    return this.data().filter(student => {
      const matchGrade = grade === 'ALL' || student.gradeName === grade;

      const matchSearch =
        student.firstName.toLowerCase().includes(search) ||
        student.studentId.toString().includes(search);

      return matchGrade && matchSearch;
    });
  }

  get paginatedStudents() {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.filteredStudents.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.ceil(this.filteredStudents.length / this.pageSize) || 1;
  }

  get pageRangeText(): string {
    const total = this.filteredStudents.length;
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

  updateGrade(grade: string) {
    this.selectedGrade.set(grade);
    this.currentPage.set(1);
  }

  updateSearch(search: string) {
    this.searchText.set(search);
    this.currentPage.set(1);
  }

  openProfile(id: number) {
    console.log(id);
    this.routing.navigate(['/studentProfile', id]);
  }

  parseInt(value: number | null | undefined): number {
    return value ? Math.trunc(value) : 0;
  }
}