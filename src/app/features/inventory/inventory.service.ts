import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { DynamicTableQuery } from '../../shared/components/dynamic-table/dynamic-table.models';
import { DynamicFormOption } from '../../shared/components/dynamic-form/dynamic-form.models';
import { StockAdjustmentRequest, StockMovementPage, StockPage, StockTransferRequest } from './inventory.models';

@Injectable({ providedIn: 'root' })
export class InventoryService {
  private readonly api = inject(ApiService);

  currentStock = (query: DynamicTableQuery, alert?: 'low' | 'maximum' | 'out-of-stock'): Observable<StockPage> => { return this.api.get<StockPage>('inventory/stock', { ...this.queryParams(query), alert }); };
  movements = (query: DynamicTableQuery, productId?: string): Observable<StockMovementPage> => { return this.api.get<StockMovementPage>('inventory/movements', { ...this.queryParams(query), productId }); };
  adjustStock = (request: StockAdjustmentRequest): Observable<void> => { return this.api.post<void, StockAdjustmentRequest>('inventory/adjustments', request); };
  transferStock = (request: StockTransferRequest): Observable<void> => { return this.api.post<void, StockTransferRequest>('inventory/transfers', request); };
  options = (resource: 'products' | 'stock-locations'): Observable<readonly DynamicFormOption[]> => { return this.api.get<readonly DynamicFormOption[]>(`lookups/${resource}`); };

  private queryParams = (query: DynamicTableQuery): Record<string, string | number | undefined> => {
    return { page: query.page, pageSize: query.pageSize, sortBy: query.sortBy, sortDirection: query.sortDirection, search: query.search, ...Object.fromEntries(Object.entries(query.filters ?? {}).map(([key, value]) => [`filter[${key}]`, value])) };
  };
}
