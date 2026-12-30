import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AdministrationService, DatabaseBackupHistoryRecord } from './administration.service';
import { DynamicTableComponent } from '../../shared/components/dynamic-table/dynamic-table.component';
import {
  DynamicTableColumn,
  DynamicTableQuery,
} from '../../shared/components/dynamic-table/dynamic-table.models';
import { formatUiDateTime } from '../../shared/utils/date-format';

type BackupHistoryRow = DatabaseBackupHistoryRecord & { occurredAtDisplay: string };

@Component({
  selector: 'app-database-backup-history-page',
  standalone: true,
  imports: [DynamicTableComponent, MatButtonModule, MatIconModule],
  templateUrl: './database-backup-history-page.component.html',
  styleUrl: './database-backup-history-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatabaseBackupHistoryPageComponent {
  readonly rows = signal<readonly BackupHistoryRow[]>([]);
  readonly totalCount = signal(0);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly backupAlert = signal<{ outdated: boolean; message: string } | null>(null);
  readonly columns: readonly DynamicTableColumn<BackupHistoryRow>[] = [
    { key: 'occurredAtDisplay', label: 'Backup date and time (UTC)' },
    { key: 'userName', label: 'User', filterable: true },
    { key: 'fileName', label: 'Backup file' },
    { key: 'ipAddress', label: 'IP address' },
    { key: 'correlationId', label: 'Correlation ID' },
  ];
  private query: DynamicTableQuery = { page: 1, pageSize: 25 };
  private readonly service = inject(AdministrationService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.load();
  }

  load = (query: DynamicTableQuery = this.query): void => {
    this.query = query;
    if (!query.suppressLoading) this.loading.set(true);
    this.error.set(null);
    this.service
      .databaseBackupHistory(query)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (page) => {
          this.rows.set(
            page.items.map((item) => ({
              ...item,
              occurredAtDisplay: formatUiDateTime(item.occurredAt),
            })),
          );
          this.totalCount.set(page.totalCount);
          const latest = page.items[0];
          if (!latest) {
            this.backupAlert.set({
              outdated: true,
              message: 'No database backup has been taken yet.',
            });
          } else {
            const ageMs = Date.now() - new Date(latest.occurredAt).getTime();
            const outdated = ageMs >= 24 * 60 * 60 * 1000;
            this.backupAlert.set({
              outdated,
              message: outdated
                ? `Last database backup is older than 24 hours (${formatUiDateTime(latest.occurredAt)}).`
                : `Latest database backup: ${formatUiDateTime(latest.occurredAt)}.`,
            });
          }
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Database backup history could not be loaded.');
          this.loading.set(false);
        },
      });
  };
}
