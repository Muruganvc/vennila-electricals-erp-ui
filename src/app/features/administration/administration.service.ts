import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { PageResponse } from '../../core/models/api.models';
import { DynamicTableQuery } from '../../shared/components/dynamic-table/dynamic-table.models';
import { DynamicFormOption } from '../../shared/components/dynamic-form/dynamic-form.models';
import { CompanyProfile } from '../../core/services/company-profile.service';
import { AuthSession } from '../../core/auth/auth.models';

export interface AdminRecord extends Record<string, unknown> {
  id: number;
}
export interface DatabaseBackupHistoryRecord {
  id: number;
  userName: string | null;
  occurredAt: string;
  fileName: string;
  ipAddress: string | null;
  correlationId: string | null;
}
export interface PasswordResetRequestRecord {
  id: number;
  userId: number;
  userName: string | null;
  email: string | null;
  requestedAt: string;
  status: string;
}
@Injectable({ providedIn: 'root' })
export class AdministrationService {
  private readonly api = inject(ApiService);
  list = (resource: string, query: DynamicTableQuery): Observable<PageResponse<AdminRecord>> => {
    return this.api.get<PageResponse<AdminRecord>>(`administration/${resource}`, {
      page: query.page,
      pageSize: query.pageSize,
      search: query.search,
      sortBy: query.sortBy,
      sortDirection: query.sortDirection,
      ...Object.fromEntries(
        Object.entries(query.filters ?? {}).map(([key, value]) => [`filter[${key}]`, value]),
      ),
    });
  };
  create = (resource: string, value: Record<string, unknown>): Observable<AdminRecord> => {
    return this.api.post<AdminRecord, Record<string, unknown>>(`administration/${resource}`, value);
  };
  update = (
    resource: string,
    id: number,
    value: Record<string, unknown>,
  ): Observable<AdminRecord> => {
    return this.api.put<AdminRecord, Record<string, unknown>>(
      `administration/${resource}/${id}`,
      value,
    );
  };
  delete = (resource: string, id: number): Observable<void> => {
    return this.api.delete<void>(`administration/${resource}/${id}`);
  };
  profile = (): Observable<AdminRecord> => {
    return this.api.get<AdminRecord>('auth/profile');
  };
  companyProfile = (): Observable<CompanyProfile> => {
    return this.api.get<CompanyProfile>('company-profile');
  };
  options = (resource: string): Observable<readonly DynamicFormOption[]> => {
    return this.api.get<readonly DynamicFormOption[]>(resource);
  };
  updateProfile = (value: Record<string, unknown>): Observable<AdminRecord> => {
    return this.api.put<AdminRecord, Record<string, unknown>>('auth/profile', value);
  };
  updateCompanyProfile = (value: CompanyProfile): Observable<CompanyProfile> => {
    return this.api.put<CompanyProfile, CompanyProfile>('company-profile', value);
  };
  changePassword = (value: {
    currentPassword: string;
    newPassword: string;
  }): Observable<AuthSession> => {
    return this.api.post<AuthSession, typeof value>('auth/change-password', value);
  };
  downloadDatabaseBackup = (): Observable<Blob> => {
    return this.api.getBlob('administration/database-backup');
  };
  downloadDatabaseRestoreScript = (): Observable<Blob> => {
    return this.api.getBlob('administration/database-backup/restore-script');
  };
  databaseBackupHistory = (
    query: DynamicTableQuery,
  ): Observable<PageResponse<DatabaseBackupHistoryRecord>> => {
    return this.api.get<PageResponse<DatabaseBackupHistoryRecord>>(
      'administration/database-backup/history',
      {
        page: query.page,
        pageSize: query.pageSize,
      },
    );
  };
  passwordResetRequests = (): Observable<readonly PasswordResetRequestRecord[]> =>
    this.api.get<readonly PasswordResetRequestRecord[]>('auth/password-reset-requests');
  resetUserPassword = (userId: number): Observable<{ defaultPassword: string }> =>
    this.api.post<{ defaultPassword: string }, Record<string, never>>(
      `auth/password-reset/${userId}`,
      {},
    );
}
