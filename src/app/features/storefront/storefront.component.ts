import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { GuestOrderService } from '../commerce/guest-order.service';
import { GuestOrderReceipt, StorefrontProduct } from '../commerce/guest-order.models';
import { isTenDigitPhoneNumber, sanitizePhoneNumber } from '../../shared/utils/phone-number';
import { PhoneDigitsOnlyDirective } from '../../shared/directives/phone-digits-only.directive';

interface CartItem {
  product: StorefrontProduct;
  quantity: number;
}

@Component({
  selector: 'app-storefront',
  standalone: true,
  imports: [FormsModule, MatButtonModule, MatIconModule, PhoneDigitsOnlyDirective, RouterLink],
  templateUrl: './storefront.component.html',
  styleUrl: './storefront.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StorefrontComponent {
  readonly products = signal<readonly StorefrontProduct[]>([]);
  readonly cart = signal<readonly CartItem[]>([]);
  readonly loading = signal(true);
  readonly submitting = signal(false);
  readonly catalogError = signal<string | null>(null);
  readonly orderError = signal<string | null>(null);
  readonly receipt = signal<GuestOrderReceipt | null>(null);
  readonly page = signal(1);
  readonly pageSize = 24;
  readonly totalCount = signal(0);
  readonly searchText = signal('');
  readonly year = new Date().getFullYear();
  readonly orderTotal = computed(() =>
    this.cart().reduce(
      (total, item) =>
        total + item.quantity * item.product.sellingPrice * (1 + item.product.gstPercentage / 100),
      0,
    ),
  );
  readonly apiBaseUrl = environment.apiBaseUrl;

  customerName = '';
  customerPhone = '';
  quantities: Record<number, number> = {};

  private readonly guestOrders = inject(GuestOrderService);

  constructor() {
    this.loadProducts(true);
  }

  search = (event: Event): void => {
    event.preventDefault();
    this.loadProducts(true);
  };

  setSearchText = (event: Event): void => {
    this.searchText.set((event.target as HTMLInputElement).value);
  };

  customerPhoneChanged = (value: string): void => {
    this.customerPhone = sanitizePhoneNumber(value);
  };

  loadMore = (): void => {
    if (this.products().length < this.totalCount() && !this.loading()) this.loadProducts(false);
  };

  retryCatalog = (): void => {
    this.loadProducts(true);
  };

  quantity = (productId: number): number => {
    return this.quantities[productId] ?? 1;
  };

  setQuantity = (productId: number, event: Event): void => {
    const value = Number((event.target as HTMLInputElement).value);
    this.quantities = { ...this.quantities, [productId]: Number.isFinite(value) ? value : 0 };
  };

  addToCart = (product: StorefrontProduct): void => {
    if (!product.isAvailable) return;
    const quantity = this.quantity(product.id);
    const items = this.cart();
    const existing = items.findIndex((item) => item.product.id === product.id);
    if (!Number.isFinite(quantity) || quantity <= 0 || quantity > 10000) {
      this.orderError.set('Enter a quantity between 0 and 10,000.');
      return;
    }
    if (existing < 0 && items.length >= 20) {
      this.orderError.set('An order can contain up to 20 different products.');
      return;
    }
    this.orderError.set(null);
    this.cart.update((items) => {
      if (existing < 0) return [...items, { product, quantity }];
      return items.map((item, index) => (index === existing ? { product, quantity } : item));
    });
  };

  removeFromCart = (productId: number): void => {
    this.cart.update((items) => items.filter((item) => item.product.id !== productId));
  };

  submitOrder = (): void => {
    const lines = this.cart().map((item) => ({
      productId: item.product.id,
      quantity: item.quantity,
    }));
    const customerPhone = this.customerPhone.trim();
    if (lines.length === 0 || !this.customerName.trim() || !customerPhone) {
      this.orderError.set('Add at least one product and enter your name and phone number.');
      return;
    }
    if (!isTenDigitPhoneNumber(customerPhone)) {
      this.orderError.set('Enter a 10-digit phone number.');
      return;
    }
    this.submitting.set(true);
    this.orderError.set(null);
    this.guestOrders
      .submit({
        customerName: this.customerName.trim(),
        customerPhone,
        lines,
      })
      .subscribe({
        next: (receipt) => {
          this.receipt.set(receipt);
          this.cart.set([]);
          this.quantities = {};
          this.submitting.set(false);
        },
        error: (error: unknown) => {
          this.orderError.set(this.errorMessage(error));
          this.submitting.set(false);
        },
      });
  };

  formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(value);
  };

  imageUrl = (product: StorefrontProduct): string | null => {
    return product.imageUrl ? `${this.apiBaseUrl}${product.imageUrl}` : null;
  };

  private loadProducts = (reset: boolean): void => {
    const requestedPage = reset ? 1 : this.page() + 1;
    if (reset) {
      this.products.set([]);
      this.page.set(1);
      this.totalCount.set(0);
    }
    this.loading.set(true);
    this.catalogError.set(null);
    this.guestOrders.products(requestedPage, this.pageSize, this.searchText().trim()).subscribe({
      next: (result) => {
        this.products.update((items) => (reset ? result.items : [...items, ...result.items]));
        this.page.set(result.page);
        this.totalCount.set(result.totalCount);
        this.loading.set(false);
      },
      error: () => {
        this.catalogError.set('Products could not be loaded. Check the connection and try again.');
        this.loading.set(false);
      },
    });
  };

  private errorMessage = (error: unknown): string => {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 429)
        return 'Too many order requests. Please wait a minute and try again.';
      if (error.status === 0) return 'The store is temporarily unavailable. Please try again.';
      const payload: unknown = error.error;
      if (typeof payload === 'object' && payload !== null) {
        if ('detail' in payload && typeof payload.detail === 'string') return payload.detail;
        if ('errors' in payload && typeof payload.errors === 'object' && payload.errors !== null) {
          const messages = Object.values(payload.errors).find(
            (value) => Array.isArray(value) && typeof value[0] === 'string',
          );
          if (Array.isArray(messages)) return messages[0];
        }
      }
    }
    return 'Your order could not be submitted. Please try again.';
  };
}
