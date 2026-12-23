import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-user-avatar',
  standalone: true,
  templateUrl: './user-avatar.html',
  styleUrl: './user-avatar.css'
})
export class UserAvatar implements OnChanges {
  @Input() name: string = '';
  @Input() size: number = 40;

  initials: string = '';
  bgColor: string = '#92a4bc';

  private static colorPalette: string[] = [
    '#92a4bc', '#4f46e5', '#2563eb', '#0284c7', '#0d9488',
    '#059669', '#16a34a', '#ca8a04', '#d97706', '#dc2626',
    '#7c1a1a', '#9333ea', '#c026d3', '#db2777', '#4b5563'
  ];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['name']) {
      this.initials = this.computeInitials(this.name);
      this.bgColor = this.computeBgColor(this.name);
    }
  }

  private computeInitials(fullName: string | null | undefined): string {
    if (!fullName) return '?';
    const parts = fullName.trim().split(/\s+/).filter(part => part.length > 0);
    if (parts.length === 0) return '?';
    return parts[0].charAt(0).toUpperCase();
  }

  private computeBgColor(fullName: string | null | undefined): string {
    if (!fullName) return '#92a4bc';
    let hash = 0;
    for (let i = 0; i < fullName.length; i++) {
      hash = fullName.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % UserAvatar.colorPalette.length;
    return UserAvatar.colorPalette[index];
  }
}
