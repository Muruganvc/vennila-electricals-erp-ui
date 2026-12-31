import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { DynamicFormComponent } from '../../shared/components/dynamic-form/dynamic-form.component';
import { DynamicFormField } from '../../shared/components/dynamic-form/dynamic-form.models';
import { DynamicTableComponent } from '../../shared/components/dynamic-table/dynamic-table.component';
import {
  DynamicTableColumn,
  DynamicTableQuery,
} from '../../shared/components/dynamic-table/dynamic-table.models';
import { InventoryService } from './inventory.service';

type InventoryRow = Record<string, unknown> & { id?: number };

const TITLES: Record<string, string> = {
  'current-stock': 'Current stock',
  'low-stock': 'Low stock products',
  'maximum-stock': 'Maximum stock alerts',
  'out-of-stock': 'Out-of-stock products',
  'stock-movement': 'Stock movement history',
  'stock-entry': 'Stock entry',
  'stock-adjustment': 'Stock adjustment',
  'stock-transfer': 'Stock transfer',
};

@Component({
  selector: 'app-inventory-page',
  standalone: true,
  imports: [
    DynamicFormComponent,
    DynamicTableComponent,
    MatButtonModule,
    MatIconModule,
    RouterLink,
  ],
  templateUrl: './inventory-page.component.html',
  styleUrl: './inventory-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InventoryPageComponent {
  readonly feature = signal('current-stock');
  readonly title = computed(() => TITLES[this.feature()] ?? 'Inventory');
  readonly isAction = computed(() =>
    ['stock-entry', 'stock-adjustment', 'stock-transfer'].includes(this.feature()),
  );
  readonly records = signal<readonly InventoryRow[]>([]);
  readonly totalCount = signal(0);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly saving = signal(false);
  readonly selectedProductStock = signal<number | null>(null);
  readonly loadingSelectedStock = signal(false);
  readonly formResetRequest = signal(0);
  readonly fields = signal<readonly DynamicFormField[]>([]);
  readonly columns = signal<readonly DynamicTableColumn<InventoryRow>[]>([]);
  readonly permissions = computed(() =>
    this.feature() === 'stock-transfer'
      ? 'inventory.transfer'
      : this.isAction()
        ? 'inventory.adjust'
        : 'inventory.read',
  );
  readonly canSubmit = computed(() => this.auth.hasPermission(this.permissions()));
  private query: DynamicTableQuery = { page: 1, pageSize: 25 };
  private loadedStockProductId: number | null = null;

  private readonly route = inject(ActivatedRoute);
  private readonly inventory = inject(InventoryService);
  private readonly auth = inject(AuthService);
  private readonly notifications = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.feature.set(params.get('feature') ?? 'current-stock');
      this.formResetRequest.update((value) => value + 1);
      this.selectedProductStock.set(null);
      this.loadedStockProductId = null;
      this.loadingSelectedStock.set(false);
      this.records.set([]);
      this.configurePage();
      if (!this.isAction()) this.load({ page: 1, pageSize: 25 });
    });
  }

  load = (query: DynamicTableQuery = this.query): void => {
    this.query = query;
    if (!query.suppressLoading) this.loading.set(true);
    this.error.set(null);
    if (this.feature() === 'stock-movement') {
      this.inventory
        .movements(query)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (page) => {
            this.records.set(page.items.map((item) => ({ ...item, id: item.id })));
            this.totalCount.set(page.totalCount);
            this.loading.set(false);
          },
          error: () => {
            this.error.set('Inventory data could not be loaded. Try again later.');
            this.loading.set(false);
          },
        });
    } else {
      const alert =
        this.feature() === 'low-stock'
          ? 'low'
          : this.feature() === 'maximum-stock'
            ? 'maximum'
            : this.feature() === 'out-of-stock'
              ? 'out-of-stock'
              : undefined;
      this.inventory
        .currentStock(query, alert)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (page) => {
            this.records.set(page.items.map((item) => ({ ...item, id: item.productId })));
            this.totalCount.set(page.totalCount);
            this.loading.set(false);
          },
          error: () => {
            this.error.set('Inventory data could not be loaded. Try again later.');
            this.loading.set(false);
          },
        });
    }
  };

  save = (value: Record<string, unknown>): void => {
    if (!this.canSubmit() || this.saving()) return;
    this.saving.set(true);
    const request =
      this.feature() === 'stock-transfer'
        ? this.inventory.transferStock({
            productId: Number(value['productId']),
            fromLocationId: Number(value['fromLocationId']),
            toLocationId: Number(value['toLocationId']),
            quantity: Number(value['quantity']),
            note: String(value['note'] ?? ''),
          })
        : this.inventory.adjustStock({
            productId: Number(value['productId']),
            quantityDelta:
              this.feature() === 'stock-entry'
                ? Math.abs(Number(value['quantity']))
                : Number(value['quantityDelta']),
            reason: String(
              value['reason'] ??
                (this.feature() === 'stock-entry'
                  ? 'Opening / manual stock entry'
                  : 'Stock adjustment'),
            ),
          });
    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.notifications.success(
          this.feature() === 'stock-transfer'
            ? 'Stock transfer completed and recorded.'
            : 'Stock movement recorded.',
        );
        this.selectedProductStock.set(null);
        this.loadedStockProductId = null;
        this.formResetRequest.update((value) => value + 1);
        this.saving.set(false);
      },
      error: () => {
        this.notifications.error(
          'The stock operation was rejected. Verify available stock and permissions.',
        );
        this.saving.set(false);
      },
    });
  };

  handleFormValueChange = (value: Record<string, unknown>): void => {
    const rawProductId = value['productId'];
    const productId =
      typeof rawProductId === 'number'
        ? rawProductId
        : typeof rawProductId === 'string' && /^\d+$/.test(rawProductId.trim())
          ? Number(rawProductId)
          : null;
    if (this.loadedStockProductId === productId) return;
    this.loadedStockProductId = productId;
    if (productId === null) {
      this.selectedProductStock.set(null);
      return;
    }
    this.loadingSelectedStock.set(true);
    this.inventory
      .currentStock({ page: 1, pageSize: 1 }, undefined, productId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (page) => {
          const item = page.items[0];
          this.selectedProductStock.set(item ? Number(item.currentStock ?? 0) : null);
          this.loadingSelectedStock.set(false);
        },
        error: () => {
          this.selectedProductStock.set(null);
          this.loadingSelectedStock.set(false);
        },
      });
  };

  initialValue = (): Record<string, unknown> => {
    return { quantity: 1, quantityDelta: 0 };
  };

  private configurePage = (): void => {
    if (this.isAction()) {
      const productField: DynamicFormField = {
        name: 'productId',
        label: 'Product',
        type: 'autocomplete',
        required: true,
        searchable: true,
        row: 1,
        columns: 2,
        columnSpan: 1,
        options$: this.inventory.options('products'),
      };
      if (this.feature() === 'stock-transfer') {
        this.fields.set([
          productField,
          {
            name: 'fromLocationId',
            label: 'From location',
            type: 'select',
            required: true,
            row: 1,
            columns: 2,
            columnSpan: 1,
            options$: this.inventory.options('stock-locations'),
          },
          {
            name: 'toLocationId',
            label: 'To location',
            type: 'select',
            required: true,
            row: 2,
            columns: 2,
            columnSpan: 1,
            options$: this.inventory.options('stock-locations'),
          },
          {
            name: 'quantity',
            label: 'Quantity',
            type: 'number',
            required: true,
            row: 2,
            columns: 2,
            columnSpan: 1,
            validators: [Validators.min(0.001)],
          },
          {
            name: 'note',
            label: 'Transfer note',
            type: 'textarea',
            row: 3,
            columns: 1,
            columnSpan: 1,
          },
        ]);
      } else {
        this.fields.set([
          productField,
          {
            name: this.feature() === 'stock-entry' ? 'quantity' : 'quantityDelta',
            label: this.feature() === 'stock-entry' ? 'Quantity in' : 'Quantity change (+/-)',
            type: 'number',
            required: true,
            row: 1,
            columns: 2,
            columnSpan: 1,
            validators:
              this.feature() === 'stock-entry'
                ? [Validators.min(0.001)]
                : [Validators.required, Validators.min(-1000000000), Validators.max(1000000000)],
          },
          {
            name: 'reason',
            label: 'Reason / reference',
            type: 'textarea',
            required: true,
            row: 2,
            columns: 1,
            columnSpan: 1,
            validators: [Validators.maxLength(300)],
          },
        ]);
      }
      this.columns.set([]);
      return;
    }
    const stockColumns: DynamicTableColumn<InventoryRow>[] = [
      { key: 'productCode', label: 'Product code', sortable: true, filterable: true },
      { key: 'productName', label: 'Product', sortable: true, filterable: true },
      { key: 'categoryName', label: 'Category', sortable: true },
      { key: 'unitName', label: 'Unit' },
      { key: 'currentStock', label: 'On hand', type: 'number', sortable: true },
      { key: 'minimumStock', label: 'Min. stock', type: 'number', sortable: true },
      { key: 'maximumStock', label: 'Max. stock', type: 'number' },
      { key: 'stockValue', label: 'Stock value', type: 'currency', sortable: true },
    ];
    const movementColumns: DynamicTableColumn<InventoryRow>[] = [
      { key: 'occurredAt', label: 'Date / time', type: 'date', sortable: true },
      { key: 'productName', label: 'Product', sortable: true, filterable: true },
      { key: 'movementType', label: 'Movement', type: 'status', sortable: true },
      { key: 'quantityIn', label: 'In', type: 'number' },
      { key: 'quantityOut', label: 'Out', type: 'number' },
      { key: 'balanceAfter', label: 'Balance', type: 'number' },
      { key: 'reference', label: 'Reference' },
    ];
    this.columns.set(this.feature() === 'stock-movement' ? movementColumns : stockColumns);
  };
}
