import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ConfirmationService } from '../../../shared/services/confirmation.service';
import { NotificationService } from '../../../core/services/notification.service';
import { AuthService } from '../../../core/auth/auth.service';
import { DynamicFormComponent } from '../../../shared/components/dynamic-form/dynamic-form.component';
import { DynamicFormField } from '../../../shared/components/dynamic-form/dynamic-form.models';
import { DynamicTableComponent } from '../../../shared/components/dynamic-table/dynamic-table.component';
import { DynamicTableAction, DynamicTableColumn, DynamicTableQuery, RowAction } from '../../../shared/components/dynamic-table/dynamic-table.models';
import { Product, ProductRequest } from './product.models';
import { ProductService } from './product.service';

@Component({
  selector: 'app-products-page',
  standalone: true,
  imports: [DynamicFormComponent, DynamicTableComponent, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './products-page.component.html',
  styleUrl: './products-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductsPageComponent {
  readonly products = signal<readonly Product[]>([]);
  readonly totalCount = signal(0);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly formOpen = signal(false);
  readonly formMode = signal<'add' | 'edit'>('add');
  readonly readonlyMode = signal(false);
  readonly selectedProduct = signal<Product | null>(null);
  readonly formFields = computed(() => {
    const editing = this.selectedProduct() !== null;
    return this.baseFormFields.map((field) => field.name === 'openingStock'
      ? { ...field, label: editing ? 'Opening stock (new products only)' : 'Opening stock', disabled: editing }
      : field);
  });
  readonly rowActions = computed<readonly RowAction[]>(() => [
    'view',
    ...(this.auth.hasPermission('products.update') ? ['edit' as const] : []),
    ...(this.auth.hasPermission('products.delete') ? ['delete' as const] : []),
  ]);
  readonly canCreate = computed(() => this.auth.hasPermission('products.create'));
  readonly columns: readonly DynamicTableColumn<Product>[] = [
    { key: 'productCode', label: 'Product code', sortable: true, filterable: true },
    { key: 'productName', label: 'Product name', sortable: true, filterable: true },
    { key: 'categoryName', label: 'Category', sortable: true, filterable: true },
    { key: 'brandName', label: 'Brand', sortable: true, filterable: true },
    { key: 'purchasePrice', label: 'Purchase price', type: 'currency', sortable: true },
    { key: 'sellingPrice', label: 'Selling price', type: 'currency', sortable: true },
    { key: 'currentStock', label: 'Stock', type: 'number', sortable: true },
    { key: 'status', label: 'Status', type: 'status', filterable: true },
  ];
  private readonly baseFormFields: readonly DynamicFormField[];
  private query: DynamicTableQuery = { page: 1, pageSize: 10 };

  private readonly productService = inject(ProductService);
  private readonly auth = inject(AuthService);
  private readonly confirmation = inject(ConfirmationService);
  private readonly notifications = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.baseFormFields = [
      { name: 'productCode', label: 'Product code', type: 'text', required: true, row: 1, columns: 2, columnSpan: 1, validators: [Validators.maxLength(32)] },
      { name: 'productName', label: 'Product name', type: 'text', required: true, row: 1, columns: 2, columnSpan: 1, validators: [Validators.maxLength(120)] },
      { name: 'categoryId', label: 'Category', type: 'select', required: true, row: 2, columns: 3, columnSpan: 1, options$: this.productService.options('categories') },
      { name: 'brandId', label: 'Brand / company', type: 'select', row: 2, columns: 3, columnSpan: 1, options$: this.productService.options('brands') },
      { name: 'unitId', label: 'Unit', type: 'select', required: true, row: 2, columns: 3, columnSpan: 1, options$: this.productService.options('units') },
      { name: 'barcode', label: 'Barcode', type: 'text', row: 3, columns: 3, columnSpan: 1 },
      { name: 'hsnCode', label: 'HSN code', type: 'text', row: 3, columns: 3, columnSpan: 1 },
      { name: 'gstPercentage', label: 'GST %', type: 'number', required: true, row: 3, columns: 3, columnSpan: 1, validators: [Validators.min(0), Validators.max(100)] },
      { name: 'mrp', label: 'MRP', type: 'number', required: true, row: 4, columns: 3, columnSpan: 1, validators: [Validators.min(0)] },
      { name: 'purchasePrice', label: 'Purchase price', type: 'number', required: true, row: 4, columns: 3, columnSpan: 1, validators: [Validators.min(0)] },
      { name: 'sellingPrice', label: 'Selling price', type: 'number', required: true, row: 4, columns: 3, columnSpan: 1, validators: [Validators.min(0)] },
      { name: 'wholesalePrice', label: 'Wholesale price', type: 'number', row: 5, columns: 3, columnSpan: 1, validators: [Validators.min(0)] },
      { name: 'openingStock', label: 'Opening stock', type: 'number', row: 5, columns: 3, columnSpan: 1, validators: [Validators.min(0)] },
      { name: 'minimumStock', label: 'Minimum stock', type: 'number', row: 5, columns: 3, columnSpan: 1, validators: [Validators.min(0)] },
      { name: 'maximumStock', label: 'Maximum stock', type: 'number', row: 6, columns: 2, columnSpan: 1, validators: [Validators.min(0)] },
      { name: 'rackLocation', label: 'Rack / shelf location', type: 'text', row: 6, columns: 2, columnSpan: 1 },
      { name: 'description', label: 'Description', type: 'textarea', row: 7, columns: 1, columnSpan: 1, rows: 3 },
      { name: 'status', label: 'Active', type: 'checkbox', row: 8, columns: 1, columnSpan: 1, defaultValue: true },
      // { name: 'productImage', label: 'Product image', type: 'file', row: 9, columns: 1, columnSpan: 1, accept: 'image/*' },
    ];
    this.load(this.query);
  }

  load = (query: DynamicTableQuery = this.query): void => {
    this.query = query;
    this.loading.set(true);
    this.error.set(null);
    this.productService.list(query).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (page) => { this.products.set(page.items); this.totalCount.set(page.totalCount); this.loading.set(false); },
      error: () => { this.error.set('Product records could not be loaded. Try again later.'); this.loading.set(false); },
    });
  };

  openCreate = (): void => {
    if (!this.canCreate()) return;
    this.selectedProduct.set(null);
    this.formMode.set('add');
    this.readonlyMode.set(false);
    this.formOpen.set(true);
  };

  handleAction = (event: DynamicTableAction<Product>): void => {
    if (event.action === 'delete') {
      if (!this.auth.hasPermission('products.delete')) return;
      this.confirmation.confirm({ title: 'Delete product?', message: `Delete ${event.row.productName} (${event.row.productCode})? This action cannot be undone.`, confirmLabel: 'Delete product', destructive: true })
        .pipe(takeUntilDestroyed(this.destroyRef)).subscribe((confirmed) => {
          if (!confirmed) return;
          this.productService.delete(event.row.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: () => { this.notifications.success('Product deleted.'); this.load(); }, error: () => this.notifications.error('Product could not be deleted.') });
        });
      return;
    }
    if (event.action === 'edit' && !this.auth.hasPermission('products.update')) return;
    this.selectedProduct.set(event.row);
    this.formMode.set(event.action === 'view' ? 'edit' : 'edit');
    this.readonlyMode.set(event.action === 'view');
    this.formOpen.set(true);
  };

  initialValue = (): Record<string, unknown> => {
    const product = this.selectedProduct();
    return product ? {
      ...product,
      description: '',
      maximumStock: null,
      rackLocation: '',
      barcode: product.barcode ?? '',
      brandId: product.brandId ?? '',
      hsnCode: product.hsnCode ?? '',
      wholesalePrice: product.wholesalePrice ?? null,
      status: product.status.toLowerCase() === 'active',
    } : {};
  };

  save = (value: Record<string, unknown>): void => {
    if (this.readonlyMode()) { this.closeForm(); return; }
    const { productImage, ...requestValue } = value;
    const request = {
      ...requestValue,
      openingStock: requestValue['openingStock'] ?? 0,
      minimumStock: requestValue['minimumStock'] ?? 0,
      status: value['status'] === true ? 'Active' : 'Inactive',
    } as unknown as ProductRequest;
    const image = productImage instanceof File ? productImage : null;
    const product = this.selectedProduct();
    if (product ? !this.auth.hasPermission('products.update') : !this.auth.hasPermission('products.create')) {
      this.notifications.error('You do not have permission to save this product.');
      return;
    }
    const request$ = product ? this.productService.update(product.id, request, image) : this.productService.create(request, image);
    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => { this.notifications.success(product ? 'Product updated.' : 'Product created.'); this.closeForm(); this.load(); },
      error: () => this.notifications.error('Product could not be saved. Review the form and try again.'),
    });
  };

  closeForm = (): void => { this.formOpen.set(false); this.selectedProduct.set(null); };
}
