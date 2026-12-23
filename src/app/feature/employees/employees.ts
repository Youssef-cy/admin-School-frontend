import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TopBanner } from './Components/top-banner/top-banner';
import { Table } from './Components/table/table';
import { OverView } from './Components/over-view/over-view';

@Component({
  selector: 'app-employees',
  imports: [CommonModule, RouterLink, TopBanner, Table, OverView],
  templateUrl: './employees.html',
  styleUrl: './employees.css',
})
export class Employees {
  activeTab = signal<'teachers' | 'workers'>('teachers');

  setTab(tab: 'teachers' | 'workers') {
    this.activeTab.set(tab);
  }
}