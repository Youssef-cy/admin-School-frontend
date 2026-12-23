import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { WorkerService } from '../../../core/service/worker-service';

@Component({
  selector: 'app-employee-profile',
  imports: [CommonModule],
  templateUrl: './employee-profile.html',
  styleUrl: './employee-profile.css',
})
export class EmployeeProfile implements OnInit {
  constructor(
    private route: ActivatedRoute,
    private service: WorkerService,
  ) {}

  data = signal<any>(null);

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.getData(id);
  }

  getData(id: number) {
    this.service.getTeacherProfile(id).subscribe({
      next: (res) => {
        const result = Array.isArray(res) ? res[0] : res;
        this.data.set(result);
      },
      error: (err) => {
        this.service.getProfile(id).subscribe({
          next: (res) => this.data.set(Array.isArray(res) ? res[0] : res),
          error: (e) => console.error('Error fetching profile:', e),
        });
      },
    });
  }

  getUser(profile: any) {
    return profile?.teacher?.user ?? profile;
  }

  isTeacherType(profile: any): boolean {
    return !!profile?.teacher || !!profile?.teacherId || profile?.roleId === 2 || profile?.roleName === 'TEACHER';
  }

  getInitials(profile: any): string {
    const user = this.getUser(profile);
    const first = (user?.firstName ?? profile?.firstName)?.charAt(0) ?? '';
    const last = (user?.lastName ?? profile?.lastName)?.charAt(0) ?? '';
    return (first + last).toUpperCase();
  }

  formatBirthDate(dateInput: any): string {
    if (!dateInput) return '-';
    if (Array.isArray(dateInput)) {
      const day = dateInput[2];
      const month = dateInput[1];
      const year = dateInput[0];
      return `${day}/${month}/${year}`;
    }
    if (typeof dateInput === 'string') {
      const parts = dateInput.substring(0, 10).split('-');
      if (parts.length === 3) return `${parseInt(parts[2])}/${parseInt(parts[1])}/${parts[0]}`;
      return dateInput;
    }
    return '-';
  }
}
