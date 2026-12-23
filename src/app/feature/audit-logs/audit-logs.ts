import { Component, inject, OnInit, ViewEncapsulation, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuditLog } from './audit-model';
import { AuditLogsService } from './audit-logs.service';
import { TranslatePipe } from '../../core/service/translate.pipe';
import { TranslationService } from '../../core/service/translation.service';

@Component({
  selector: 'app-audit-logs',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe],
  templateUrl: './audit-logs.component.html',
  styleUrls: ['./audit-logs.component.css'],
  encapsulation: ViewEncapsulation.None,
})
export class AuditLogsComponent implements OnInit {
  auditLogsService = inject(AuditLogsService);
  private translationService = inject(TranslationService);

  // Signals for state
  searchTerm = signal<string>('');
  isFilterMenuOpen = signal<boolean>(false);
  selectedAction = signal<string>('All');
  auditLogs = signal<AuditLog[]>([]);

  // Pagination state
  currentPage = signal<number>(0);
  totalPages = signal<number>(1);
  totalElements = signal<number>(0);

  readonly actionOptions: string[] = ['All', 'INSERT', 'UPDATE', 'DELETE'];

  filteredLogs = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const logs = this.auditLogs();

    if (!term) return logs;

    return logs.filter((log) => {
      const haystack = [
        log.changedBy,
        log.editedUserName,
        log.tableName,
        log.action,
        log.changedFields,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(term);
    });
  });

  activeFilterCount = computed(() => (this.selectedAction() === 'All' ? 0 : 1));

  ngOnInit(): void {
    this.loadLogs();
  }

  loadLogs(): void {
    const action = this.selectedAction();
    const actionParam = action === 'All' ? undefined : action;

    this.auditLogsService.getAuditLogs(this.currentPage(), 20, actionParam).subscribe({
      next: (response) => {
        this.auditLogs.set(response.content || []);
        this.totalPages.set(response.totalPages || 1);
        this.totalElements.set(response.totalElements || 0);
      },
      error: (err) => console.error('Error fetching audit logs:', err),
    });
  }

  getLogDetails(log: AuditLog): string {
    if (log.action === 'INSERT') {
      return `${this.translationService.translate('Created new record in')} ${log.tableName} ${this.translationService.translate('for')} ${log.editedUserName || this.translationService.translate('User ID:') + ' ' + log.recordId}.`;
    } else if (log.action === 'DELETE') {
      return `${this.translationService.translate('Deleted record from')} ${log.tableName} ${this.translationService.translate('for')} ${log.editedUserName || this.translationService.translate('User ID:') + ' ' + log.recordId}.`;
    } else if (log.action === 'UPDATE' && log.changedFields) {
      return `${this.translationService.translate('Updated fields:')} [${log.changedFields}] ${this.translationService.translate('for')} ${log.editedUserName || this.translationService.translate('Record ID:') + ' ' + log.recordId}.`;
    }
    return this.translationService.translate('Modified record.');
  }

  getUserInitial(name: string | null | undefined): string {
    if (!name) return 'U';
    return name.trim().charAt(0).toUpperCase();
  }

  toggleFilterMenu(): void {
    this.isFilterMenuOpen.update((isOpen) => !isOpen);
  }

  closeFilterMenu(): void {
    this.isFilterMenuOpen.set(false);
  }

  selectActionFilter(action: string): void {
    this.selectedAction.set(action);
    this.isFilterMenuOpen.set(false);
    this.currentPage.set(0);
    this.loadLogs();
  }

  clearSearch(): void {
    this.searchTerm.set('');
  }

  exportAuditLogs(): void {
    const logs = this.filteredLogs();
    if (logs.length === 0) return;

    const headers = [
      'Changed By',
      'Table Name',
      'Action',
      'Edited User',
      'Changed Fields',
      'Timestamp',
    ];

    const escapeCsv = (value: any): string => {
      if (value == null) return '';
      const str = String(value);
      const needsQuoting = /[",\n]/.test(str);
      const escaped = str.replace(/"/g, '""');
      return needsQuoting ? `"${escaped}"` : escaped;
    };

    const rows = logs.map((log) =>
      [
        log.changedBy,
        log.tableName,
        log.action,
        log.editedUserName,
        log.changedFields,
        log.changedAt,
      ]
        .map(escapeCsv)
        .join(','),
    );

    const csvContent = [headers.join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    const timestamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `audit-logs-${timestamp}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
