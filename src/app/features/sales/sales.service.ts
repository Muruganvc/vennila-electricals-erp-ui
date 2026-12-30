import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { DynamicTableQuery } from '../../shared/components/dynamic-table/dynamic-table.models';
import {
  SalesInvoice,
  SalesInvoicePage,
  SalesInvoiceRequest,
  SalesPaymentRequest,
  SalesReturnRequest,
} from './sales.models';

@Injectable({ providedIn: 'root' })
export class SalesService {
  private readonly api = inject(ApiService);
  list = (query: DynamicTableQuery): Observable<SalesInvoicePage> => {
    return this.api.get<SalesInvoicePage>('sales', {
      page: query.page,
      pageSize: query.pageSize,
      sortBy: query.sortBy,
      sortDirection: query.sortDirection,
      search: query.search,
    });
  };
  create = (request: SalesInvoiceRequest): Observable<SalesInvoice> => {
    return this.api.post<SalesInvoice, SalesInvoiceRequest>('sales', request);
  };
  returnItems = (request: SalesReturnRequest): Observable<void> => {
    return this.api.post<void, SalesReturnRequest>('sales-returns', request);
  };
  recordPayment = (request: SalesPaymentRequest): Observable<void> => {
    return this.api.post<void, SalesPaymentRequest>('customer-payments', request);
  };
}
