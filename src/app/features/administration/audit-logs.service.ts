import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { PageResponse } from '../../core/models/api.models';
import { DynamicTableQuery } from '../../shared/components/dynamic-table/dynamic-table.models';

export interface AuditLogRecord {
  id: number;
  userName: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  occurredAt: string;
  correlationId: string | null;
  ipAddress: string | null;
  changes: Record<string, unknown> | null;
}

@Injectable({ providedIn: 'root' })
export class AuditLogsService {
  private readonly api = inject(ApiService);

  list = (query: DynamicTableQuery): Observable<PageResponse<AuditLogRecord>> => {
    return this.api.get<PageResponse<AuditLogRecord>>('administration/audit-logs', {
      page: query.page,
      pageSize: query.pageSize,
      search: query.search,
    });
  };
}
