import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { AddEmp } from '../../add-emp/add-emp';
import { AddBtn } from '../../../../shared/add-btn/add-btn';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-top-banner',
  imports: [CommonModule, AddBtn, RouterLink],
  templateUrl: './top-banner.html',
  styleUrl: './top-banner.css',
})
export class TopBanner {
  @Input() activeTab: 'teachers' | 'workers' = 'teachers';
  @Output() tabChange = new EventEmitter<'teachers' | 'workers'>();

  constructor(private dialog: MatDialog) {}

  openDialog() {
    this.dialog.open(AddEmp, {
      width: '600px',
      data: { mode: this.activeTab }
    });
  }
}
