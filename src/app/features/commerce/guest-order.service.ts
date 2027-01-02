import { Injectable, inject, signal } from '@angular/core';
import { Observable, finalize, shareReplay, tap } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { PageResponse } from '../../core/models/api.models';
import {
  CreateGuestOrderRequest,
  GuestOrder,
  GuestOrderReceipt,
  StorefrontProduct,
} from './guest-order.models';

@Injectable({ providedIn: 'root' })
export class GuestOrderService {
  private readonly api = inject(ApiService);
  private pendingCountRequest?: Observable<number>;
  readonly pendingCount = signal(0);

  products = (
    page: number,
    pageSize: number,
    search: string,
  ): Observable<PageResponse<StorefrontProduct>> => {
    return this.api.get<PageResponse<StorefrontProduct>>('storefront/products', {
      page,
      pageSize,
      search,
    });
  };

  submit = (request: CreateGuestOrderRequest): Observable<GuestOrderReceipt> => {
    return this.api.post<GuestOrderReceipt, CreateGuestOrderRequest>('storefront/orders', request);
  };

  list = (page: number, pageSize: number): Observable<PageResponse<GuestOrder>> => {
    return this.api.get<PageResponse<GuestOrder>>('guest-orders', { page, pageSize }, true);
  };

  refreshPendingCount = (): Observable<number> => {
    if (this.pendingCountRequest) return this.pendingCountRequest;

    this.pendingCountRequest = this.api
      .get<number>('guest-orders/pending-count', undefined, true)
      .pipe(
        tap((count) => this.pendingCount.set(count)),
        finalize(() => (this.pendingCountRequest = undefined)),
        shareReplay({ bufferSize: 1, refCount: false }),
      );
    return this.pendingCountRequest;
  };

  review = (id: number): Observable<void> => {
    return this.api.post<void, Record<string, never>>(`guest-orders/${id}/review`, {});
  };
}
