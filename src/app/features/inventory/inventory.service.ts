import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of, switchMap } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { PageResponse } from '../../core/models/api.models';
import { DynamicTableQuery } from '../../shared/components/dynamic-table/dynamic-table.models';
import { DynamicFormOption } from '../../shared/components/dynamic-form/dynamic-form.models';
import {
  StockAdjustmentRequest,
  StockMovementPage,
  StockPage,
  StockTransferRequest,
} from './inventory.models';

interface InventoryProductOption extends DynamicFormOption {
  brandName?: string;
  companyName?: string;
}

interface InventoryProductCatalogRecord {
  id: number;
  brandName?: string;
  companyName?: string;
}

@Injectable({ providedIn: 'root' })
export class InventoryService {
  private readonly api = inject(ApiService);

  currentStock = (
    query: DynamicTableQuery,
    alert?: 'low' | 'maximum' | 'out-of-stock',
    productId?: number,
  ): Observable<StockPage> => {
    return this.api.get<StockPage>('inventory/stock', {
      ...this.queryParams(query),
      alert,
      productId,
    });
  };
  movements = (query: DynamicTableQuery, productId?: string): Observable<StockMovementPage> => {
    return this.api.get<StockMovementPage>('inventory/movements', {
      ...this.queryParams(query),
      productId,
    });
  };
  adjustStock = (request: StockAdjustmentRequest): Observable<void> => {
    return this.api.post<void, StockAdjustmentRequest>('inventory/adjustments', request);
  };
  transferStock = (request: StockTransferRequest): Observable<void> => {
    return this.api.post<void, StockTransferRequest>('inventory/transfers', request);
  };
  options = (
    resource: 'products' | 'stock-locations',
  ): Observable<readonly DynamicFormOption[]> => {
    return this.api
      .get<readonly (DynamicFormOption | InventoryProductOption)[]>(`lookups/${resource}`)
      .pipe(
        switchMap((options) =>
          resource !== 'products'
            ? of(options)
            : this.api
                .get<PageResponse<InventoryProductCatalogRecord>>('products', {
                  page: 1,
                  pageSize: 200,
                })
                .pipe(
                  map((page) => {
                    const products = new Map(page.items.map((product) => [product.id, product]));
                    return options.map((option) => {
                      const product = products.get(Number(option.value));
                      return this.withProductBrand({
                        ...option,
                        brandName:
                          (option as InventoryProductOption).brandName ?? product?.brandName,
                        companyName:
                          (option as InventoryProductOption).companyName ?? product?.companyName,
                      } as InventoryProductOption);
                    });
                  }),
                  catchError(() =>
                    of(
                      options.map((option) =>
                        this.withProductBrand(option as InventoryProductOption),
                      ),
                    ),
                  ),
                ),
        ),
      );
  };

  private withProductBrand = (option: InventoryProductOption): DynamicFormOption => {
    const label = option.label?.trim() ?? '';
    const brand = option.brandName?.trim();
    const company = option.companyName?.trim();
    const brandLabel = brand || company;
    if (!brandLabel || label.toLocaleLowerCase().includes(brandLabel.toLocaleLowerCase()))
      return option;
    return { ...option, label: `${label} - ${brandLabel}` };
  };

  private queryParams = (query: DynamicTableQuery): Record<string, string | number | undefined> => {
    return {
      page: query.page,
      pageSize: query.pageSize,
      sortBy: query.sortBy,
      sortDirection: query.sortDirection,
      search: query.search,
      ...Object.fromEntries(
        Object.entries(query.filters ?? {}).map(([key, value]) => [`filter[${key}]`, value]),
      ),
    };
  };
}
