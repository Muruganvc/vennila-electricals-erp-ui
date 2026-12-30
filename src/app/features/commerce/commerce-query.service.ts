import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { PageResponse } from '../../core/models/api.models';
import { DynamicFormOption } from '../../shared/components/dynamic-form/dynamic-form.models';
import { DynamicTableQuery } from '../../shared/components/dynamic-table/dynamic-table.models';

@Injectable({ providedIn: 'root' })
export class CommerceQueryService {
  private readonly api = inject(ApiService);

  list = <T extends object & { id: number }>(
    resource: string,
    query: DynamicTableQuery,
  ): Observable<PageResponse<T>> => {
    return this.api.get<PageResponse<T>>(resource, {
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

  options = <T extends DynamicFormOption = DynamicFormOption>(
    resource: string,
    params?: Record<string, string | number | boolean | null | undefined>,
  ): Observable<readonly T[]> => {
    return this.api.get<readonly T[]>(resource, params);
  };

  invoice = <T>(resource: string, id: number): Observable<T> => {
    return this.api.get<T>(`${resource}/${id}`);
  };

  paymentHistory = <T>(resource: string, invoiceId: number): Observable<T> => {
    return this.api.get<T>(`${resource}/invoices/${invoiceId}/history`);
  };

  byBarcode = <T>(code: string): Observable<T> => {
    return this.api.get<T>('products/by-barcode', { code });
  };
}
