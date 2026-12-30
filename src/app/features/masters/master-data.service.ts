import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { PageResponse } from '../../core/models/api.models';
import { DynamicTableQuery } from '../../shared/components/dynamic-table/dynamic-table.models';
import { DynamicFormOption } from '../../shared/components/dynamic-form/dynamic-form.models';
import { MasterRecord } from './master-data.models';

@Injectable({ providedIn: 'root' })
export class MasterDataService {
  private readonly api = inject(ApiService);

  list = (endpoint: string, query: DynamicTableQuery): Observable<PageResponse<MasterRecord>> => {
    return this.api.get<PageResponse<MasterRecord>>(endpoint, {
      page: query.page,
      pageSize: query.pageSize,
      sortBy: query.sortBy,
      sortDirection: query.sortDirection,
      search: query.search,
      ...Object.fromEntries(
        Object.entries(query.filters ?? {}).map(([key, value]) => [`filter[${key}]`, value]),
      ),
    });
  };

  create = (endpoint: string, value: Record<string, unknown>): Observable<MasterRecord> => {
    return this.api.post<MasterRecord, Record<string, unknown>>(endpoint, value);
  };
  update = (
    endpoint: string,
    id: number,
    value: Record<string, unknown>,
  ): Observable<MasterRecord> => {
    return this.api.put<MasterRecord, Record<string, unknown>>(`${endpoint}/${id}`, value);
  };
  delete = (endpoint: string, id: number): Observable<void> => {
    return this.api.delete<void>(`${endpoint}/${id}`);
  };
  options = (
    endpoint: string,
    params?: Record<string, string | number | boolean | null | undefined>,
  ): Observable<readonly DynamicFormOption[]> => {
    return this.api.get<readonly DynamicFormOption[]>(endpoint, params);
  };
}
