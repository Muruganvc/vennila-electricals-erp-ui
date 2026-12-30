import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { DynamicTableQuery } from '../../shared/components/dynamic-table/dynamic-table.models';
import {
  PurchaseInvoice,
  PurchaseInvoicePage,
  PurchaseInvoiceRequest,
  PurchasePaymentRequest,
  PurchaseReturnRequest,
} from './purchase.models';

@Injectable({ providedIn: 'root' })
export class PurchaseService {
  private readonly api = inject(ApiService);
  list = (query: DynamicTableQuery): Observable<PurchaseInvoicePage> => {
    return this.api.get<PurchaseInvoicePage>('purchases', {
      page: query.page,
      pageSize: query.pageSize,
      sortBy: query.sortBy,
      sortDirection: query.sortDirection,
      search: query.search,
    });
  };
  create = (request: PurchaseInvoiceRequest): Observable<PurchaseInvoice> => {
    return this.api.post<PurchaseInvoice, PurchaseInvoiceRequest>('purchases', request);
  };
  returnItems = (request: PurchaseReturnRequest): Observable<void> => {
    return this.api.post<void, PurchaseReturnRequest>('purchase-returns', request);
  };
  recordPayment = (request: PurchasePaymentRequest): Observable<void> => {
    return this.api.post<void, PurchasePaymentRequest>('supplier-payments', request);
  };
}
