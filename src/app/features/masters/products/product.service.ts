import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { DynamicFormOption } from '../../../shared/components/dynamic-form/dynamic-form.models';
import { DynamicTableQuery } from '../../../shared/components/dynamic-table/dynamic-table.models';
import { Product, ProductPage, ProductRequest } from './product.models';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly api = inject(ApiService);

  list = (query: DynamicTableQuery): Observable<ProductPage> => {
    return this.api.get<ProductPage>('products', {
      page: query.page,
      pageSize: query.pageSize,
      sortBy: query.sortBy,
      sortDirection: query.sortDirection,
      search: query.search,
      ...Object.fromEntries(Object.entries(query.filters ?? {}).map(([key, value]) => [`filter[${key}]`, value])),
    });
  };

  create = (request: ProductRequest, image?: File | null): Observable<Product> => { return this.api.post<Product, ProductRequest | FormData>('products', this.body(request, image)); };
  update = (id: number, request: ProductRequest, image?: File | null): Observable<Product> => { return this.api.put<Product, ProductRequest | FormData>(`products/${id}`, this.body(request, image)); };
  delete = (id: number): Observable<void> => { return this.api.delete<void>(`products/${id}`); };

  options = (kind: 'categories' | 'brands' | 'units'): Observable<readonly DynamicFormOption[]> => {
    return this.api.get<readonly DynamicFormOption[]>(`lookups/${kind}`);
  };

  categoriesForBrand = (brandId: number): Observable<readonly DynamicFormOption[]> => {
    return this.api.get<readonly DynamicFormOption[]>(`lookups/brands/${brandId}/categories`);
  };

  private body = (request: ProductRequest, image?: File | null): ProductRequest | FormData => {
    if (!image) return request;
    const formData = new FormData();
    for (const [key, value] of Object.entries(request)) {
      if (value !== null && value !== undefined) formData.append(key, String(value));
    }
    formData.append('productImage', image, image.name);
    return formData;
  };
}
