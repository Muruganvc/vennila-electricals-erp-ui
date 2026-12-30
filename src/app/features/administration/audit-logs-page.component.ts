import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuditLogRecord, AuditLogsService } from './audit-logs.service';
import { DynamicTableComponent } from '../../shared/components/dynamic-table/dynamic-table.component';
import {
  DynamicTableAction,
  DynamicTableColumn,
  DynamicTableQuery,
} from '../../shared/components/dynamic-table/dynamic-table.models';
import { formatUiDate, formatUiDateTime } from '../../shared/utils/date-format';

interface AuditChangeRow {
  property: string;
  oldValue: unknown;
  newValue: unknown;
  hasOldValue: boolean;
  hasNewValue: boolean;
}

type AuditLogTableRow = AuditLogRecord & { occurredAtDisplay: string };

@Component({
  selector: 'app-audit-logs-page',
  standalone: true,
  imports: [DynamicTableComponent, MatButtonModule, MatIconModule],
  templateUrl: './audit-logs-page.component.html',
  styleUrl: './audit-logs-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuditLogsPageComponent {
  readonly rows = signal<readonly AuditLogTableRow[]>([]);
  readonly totalCount = signal(0);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly selectedLog = signal<AuditLogTableRow | null>(null);
  readonly selectedChanges = computed<readonly AuditChangeRow[]>(() => {
    const changes = this.selectedLog()?.changes;
    if (!changes || typeof changes !== 'object' || Array.isArray(changes)) return [];

    return Object.entries(changes).map(([property, rawValue]) => {
      const values =
        typeof rawValue === 'object' && rawValue !== null && !Array.isArray(rawValue)
          ? (rawValue as Record<string, unknown>)
          : {};
      return {
        property,
        oldValue: values['old'],
        newValue: values['new'],
        hasOldValue: Object.prototype.hasOwnProperty.call(values, 'old'),
        hasNewValue: Object.prototype.hasOwnProperty.call(values, 'new'),
      };
    });
  });
  readonly columns: readonly DynamicTableColumn<AuditLogTableRow>[] = [
    { key: 'occurredAtDisplay', label: 'Date and time (UTC)' },
    { key: 'userName', label: 'User', sortable: true, filterable: true },
    { key: 'action', label: 'Action', sortable: true },
    { key: 'entityType', label: 'Record type', sortable: true, filterable: true },
    { key: 'entityId', label: 'Record ID', sortable: true, filterable: true },
    { key: 'ipAddress', label: 'IP address' },
  ];
  readonly rowActions = ['view'] as const;
  private query: DynamicTableQuery = { page: 1, pageSize: 25 };

  private readonly service = inject(AuditLogsService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.load();
  }

  load = (query: DynamicTableQuery = this.query): void => {
    this.query = query;
    if (!query.suppressLoading) this.loading.set(true);
    this.error.set(null);
    this.service
      .list(query)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (page) => {
          this.rows.set(
            page.items.map((item) => ({
              ...item,
              occurredAtDisplay: this.formatDateTime(item.occurredAt),
            })),
          );
          this.totalCount.set(page.totalCount);
          this.loading.set(false);
        },
        error: () => {
          this.error.set(
            'Audit logs could not be loaded. Verify that you are signed in as Super Admin.',
          );
          this.loading.set(false);
        },
      });
  };

  handleRowAction = (event: DynamicTableAction<AuditLogTableRow>): void => {
    if (event.action === 'view') this.selectedLog.set(event.row);
  };

  private formatDateTime = (value: string): string => {
    return formatUiDateTime(value, 'UTC');
  };

  formatValue = (value: unknown, exists: boolean): string => {
    if (!exists) return '—';
    if (value === null) return 'null';
    if (typeof value === 'string')
      return formatUiDate(value, 'UTC') + (/[T ]\d{2}:\d{2}/.test(value) ? ' UTC' : '');
    return JSON.stringify(value) ?? String(value);
  };
}
