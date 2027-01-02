import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { MatAutocomplete, MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute } from '@angular/router';
import { BehaviorSubject, catchError, distinctUntilChanged, of, switchMap, tap } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { PurchaseService } from './purchase.service';
import { PurchaseInvoiceRequest } from './purchase.models';
import { SalesService } from '../sales/sales.service';
import { SalesInvoiceRequest, PaymentMethod } from '../sales/sales.models';
import { DynamicFormComponent } from '../../shared/components/dynamic-form/dynamic-form.component';
import {
  DynamicFormField,
  DynamicFormOption,
} from '../../shared/components/dynamic-form/dynamic-form.models';
import { DynamicTableComponent } from '../../shared/components/dynamic-table/dynamic-table.component';
import {
  DynamicTableAction,
  DynamicTableColumn,
  DynamicTableQuery,
  RowAction,
} from '../../shared/components/dynamic-table/dynamic-table.models';
import { formatUiDate } from '../../shared/utils/date-format';
import { CommerceQueryService } from '../commerce/commerce-query.service';
import { PhoneDigitsOnlyDirective } from '../../shared/directives/phone-digits-only.directive';
import { CompanyProfileService } from '../../core/services/company-profile.service';
import {
  ThermalReceiptPrintService,
  ThermalPurchaseReceipt,
  ThermalSalesReceipt,
} from '../../shared/services/thermal-receipt-print.service';
import { ConfirmationService } from '../../shared/services/confirmation.service';
import { isTenDigitPhoneNumber, sanitizePhoneNumber } from '../../shared/utils/phone-number';
import { selectedNumericOptionValidator } from '../../shared/utils/form-validators';
import {
  InvoicePaymentHistory,
  PaymentHistoryDialogComponent,
} from './payment-history-dialog.component';

interface ProductOption extends DynamicFormOption {
  barcode?: string;
  brandId?: number | null;
  brandName?: string;
  companyName?: string;
  purchasePrice?: number;
  sellingPrice?: number;
  gstPercentage?: number;
  currentStock?: number;
}
interface ProductCatalogRecord {
  id: number;
  productName: string;
  barcode?: string;
  brandId?: number | null;
  brandName?: string;
  companyName?: string;
  purchasePrice?: number;
  sellingPrice?: number;
  gstPercentage?: number;
  currentStock?: number;
}
interface BrandCatalogRecord {
  id: number;
  name: string;
  companyName?: string;
}
function isProductOption(value: unknown): value is ProductOption {
  return (
    typeof value === 'object' &&
    value !== null &&
    'label' in value &&
    typeof value.label === 'string' &&
    'value' in value &&
    (typeof value.value === 'number' ||
      typeof value.value === 'string' ||
      typeof value.value === 'boolean')
  );
}
function parseManualQuantity(value: number | string): { quantity: number; unit: string } | null {
  const match = /^\s*(\d+(?:\.\d+)?)\s*([a-zA-Z][a-zA-Z0-9 ._-]{0,15})?\s*$/.exec(String(value));
  if (!match) return null;
  const quantity = Number(match[1]);
  return Number.isFinite(quantity) ? { quantity, unit: match[2]?.trim() ?? '' } : null;
}
function normalizeProductSearch(value: string): string {
  return value.toLocaleLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
}
function matchesProductSearch(search: string, value: string): boolean {
  let searchIndex = 0;
  for (const character of normalizeProductSearch(value)) {
    if (character === search[searchIndex]) searchIndex += 1;
    if (searchIndex === search.length) return true;
  }
  return false;
}
interface CommerceRecord extends Record<string, unknown> {
  id: number;
}
interface DraftLine {
  productId: number | null;
  productName: string;
  quantity: number;
  quantityUnit: string;
  rate: number;
  discountPercentage: number;
  gstPercentage: number;
}
interface InvoiceLineDetail {
  productId?: number | null;
  productName: string;
  quantityUnit?: string;
  brandId?: number | null;
  brandName?: string;
  companyName?: string;
  quantity: number;
  rate?: number;
  sellingPrice?: number;
  purchasePrice?: number;
  discountPercentage?: number;
  gstPercentage?: number;
  taxAmount?: number;
}
interface InvoiceDetail {
  id?: number;
  invoiceNumber: string;
  supplierInvoiceNumber?: string;
  supplierCode?: string;
  invoiceDate: string;
  partyName?: string;
  supplierName?: string;
  supplierAddress?: string;
  supplierPhone?: string;
  supplierEmail?: string;
  supplierGstin?: string;
  companyName?: string;
  companyLegalName?: string;
  companyPhone?: string;
  companyEmail?: string;
  companyGstin?: string;
  companyAddress?: string;
  customerName?: string;
  customerPhone?: string;
  lines?: InvoiceLineDetail[];
  subtotal?: number;
  discountTotal?: number;
  taxAmount?: number;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  paymentMethod?: string;
}
interface CustomerPaymentInvoiceOption extends DynamicFormOption {
  totalAmount: number;
  balanceAmount: number;
}

const LABELS: Record<string, string> = {
  'purchase-entry': 'Purchase entry',
  'purchase-invoices': 'Purchase invoices',
  'purchase-returns': 'Purchase returns',
  'supplier-payments': 'Supplier payments',
  'sales-entry': 'Sales entry',
  'pos-billing': 'POS billing',
  'sales-invoices': 'Sales invoices',
  'sales-returns': 'Sales returns',
  'customer-payments': 'Customer payments',
};
const SALES_LABELS: Record<string, string> = {
  'sales-entry': 'Sales entry',
  'pos-billing': 'POS billing',
  'sales-invoices': 'Sales invoices',
  'sales-returns': 'Sales returns',
  'customer-payments': 'Customer payments',
};

@Component({
  selector: 'app-commerce-page',
  standalone: true,
  imports: [
    DynamicFormComponent,
    DynamicTableComponent,
    FormsModule,
    PhoneDigitsOnlyDirective,
    MatAutocompleteModule,
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './commerce-page.component.html',
  styleUrl: './commerce-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommercePageComponent {
  readonly isSales = signal(false);
  readonly feature = signal('purchase-invoices');
  readonly title = computed(
    () =>
      (this.isSales() ? SALES_LABELS[this.feature()] : LABELS[this.feature()]) ??
      (this.isSales() ? 'Sales' : 'Purchase'),
  );
  readonly isInvoice = computed(() =>
    this.isSales()
      ? ['sales-entry', 'pos-billing'].includes(this.feature())
      : this.feature() === 'purchase-entry',
  );
  readonly isReturn = computed(
    () => this.feature() === (this.isSales() ? 'sales-returns' : 'purchase-returns'),
  );
  readonly isPayment = computed(
    () => this.feature() === (this.isSales() ? 'customer-payments' : 'supplier-payments'),
  );
  readonly partyName = computed(() => (this.isSales() ? 'Customer' : 'Supplier'));
  readonly canWrite = computed(() =>
    this.auth.hasPermission(
      this.isPayment()
        ? this.isSales()
          ? 'customer-payments.create'
          : 'supplier-payments.create'
        : this.isReturn()
          ? this.isSales()
            ? 'sales.return'
            : 'purchases.return'
          : this.isSales()
            ? 'sales.create'
            : 'purchases.create',
    ),
  );
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly rows = signal<readonly CommerceRecord[]>([]);
  readonly totalCount = signal(0);
  readonly fields = signal<readonly DynamicFormField[]>([]);
  readonly columns = signal<readonly DynamicTableColumn<CommerceRecord>[]>([]);
  readonly productOptions = signal<readonly ProductOption[]>([]);
  readonly productSearch = signal<string | ProductOption>('');
  readonly filteredProductOptions = computed(() => {
    const query = this.productSearch();
    const search = normalizeProductSearch(typeof query === 'string' ? query.trim() : '');
    if (!search) return this.productOptions();
    return this.productOptions().filter((product) =>
      [product.label, product.brandName, product.companyName, product.barcode].some(
        (value) => typeof value === 'string' && matchesProductSearch(search, value),
      ),
    );
  });
  readonly displayProduct = (value: unknown): string =>
    isProductOption(value) ? this.productDisplayLabel(value) : '';
  readonly partyOptions = signal<readonly DynamicFormOption[]>([]);
  readonly header = signal<Record<string, unknown> | null>(null);
  readonly lines = signal<readonly DraftLine[]>([]);
  readonly draftProductId = signal<number | ''>('');
  readonly selectedProductOption = computed(() => {
    const productId = this.draftProductId();
    return typeof productId === 'number'
      ? this.productOptions().find((product) => Number(product.value) === productId)
      : undefined;
  });
  readonly draftQuantity = signal<number | string>('');
  readonly draftRate = signal<number | ''>('');
  readonly draftDiscount = signal<number | ''>('');
  readonly draftGst = signal<number | ''>('');
  readonly lineEntryLocked = signal(false);
  readonly canAddLine = computed(() => {
    if (this.lineEntryLocked()) return false;
    const quantity = this.draftQuantity();
    const rate = this.draftRate();
    const search = this.productSearch();
    const hasAdHocName =
      this.isSales() &&
      !this.isReturn() &&
      !this.useCatalogProduct() &&
      this.draftProductId() === '' &&
      typeof search === 'string' &&
      search.trim().length > 0;
    const productId = this.draftProductId();
    const hasCatalogProduct =
      typeof productId === 'number' &&
      this.productOptions().some((item) => Number(item.value) === productId);
    const manualQuantity =
      !this.useCatalogProduct() && this.isSales() && !this.isReturn()
        ? parseManualQuantity(quantity)
        : null;
    const numericQuantity = manualQuantity?.quantity ?? (quantity === '' ? NaN : Number(quantity));
    const hasValidQuantity = Number.isFinite(numericQuantity) && numericQuantity > 0;
    return (
      (hasCatalogProduct || hasAdHocName) &&
      hasValidQuantity &&
      (this.isReturn() || typeof rate === 'number')
    );
  });
  readonly barcodeQuery = signal('');
  readonly subtotal = computed(() =>
    this.lines().reduce((sum, line) => sum + line.quantity * line.rate, 0),
  );
  readonly discountTotal = computed(() =>
    this.lines().reduce(
      (sum, line) => sum + (line.quantity * line.rate * line.discountPercentage) / 100,
      0,
    ),
  );
  readonly taxTotal = computed(() =>
    this.lines().reduce(
      (sum, line) =>
        sum +
        (line.quantity * line.rate * (1 - line.discountPercentage / 100) * line.gstPercentage) /
          100,
      0,
    ),
  );
  readonly grandTotal = computed(() => this.subtotal() - this.discountTotal() + this.taxTotal());
  readonly paidAmount = signal<number | ''>('');
  readonly paidAmountValue = computed(() => {
    const amount = this.paidAmount();
    return amount === '' ? 0 : amount;
  });
  readonly paymentMethod = signal<PaymentMethod>('Cash');
  readonly paymentInvoiceOptions = signal<readonly CustomerPaymentInvoiceOption[]>([]);
  readonly selectedPaymentInvoiceId = signal<number | null>(null);
  readonly selectedPaymentInvoice = computed(
    () =>
      this.paymentInvoiceOptions().find(
        (invoice) => invoice.value === this.selectedPaymentInvoiceId(),
      ) ?? null,
  );
  readonly paymentMethods: readonly PaymentMethod[] = [
    'Cash',
    'UPI',
    'Card',
    'Bank Transfer',
    'Credit',
  ];
  readonly balanceDue = computed(() => Math.max(0, this.grandTotal() - this.paidAmountValue()));
  readonly latestInvoice = signal<InvoiceDetail | null>(null);
  readonly showPrintPrompt = signal(false);
  readonly useCatalogProduct = signal(true);
  readonly today = new Date().toISOString().slice(0, 10);
  readonly customerName = signal('');
  readonly customerPhone = signal('');
  readonly customerPhoneInvalid = computed(() => {
    const phone = this.customerPhone().trim();
    return phone.length > 0 && !isTenDigitPhoneNumber(phone);
  });
  customerPhoneChanged = (value: string): void => {
    this.customerPhone.set(sanitizePhoneNumber(value));
  };
  readonly customerEmail = signal('');
  readonly customerAddress = signal('');
  readonly rowActions = computed<readonly RowAction[]>(() => {
    if (this.isPayment()) return ['history'];
    return ['sales-invoices', 'purchase-invoices'].includes(this.feature())
      ? ['print', 'whatsapp']
      : [];
  });
  @ViewChild(DynamicFormComponent) private headerForm?: DynamicFormComponent;
  private query: DynamicTableQuery = { page: 1, pageSize: 10 };

  private readonly route = inject(ActivatedRoute);
  private readonly queries = inject(CommerceQueryService);
  private readonly service = inject(PurchaseService);
  private readonly sales = inject(SalesService);
  private readonly auth = inject(AuthService);
  private readonly notify = inject(NotificationService);
  private readonly companyProfile = inject(CompanyProfileService);
  private readonly receiptPrinter = inject(ThermalReceiptPrintService);
  private readonly confirmation = inject(ConfirmationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dialog = inject(MatDialog);
  private readonly paymentCustomerId = new BehaviorSubject<number | null>(null);
  readonly paymentInvoiceOptions$ = this.paymentCustomerId.pipe(
    distinctUntilChanged(),
    switchMap((customerId) => {
      if (customerId === null) {
        this.paymentInvoiceOptions.set([]);
        return of([] as readonly CustomerPaymentInvoiceOption[]);
      }
      return this.queries
        .options<CustomerPaymentInvoiceOption>('lookups/customer-payment-invoices', { customerId })
        .pipe(
          tap((options) => this.paymentInvoiceOptions.set(options)),
          catchError(() => {
            this.paymentInvoiceOptions.set([]);
            this.notify.error('Invoices for the selected customer could not be loaded.');
            return of([] as readonly CustomerPaymentInvoiceOption[]);
          }),
        );
    }),
  );

  constructor() {
    this.isSales.set(this.route.snapshot.data['commerce'] === 'sales');
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.feature.set(
        params.get('feature') ?? (this.isSales() ? 'sales-invoices' : 'purchase-invoices'),
      );
      this.reset();
      this.configure();
      if (!this.isInvoice()) this.load({ page: 1, pageSize: 10 });
      if (this.isInvoice() || this.isReturn()) this.loadLookups();
    });
  }

  load = (query: DynamicTableQuery = this.query): void => {
    this.query = query;
    const prefix = this.isSales() ? 'sales' : 'purchase';
    const endpoint = this.isReturn()
      ? `${prefix}-returns`
      : this.isPayment()
        ? `${this.isSales() ? 'customer' : 'supplier'}-payments`
        : this.isSales()
          ? 'sales'
          : 'purchases';
    if (!query.suppressLoading) this.loading.set(true);
    this.error.set(null);
    this.queries
      .list<CommerceRecord>(endpoint, query)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (page) => {
          this.rows.set(page.items);
          this.totalCount.set(page.totalCount);
          this.loading.set(false);
        },
        error: () => {
          this.error.set(`${this.title()} could not be loaded. Try again later.`);
          this.loading.set(false);
        },
      });
  };

  headerReady = (value: Record<string, unknown>): void => {
    this.header.set(value);
  };
  formValueChanged = (values: Record<string, unknown>): void => {
    if (!this.isSales() || this.feature() !== 'customer-payments') return;
    const value = values['customerId'];
    const customerId =
      typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN;
    const selectedCustomerId =
      Number.isSafeInteger(customerId) && customerId > 0 ? customerId : null;
    if (selectedCustomerId !== this.paymentCustomerId.value) {
      this.paymentInvoiceOptions.set([]);
      this.selectedPaymentInvoiceId.set(null);
    }
    const invoiceValue = values['salesId'];
    const invoiceId =
      typeof invoiceValue === 'number'
        ? invoiceValue
        : typeof invoiceValue === 'string'
          ? Number(invoiceValue)
          : NaN;
    this.selectedPaymentInvoiceId.set(
      Number.isSafeInteger(invoiceId) && invoiceId > 0 ? invoiceId : null,
    );
    this.paymentCustomerId.next(selectedCustomerId);
    this.setPaymentInvoiceDisabled(selectedCustomerId === null);
  };
  productSearchChanged = (value: string | ProductOption): void => {
    if (typeof value !== 'string') {
      this.productSearch.set(value);
      if (typeof value.value === 'number' || typeof value.value === 'string')
        this.selectedProductChanged(value.value);
      return;
    }
    this.productSearch.set(value);
    this.draftProductId.set('');
    this.draftRate.set('');
    this.draftGst.set('');
  };
  productAutocompleteOpened = (autocomplete: MatAutocomplete): void => {
    const selectedId = this.draftProductId();
    if (typeof selectedId !== 'number') return;

    queueMicrotask(() => {
      const selectedOption = autocomplete.options.find((option) => {
        const product = option.value as unknown;
        const optionId =
          typeof product === 'object' && product !== null && 'value' in product
            ? Number(product.value)
            : Number.NaN;
        return optionId === selectedId;
      });
      autocomplete.options.forEach((option) => {
        if (option === selectedOption) option.setActiveStyles();
        else option.setInactiveStyles();
      });
      if (!selectedOption) return;
      selectedOption.setActiveStyles();
      selectedOption._getHostElement().scrollIntoView({ block: 'nearest' });
    });
  };
  productDisplayLabel = (product: ProductOption): string => {
    const brand = product.brandName?.trim();
    if (!brand) {
      const status =
        product.brandId === null
          ? 'Brand not assigned'
          : product.brandId
            ? 'Brand unavailable'
            : '';
      return status ? `${product.label} - ${status}` : product.label;
    }
    return `${product.label} - ${brand}`;
  };
  selectedProductChanged = (id: number | string): void => {
    const productId = Number(id);
    this.draftProductId.set(Number.isSafeInteger(productId) && productId > 0 ? productId : '');
    const product = this.productOptions().find((item) => Number(item.value) === productId);
    this.productSearch.set(product ?? '');
    const price = this.isSales() ? product?.sellingPrice : product?.purchasePrice;
    this.draftRate.set(typeof price === 'number' && Number.isFinite(price) ? price : '');
    this.draftGst.set(
      typeof product?.gstPercentage === 'number' && Number.isFinite(product.gstPercentage)
        ? product.gstPercentage
        : '',
    );
  };

  catalogModeChanged = (enabled: boolean): void => {
    this.lineEntryLocked.set(false);
    this.useCatalogProduct.set(enabled);
    this.productSearch.set('');
    this.draftProductId.set('');
    this.draftQuantity.set('');
    this.draftRate.set('');
    this.draftDiscount.set('');
    this.draftGst.set('');
  };

  quantityChanged = (value: number | string | null): void => {
    if (value === null || value === '') {
      this.draftQuantity.set('');
      return;
    }
    if (this.isSales() && !this.isReturn() && !this.useCatalogProduct()) {
      this.draftQuantity.set(String(value));
      return;
    }
    const quantity = typeof value === 'number' ? value : Number(value);
    this.draftQuantity.set(Number.isFinite(quantity) ? quantity : '');
  };

  addLine = (): void => {
    const productId = this.draftProductId();
    const product =
      typeof productId === 'number'
        ? this.productOptions().find((item) => Number(item.value) === productId)
        : undefined;
    const search = this.productSearch();
    const customName =
      this.isSales() && !this.isReturn() && !this.useCatalogProduct() && typeof search === 'string'
        ? search.trim()
        : '';
    const parsedQuantity = customName ? parseManualQuantity(this.draftQuantity()) : null;
    const quantityInput = this.draftQuantity();
    const quantity = customName
      ? (parsedQuantity?.quantity ?? NaN)
      : quantityInput === ''
        ? NaN
        : Number(quantityInput);
    const quantityUnit = parsedQuantity?.unit ?? '';
    const rate = this.draftRate();
    const draftDiscount = this.draftDiscount();
    const draftGst = this.draftGst();
    const discount = draftDiscount === '' ? 0 : draftDiscount;
    const gst = draftGst === '' ? 0 : draftGst;
    if (
      (!product && !customName) ||
      (this.isReturn() && !product) ||
      (!this.isSales() && !product) ||
      !Number.isFinite(quantity) ||
      quantity <= 0 ||
      (!this.isReturn() && (rate === '' || !Number.isFinite(rate) || rate < 0)) ||
      discount < 0 ||
      discount > 100 ||
      gst < 0 ||
      gst > 100
    ) {
      this.notify.error(
        'Check the product or item name, quantity, rate, discount, and GST values. Percentages must be between 0 and 100.',
      );
      return;
    }
    this.lines.update((items) => [
      ...items,
      {
        productId: product ? Number(product.value) : null,
        productName: product ? this.productDisplayLabel(product) : customName,
        quantityUnit,
        quantity,
        rate: rate === '' ? 0 : rate,
        discountPercentage: discount,
        gstPercentage: gst,
      },
    ]);
    this.lineEntryLocked.set(true);
    this.productSearch.set('');
    this.draftProductId.set('');
    this.draftQuantity.set('');
    this.draftRate.set('');
    this.draftDiscount.set('');
    this.draftGst.set('');
  };

  removeLine = (index: number): void => {
    this.lines.update((items) => items.filter((_, rowIndex) => rowIndex !== index));
    this.lineEntryLocked.set(false);
  };

  searchBarcode = (): void => {
    const barcode = this.barcodeQuery().trim();
    if (!barcode) return;
    this.queries
      .byBarcode<ProductOption>(barcode)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (product) => {
          this.productOptions.update((items) =>
            items.some((item) => item.value === product.value) ? items : [...items, product],
          );
          this.selectedProductChanged(Number(product.value));
          this.addLine();
          this.barcodeQuery.set('');
        },
        error: () => this.notify.error('No product matched that barcode.'),
      });
  };

  submit = (): void => {
    if (!this.canWrite() || this.saving()) return;
    if (this.isInvoice() || this.isReturn() || this.isPayment()) {
      const form = this.headerForm;
      if (!form) {
        this.notify.error(`${this.isReturn() ? 'Return' : 'Invoice'} details are not ready.`);
        return;
      }
      form.submit();
      if (form.form.invalid) return;
    }
    const header = this.header();
    if (!header) {
      this.notify.error('Complete the document details before submitting.');
      return;
    }
    const customerPhone = this.customerPhone().trim();
    if (
      this.isSales() &&
      this.isInvoice() &&
      customerPhone &&
      !isTenDigitPhoneNumber(customerPhone)
    ) {
      this.notify.error('Enter a 10-digit customer phone number.');
      return;
    }
    this.saving.set(true);
    if (this.isPayment()) {
      this.postPayment(header);
      return;
    }
    if (this.lines().length === 0) {
      this.saving.set(false);
      this.notify.error('Add at least one product line.');
      return;
    }
    if (this.isReturn()) {
      this.postReturn(header);
      return;
    }
    const paidAmount = this.paidAmountValue();
    if (!Number.isFinite(paidAmount) || paidAmount < 0 || paidAmount > this.grandTotal()) {
      this.saving.set(false);
      this.notify.error('Enter a paid amount between zero and the invoice total.');
      return;
    }
    const catalogLines = this.lines().filter(
      (line): line is DraftLine & { productId: number } => line.productId !== null,
    );
    if (!this.isSales() && catalogLines.length !== this.lines().length) {
      this.saving.set(false);
      this.notify.error('Free-text items can only be added to sales invoices.');
      return;
    }
    const purchasePayload: PurchaseInvoiceRequest = {
      supplierId: Number(header['supplierId']),
      invoiceDate: String(header['invoiceDate']),
      supplierInvoiceNumber: String(header['supplierInvoiceNumber'] ?? ''),
      lines: catalogLines.map((line) => ({
        productId: line.productId,
        quantity: line.quantity,
        purchaseRate: line.rate,
        discountPercentage: line.discountPercentage,
        gstPercentage: line.gstPercentage,
      })),
      paidAmount,
      paymentMethod: this.paymentMethod(),
      notes: String(header['notes'] ?? ''),
    };
    const salesPayload: SalesInvoiceRequest = {
      customerId:
        header['customerId'] == null || header['customerId'] === ''
          ? null
          : Number(header['customerId']),
      invoiceDate: String(header['invoiceDate']),
      lines: this.lines().map((line) => ({
        productId: line.productId,
        productName: line.productId === null ? line.productName : undefined,
        quantityUnit: line.productId === null ? line.quantityUnit : undefined,
        quantity: line.quantity,
        sellingPrice: line.rate,
        discountPercentage: line.discountPercentage,
        gstPercentage: line.gstPercentage,
      })),
      paidAmount,
      paymentMethod: this.paymentMethod(),
      notes: String(header['notes'] ?? ''),
      customerName: this.customerName().trim() || null,
      customerPhone: customerPhone || null,
      customerEmail: this.customerEmail().trim() || null,
      customerAddress: this.customerAddress().trim() || null,
    };
    if (this.isSales()) {
      const receiptSnapshot = this.salesReceiptSnapshot(salesPayload);
      this.sales
        .create(salesPayload)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (invoice) => this.invoiceCreated(invoice, receiptSnapshot),
          error: (error) => this.invoiceFailed(error),
        });
    } else {
      this.service
        .create(purchasePayload)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (invoice) => this.invoiceCreated(invoice),
          error: (error) => this.invoiceFailed(error),
        });
    }
  };

  printInvoice = (record: CommerceRecord): void => {
    const printWindow = this.isSales() ? this.receiptPrinter.openWindow() : null;
    if (this.isSales() && !this.receiptPrinter.isNativeApp && !printWindow) {
      this.notify.error('Allow pop-ups to print the customer receipt.');
      return;
    }
    this.queries
      .invoice<InvoiceDetail>(this.isSales() ? 'sales' : 'purchases', record.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (invoice) =>
          this.isSales() ? this.printCustomerReceipt(invoice, printWindow) : this.print(invoice),
        error: () => {
          printWindow?.close();
          this.notify.error('Invoice details could not be retrieved for printing.');
        },
      });
  };

  handleRowAction = (event: DynamicTableAction<CommerceRecord>): void => {
    if (event.action === 'print' || event.action === 'view') this.printInvoice(event.row);
    if (event.action === 'history') this.showPaymentHistory(event.row);
    if (event.action === 'whatsapp') this.sendInvoiceViaWhatsApp(event.row);
  };

  private sendInvoiceViaWhatsApp = (record: CommerceRecord): void => {
    const invoiceId = Number(record.id);
    if (!Number.isSafeInteger(invoiceId) || invoiceId <= 0) {
      this.notify.error('The invoice could not be opened because its ID is missing.');
      return;
    }

    const target = window.open('about:blank', '_blank');
    if (target) target.opener = null;
    const invoiceType = this.isSales() ? 'sales' : 'purchases';
    const recipient = this.isSales() ? 'customer' : 'supplier';
    this.queries
      .invoice<InvoiceDetail>(invoiceType, invoiceId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (invoice) => {
          const url = this.whatsappInvoiceUrl(invoice);
          if (!url) {
            target?.close();
            this.notify.error(`A valid ${recipient} phone number is required to open WhatsApp.`);
            return;
          }
          if (target) {
            target.location.href = url;
          } else {
            this.notify.info('Pop-ups are blocked. Opening WhatsApp in this tab.');
            window.location.assign(url);
          }
        },
        error: () => {
          target?.close();
          this.notify.error('Invoice details could not be retrieved for WhatsApp.');
        },
      });
  };

  whatsappInvoiceUrl = (invoice: InvoiceDetail): string | null => {
    const recipientName = this.isSales() ? invoice.customerName : invoice.supplierName;
    const recipientPhone = this.isSales() ? invoice.customerPhone : invoice.supplierPhone;
    const digits = recipientPhone?.replace(/\D/g, '') ?? '';
    const phone =
      digits.length === 10
        ? `91${digits}`
        : digits.startsWith('0') && digits.length === 11
          ? `91${digits.slice(1)}`
          : digits;
    if (!/^[1-9]\d{7,14}$/.test(phone)) return null;

    const lines = (invoice.lines ?? []).flatMap((line, index) => {
      const rate = line.rate ?? (this.isSales() ? line.sellingPrice : line.purchasePrice) ?? 0;
      const taxable = line.quantity * rate * (1 - (line.discountPercentage ?? 0) / 100);
      const tax = line.taxAmount ?? (taxable * (line.gstPercentage ?? 0)) / 100;
      return [
        `${index + 1}. ${this.invoiceLineDisplayName(line)}`,
        `\u00a0\u00a0\u00a0${line.quantity} × ${this.money(rate)} | GST ${line.gstPercentage ?? 0}% ${this.money(tax)} | ${this.money(taxable + tax)}`,
      ];
    });
    const totals = [
      ['Subtotal:', this.money(invoice.subtotal ?? 0)],
      ['Discount:', `-${this.money(invoice.discountTotal ?? 0)}`],
      ['GST:', this.money(invoice.taxAmount ?? 0)],
      ['Total:', this.money(invoice.totalAmount)],
      ['Paid:', this.money(invoice.paidAmount)],
      ['Balance due:', this.money(invoice.balanceAmount)],
    ] as const;
    const amountWidth = Math.max(...totals.map(([, amount]) => amount.length));
    const alignedTotals = totals
      .map(([label, amount]) => `${label.padEnd(14)}${amount.padStart(amountWidth)}`)
      .join('\n');
    const message = [
      `*${this.companyProfile.profile().companyName}*`,
      `${this.isSales() ? 'Sales' : 'Purchase'} invoice: ${this.isSales() ? invoice.invoiceNumber : invoice.supplierInvoiceNumber ?? invoice.invoiceNumber}`,
      `Date: ${formatUiDate(invoice.invoiceDate)}`,
      ...(recipientName ? [`${this.isSales() ? 'Customer' : 'Supplier'}: ${recipientName}`] : []),
      '',
      ...lines,
      '',
      '```',
      alignedTotals,
      '```',
    ].join('\n');

    return `https://web.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;
  };

  private showPaymentHistory = (row: CommerceRecord): void => {
    const invoiceId = Number(row[this.isSales() ? 'salesId' : 'purchaseId']);
    if (!Number.isSafeInteger(invoiceId) || invoiceId <= 0) {
      this.notify.error('Payment history is unavailable because the invoice reference is missing.');
      return;
    }

    this.queries
      .paymentHistory<InvoicePaymentHistory>(
        `${this.isSales() ? 'customer' : 'supplier'}-payments`,
        invoiceId,
      )
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (history) =>
          this.dialog.open(PaymentHistoryDialogComponent, {
            data: history,
            width: '42rem',
            maxWidth: 'calc(100vw - 2rem)',
            autoFocus: 'first-tabbable',
          }),
        error: () => this.notify.error('Payment history could not be loaded.'),
      });
  };

  print = (invoice: InvoiceDetail): void => {
    const target = this.receiptPrinter.openWindow();
    if (!this.receiptPrinter.isNativeApp && !target) {
      this.notify.error('Allow pop-ups to print the purchase invoice.');
      return;
    }
    const items = (invoice.lines ?? []).map((line) => ({
      name: this.invoiceLineDisplayName(line),
      quantity: line.quantity,
      quantityUnit: line.quantityUnit,
      unitPrice: line.rate ?? line.sellingPrice ?? 0,
      discountPercentage: line.discountPercentage ?? 0,
      gstPercentage: line.gstPercentage ?? 0,
      taxAmount: line.taxAmount,
    }));
    const subtotal =
      invoice.subtotal ?? items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const discountTotal =
      invoice.discountTotal ??
      items.reduce(
        (sum, item) => sum + (item.quantity * item.unitPrice * item.discountPercentage) / 100,
        0,
      );
    const taxTotal =
      invoice.taxAmount ??
      items.reduce(
        (sum, item) =>
          sum +
          (item.quantity *
            item.unitPrice *
            (1 - item.discountPercentage / 100) *
            item.gstPercentage) /
            100,
        0,
      );
    const company = this.companyProfile.profile();
    const companyName =
      invoice.companyName?.trim() ||
      invoice.companyLegalName?.trim() ||
      company.companyName?.trim() ||
      company.legalName?.trim() ||
      this.companyProfile.companyName();
    const printCompany = {
      ...company,
      companyName,
      legalName: invoice.companyLegalName?.trim() || company.legalName || companyName,
      phone: invoice.companyPhone ?? company.phone,
      email: invoice.companyEmail ?? company.email,
      gstNumber: invoice.companyGstin ?? company.gstNumber,
      address: invoice.companyAddress ?? company.address,
    };
    const receipt: ThermalPurchaseReceipt = {
      invoiceNumber: invoice.invoiceNumber,
      supplierInvoiceNumber: invoice.supplierInvoiceNumber ?? invoice.invoiceNumber,
      invoiceDate: invoice.invoiceDate,
      supplierName: invoice.supplierName ?? invoice.partyName,
      supplierCode: invoice.supplierCode,
      supplierAddress: invoice.supplierAddress,
      supplierPhone: invoice.supplierPhone,
      supplierEmail: invoice.supplierEmail,
      supplierGstin: invoice.supplierGstin,
      items,
      subtotal,
      discountTotal,
      taxTotal,
      total: invoice.totalAmount,
      paid: invoice.paidAmount,
      balance: invoice.balanceAmount,
    };
    this.receiptPrinter.print(target, printCompany, receipt);
  };

  printLatest = (invoice: InvoiceDetail): void => {
    this.showPrintPrompt.set(false);
    if (this.isSales()) {
      const printWindow = this.receiptPrinter.openWindow();
      if (!this.receiptPrinter.isNativeApp && !printWindow) {
        this.notify.error('Allow pop-ups to print the customer receipt.');
        return;
      }
      if (invoice.lines?.length) {
        this.printCustomerReceipt(invoice, printWindow);
        return;
      }
      if (invoice.id) {
        this.fetchReceipt(invoice.id, printWindow);
        return;
      }
      printWindow?.close();
      this.notify.error('The sales invoice needs an invoice ID before it can be printed.');
      return;
    }
    if (invoice.lines?.length) {
      this.print(invoice);
      return;
    }
    if (!invoice.id) {
      this.notify.error('The invoice was created but cannot be printed right now.');
      return;
    }
    this.printInvoice({ id: invoice.id });
  };

  private fetchReceipt = (id: number, printWindow: Window | null): void => {
    this.queries
      .invoice<InvoiceDetail>('sales', id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (invoice) => this.printCustomerReceipt(invoice, printWindow),
        error: () => {
          printWindow?.close();
          this.notify.error('Sales details could not be retrieved for receipt printing.');
        },
      });
  };

  private printCustomerReceipt = (invoice: InvoiceDetail, printWindow: Window | null): void => {
    if (!this.receiptPrinter.isNativeApp && !printWindow) return;
    const items = (invoice.lines ?? []).map((line) => ({
      name: this.invoiceLineDisplayName(line),
      quantity: line.quantity,
      quantityUnit: line.quantityUnit,
      unitPrice: line.rate ?? line.sellingPrice ?? 0,
      discountPercentage: line.discountPercentage ?? 0,
      gstPercentage: line.gstPercentage ?? 0,
      taxAmount: line.taxAmount,
    }));
    const subtotal =
      invoice.subtotal ?? items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const discountTotal =
      invoice.discountTotal ??
      items.reduce(
        (sum, item) => sum + (item.quantity * item.unitPrice * item.discountPercentage) / 100,
        0,
      );
    const taxTotal =
      invoice.taxAmount ??
      items.reduce(
        (sum, item) =>
          sum +
          (item.quantity *
            item.unitPrice *
            (1 - item.discountPercentage / 100) *
            item.gstPercentage) /
            100,
        0,
      );
    const receipt: ThermalSalesReceipt = {
      invoiceNumber: invoice.invoiceNumber || 'Sales receipt',
      invoiceDate: invoice.invoiceDate,
      customerName: invoice.customerName ?? invoice.partyName,
      customerPhone: invoice.customerPhone,
      items,
      subtotal,
      discountTotal,
      taxTotal,
      total: invoice.totalAmount,
      paid: invoice.paidAmount,
      balance: invoice.balanceAmount,
      paymentMethod: invoice.paymentMethod,
    };
    this.receiptPrinter.print(printWindow, this.companyProfile.profile(), receipt);
  };

  private invoiceLineDisplayName = (line: InvoiceLineDetail): string => {
    const product =
      line.productId == null
        ? undefined
        : this.productOptions().find((option) => Number(option.value) === line.productId);
    const brandName = line.brandName?.trim() || product?.brandName?.trim();
    const companyName = line.companyName?.trim() || product?.companyName?.trim();
    let name = line.productName.trim();
    if (
      brandName &&
      companyName &&
      companyName.toLocaleLowerCase() !== brandName.toLocaleLowerCase()
    ) {
      const companySuffix = ` - ${companyName}`;
      if (name.toLocaleLowerCase().endsWith(companySuffix.toLocaleLowerCase())) {
        name = name.slice(0, -companySuffix.length).trim();
      }
    }
    if (brandName) {
      const brandSuffix = ` - ${brandName}`;
      return name.toLocaleLowerCase().endsWith(brandSuffix.toLocaleLowerCase())
        ? name
        : `${name}${brandSuffix}`;
    }
    if (line.brandId === null || product?.brandId === null) {
      return name.toLocaleLowerCase().endsWith(' - brand not assigned')
        ? name
        : `${name} - Brand not assigned`;
    }
    if (line.brandId || product?.brandId) {
      return name.toLocaleLowerCase().endsWith(' - brand unavailable')
        ? name
        : `${name} - Brand unavailable`;
    }
    return name;
  };

  private salesReceiptSnapshot = (request: SalesInvoiceRequest): InvoiceDetail => {
    return {
      invoiceNumber: '',
      invoiceDate: request.invoiceDate,
      customerName: request.customerName ?? undefined,
      customerPhone: request.customerPhone ?? undefined,
      lines: this.lines().map((line) => ({
        productName: line.productName,
        quantity: line.quantity,
        quantityUnit: line.quantityUnit,
        rate: line.rate,
        discountPercentage: line.discountPercentage,
        gstPercentage: line.gstPercentage,
      })),
      subtotal: this.subtotal(),
      discountTotal: this.discountTotal(),
      taxAmount: this.taxTotal(),
      totalAmount: this.grandTotal(),
      paidAmount: this.paidAmountValue(),
      balanceAmount: this.balanceDue(),
      paymentMethod: request.paymentMethod,
    };
  };

  private invoiceCreated = (
    invoice: object | null | undefined,
    salesSnapshot?: InvoiceDetail,
  ): void => {
    const response =
      invoice && typeof invoice === 'object' ? (invoice as Partial<InvoiceDetail>) : {};
    const createdInvoice: InvoiceDetail = salesSnapshot
      ? {
          ...salesSnapshot,
          ...response,
          invoiceNumber: response.invoiceNumber ?? salesSnapshot.invoiceNumber,
          invoiceDate: response.invoiceDate ?? salesSnapshot.invoiceDate,
          customerName: response.customerName ?? salesSnapshot.customerName,
          customerPhone: response.customerPhone ?? salesSnapshot.customerPhone,
          lines: response.lines?.length
            ? response.lines.map((line, index) => ({
                ...line,
                productName: salesSnapshot.lines?.[index]?.productName ?? line.productName,
              }))
            : salesSnapshot.lines,
          subtotal: response.subtotal ?? salesSnapshot.subtotal,
          discountTotal: response.discountTotal ?? salesSnapshot.discountTotal,
          taxAmount: response.taxAmount ?? salesSnapshot.taxAmount,
          totalAmount: response.totalAmount ?? salesSnapshot.totalAmount,
          paidAmount: response.paidAmount ?? salesSnapshot.paidAmount,
          balanceAmount: response.balanceAmount ?? salesSnapshot.balanceAmount,
          paymentMethod: response.paymentMethod ?? salesSnapshot.paymentMethod,
        }
      : (response as InvoiceDetail);
    this.latestInvoice.set(createdInvoice);
    this.showPrintPrompt.set(this.isSales());
    const recipientPhone = this.isSales()
      ? createdInvoice.customerPhone
      : createdInvoice.supplierPhone;
    if (!recipientPhone && createdInvoice.id) {
      const invoiceType = this.isSales() ? 'sales' : 'purchases';
      const recipient = this.isSales() ? 'customer' : 'supplier';
      this.queries
        .invoice<InvoiceDetail>(invoiceType, createdInvoice.id)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (details) => {
            const detailsPhone = this.isSales() ? details.customerPhone : details.supplierPhone;
            if (this.latestInvoice()?.id === createdInvoice.id && detailsPhone) {
              this.latestInvoice.update((current) => {
                if (!current) return current;
                return this.isSales()
                  ? { ...current, customerPhone: detailsPhone }
                  : { ...current, supplierPhone: detailsPhone };
              });
            }
          },
          error: () => {
            this.notify.info(
              `The ${recipient} phone could not be loaded. Add a phone number to the ${recipient} record to send this invoice through WhatsApp.`,
            );
          },
        });
    }
    this.notify.success(`${this.partyName()} invoice created. Stock levels have been updated.`);
    this.saving.set(false);
    this.header.set(null);
    this.lines.set([]);
    this.paidAmount.set('');
    this.paymentMethod.set(this.isSales() ? 'Cash' : 'Credit');
    this.clearCustomerDetails();
    this.load({ page: 1, pageSize: 10 });
    if (this.isSales()) {
      this.confirmation
        .confirm({
          title: 'Print this sales receipt?',
          message: `Invoice ${createdInvoice.invoiceNumber} was posted. Would you like to print its receipt now?`,
          confirmLabel: 'Yes, print',
          cancelLabel: 'No, skip printing',
        })
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((confirmed) => {
          if (confirmed) this.printLatest(createdInvoice);
          else this.showPrintPrompt.set(false);
        });
    }
  };

  dismissPrintPrompt = (): void => {
    this.showPrintPrompt.set(false);
  };

  private invoiceFailed = (error: unknown): void => {
    this.saving.set(false);
    const detail = this.apiErrorMessage(error);
    this.notify.error(
      detail
        ? `${this.partyName()} transaction failed: ${detail} Stock was not changed.`
        : `${this.partyName()} transaction failed. No changes were made.`,
    );
  };

  private apiErrorMessage = (error: unknown): string | null => {
    if (!(error instanceof HttpErrorResponse)) return null;
    if (typeof error.error === 'string') return error.error;
    if (typeof error.error !== 'object' || error.error === null) return null;

    const body = error.error as { errors?: unknown; detail?: unknown; title?: unknown };
    if (typeof body.errors === 'object' && body.errors !== null) {
      const messages = Object.values(body.errors as Record<string, unknown>).flatMap((value) =>
        Array.isArray(value)
          ? value.filter((message): message is string => typeof message === 'string')
          : [],
      );
      if (messages.length) return messages.join(' ');
    }
    if (typeof body.detail === 'string') return body.detail;
    if (typeof body.title === 'string') return body.title;
    return null;
  };

  money = (value: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(value);
  };
  private reset = (): void => {
    this.lineEntryLocked.set(false);
    this.paymentCustomerId.next(null);
    this.paymentInvoiceOptions.set([]);
    this.selectedPaymentInvoiceId.set(null);
    this.rows.set([]);
    this.totalCount.set(0);
    this.lines.set([]);
    this.productSearch.set('');
    this.draftProductId.set('');
    this.draftQuantity.set('');
    this.draftRate.set('');
    this.draftDiscount.set('');
    this.draftGst.set('');
    this.header.set(null);
    this.latestInvoice.set(null);
    this.showPrintPrompt.set(false);
    this.useCatalogProduct.set(true);
    this.paidAmount.set('');
    this.paymentMethod.set(this.isSales() ? 'Cash' : 'Credit');
    this.clearCustomerDetails();
  };

  private setPaymentInvoiceDisabled = (disabled: boolean): void => {
    this.fields.update((fields) =>
      fields.map((field) =>
        field.name === 'salesId' && field.disabled !== disabled ? { ...field, disabled } : field,
      ),
    );
  };

  private configure = (): void => {
    const status: DynamicTableColumn<CommerceRecord> = {
      key: 'paymentStatus',
      label: 'Payment status',
      type: 'status',
    };
    if (this.isInvoice()) {
      this.fields.set([
        ...(this.isSales()
          ? []
          : [
              {
                name: 'supplierId',
                label: 'Supplier',
                type: 'select' as const,
                required: true,
                row: 1,
                columns: this.isSales() ? 3 : 2,
                columnSpan: 1,
                options: this.partyOptions(),
              },
            ]),
        {
          name: 'invoiceDate',
          label: 'Invoice date',
          type: 'date',
          required: true,
          row: 1,
          columns: this.isSales() ? 3 : 2,
          columnSpan: 1,
          defaultValue: new Date().toISOString().slice(0, 10),
        },
        { name: 'notes', label: 'Notes', type: 'textarea', row: 2, columns: 1, columnSpan: 1 },
      ]);
      this.columns.set([]);
      return;
    }
    if (this.isReturn()) {
      this.fields.set([
        {
          name: this.isSales() ? 'salesId' : 'purchaseId',
          label: `${this.isSales() ? 'Sales' : 'Purchase'} invoice`,
          type: 'autocomplete',
          required: true,
          searchable: true,
          row: 1,
          columns: 2,
          columnSpan: 1,
          options$: this.queries.options(
            `lookups/${this.isSales() ? 'sales' : 'purchase'}-invoices`,
          ),
        },
        {
          name: 'reason',
          label: 'Return reason',
          type: 'text',
          required: true,
          row: 1,
          columns: 2,
          columnSpan: 1,
        },
      ]);
      this.columns.set([
        { key: 'returnNumber', label: 'Return ref.', sortable: true },
        {
          key: this.isSales() ? 'customerName' : 'supplierName',
          label: this.partyName(),
          sortable: true,
        },
        { key: 'invoiceNumber', label: 'Source invoice', sortable: true },
        { key: 'returnedAt', label: 'Date', type: 'date' },
        { key: 'totalAmount', label: 'Return value', type: 'currency' },
        { key: 'status', label: 'Status', type: 'status' },
      ]);
      return;
    }
    if (this.isPayment()) {
      const customerPayment = this.isSales();
      this.fields.set([
        {
          name: customerPayment ? 'customerId' : 'supplierId',
          label: this.partyName(),
          type: customerPayment ? 'autocomplete' : 'select',
          required: true,
          row: 1,
          columns: 2,
          columnSpan: 1,
          options$: this.queries.options(
            `lookups/${customerPayment ? 'customer-payment-customers' : 'suppliers'}`,
          ),
          ...(customerPayment
            ? {
                clearOnChange: ['salesId'],
                searchable: true,
                validators: [selectedNumericOptionValidator],
                validationMessages: { selectionRequired: 'Select a customer from the list.' },
              }
            : {}),
        },
        {
          name: customerPayment ? 'salesId' : 'purchaseId',
          label: 'Invoice / reference',
          type: 'autocomplete',
          required: true,
          searchable: true,
          disabled: customerPayment,
          row: 1,
          columns: 2,
          columnSpan: 1,
          options$: customerPayment
            ? this.paymentInvoiceOptions$
            : this.queries.options('lookups/purchase-invoices'),
        },
        {
          name: 'amount',
          label: 'Payment amount',
          type: 'number',
          required: true,
          row: 2,
          columns: 3,
          columnSpan: 1,
          validators: [Validators.min(0.01)],
        },
        {
          name: 'paidAt',
          label: 'Payment date',
          type: 'date',
          required: true,
          row: 2,
          columns: 3,
          columnSpan: 1,
          defaultValue: new Date().toISOString().slice(0, 10),
        },
        {
          name: 'method',
          label: 'Payment method',
          type: 'select',
          required: true,
          row: 2,
          columns: 3,
          columnSpan: 1,
          options: this.paymentOptions(this.isSales()),
        },
      ]);
      this.columns.set([
        { key: 'paymentNumber', label: 'Payment ref.', sortable: true },
        {
          key: this.isSales() ? 'customerName' : 'supplierName',
          label: this.partyName(),
          sortable: true,
        },
        { key: 'invoiceNumber', label: 'Invoice', sortable: true },
        { key: 'paidAt', label: 'Date', type: 'date' },
        { key: 'amount', label: 'Amount', type: 'currency', sortable: true },
        { key: 'method', label: 'Method' },
      ]);
      return;
    }
    this.fields.set([]);
    this.columns.set([
      { key: 'invoiceNumber', label: 'Invoice', sortable: true, filterable: true },
      ...(!this.isSales()
        ? [{ key: 'supplierInvoiceNumber', label: 'Supplier invoice no.' }]
        : []),
      {
        key: this.isSales() ? 'customerName' : 'supplierName',
        label: this.partyName(),
        sortable: true,
        filterable: true,
      },
      { key: 'invoiceDate', label: 'Date', type: 'date', sortable: true },
      { key: 'totalAmount', label: 'Total', type: 'currency', sortable: true },
      { key: 'paidAmount', label: 'Paid', type: 'currency' },
      { key: 'balanceAmount', label: 'Balance', type: 'currency' },
      status,
    ]);
  };

  private loadLookups = (): void => {
    if (this.isInvoice() && !this.isSales()) {
      this.queries
        .options('lookups/suppliers')
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (items) => {
            this.partyOptions.set(items);
            this.configure();
          },
          error: () => this.notify.error('Supplier options could not be loaded.'),
        });
    }
    if (this.isSales()) {
      this.queries
        .options<ProductOption>('lookups/products')
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (items) => this.loadProductOptionsWithBrands(items),
          error: () => this.notify.error('Product options could not be loaded.'),
        });
    } else {
      this.queries
        .options<ProductOption>('lookups/products')
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (items) => this.loadProductOptionsWithBrands(items),
          error: () => this.notify.error('Product options could not be loaded.'),
        });
    }
  };

  private loadProductOptionsWithBrands = (options: readonly ProductOption[]): void => {
    if (
      options.length &&
      options.some((product) =>
        product.brandId === undefined
          ? !product.brandName && !product.companyName
          : product.brandId !== null && (!product.brandName || !product.companyName),
      )
    ) {
      this.enrichProductBrands(options);
      return;
    }
    this.productOptions.set(options);
  };

  private enrichProductBrands = (
    options: readonly ProductOption[],
    page = 1,
    loaded: readonly ProductCatalogRecord[] = [],
  ): void => {
    const pageSize = 200;
    this.queries
      .list<ProductCatalogRecord>('products', { page, pageSize })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          const products = [...loaded, ...result.items];
          if (products.length < result.totalCount) {
            this.enrichProductBrands(options, page + 1, products);
            return;
          }
          if (
            products.some(
              (product) => product.brandId != null && (!product.brandName || !product.companyName),
            )
          ) {
            this.loadBrandCatalog(options, products);
          } else {
            this.applyProductBrandDetails(options, products, []);
          }
        },
        error: () => {
          this.productOptions.set(options);
          this.notify.error('Brand details could not be loaded. Check products.read permission.');
        },
      });
  };

  private loadBrandCatalog = (
    options: readonly ProductOption[],
    products: readonly ProductCatalogRecord[],
    page = 1,
    loaded: readonly BrandCatalogRecord[] = [],
  ): void => {
    this.queries
      .list<BrandCatalogRecord>('brands', { page, pageSize: 200 })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          const brands = [...loaded, ...result.items];
          if (brands.length < result.totalCount) {
            this.loadBrandCatalog(options, products, page + 1, brands);
            return;
          }
          this.applyProductBrandDetails(options, products, brands);
        },
        error: () => {
          this.applyProductBrandDetails(options, products, []);
          this.notify.error('Brand names loaded, but company names could not be retrieved.');
        },
      });
  };

  private applyProductBrandDetails = (
    options: readonly ProductOption[],
    products: readonly ProductCatalogRecord[],
    brands: readonly BrandCatalogRecord[],
  ): void => {
    const catalog = new Map(products.map((product) => [product.id, product]));
    const brandCatalog = new Map(brands.map((brand) => [brand.id, brand]));
    this.productOptions.set(
      options.map((option) => {
        const product = catalog.get(Number(option.value));
        const brandId = option.brandId ?? product?.brandId;
        const brand = brandId == null ? undefined : brandCatalog.get(brandId);
        return {
          ...option,
          brandId,
          brandName: option.brandName || product?.brandName || brand?.name,
          companyName: option.companyName || product?.companyName || brand?.companyName,
        };
      }),
    );
  };

  private clearCustomerDetails = (): void => {
    this.customerName.set('');
    this.customerPhone.set('');
    this.customerEmail.set('');
    this.customerAddress.set('');
  };

  private postReturn = (header: Record<string, unknown>): void => {
    const catalogLines = this.lines().filter(
      (line): line is DraftLine & { productId: number } => line.productId !== null,
    );
    if (catalogLines.length !== this.lines().length) {
      this.saving.set(false);
      this.notify.error('Free-text items cannot be returned as stock products.');
      return;
    }
    const request = {
      lines: catalogLines.map((line) => ({
        productId: line.productId,
        quantity: line.quantity,
        reason: String(header['reason']),
      })),
    };
    const result = this.isSales()
      ? this.sales.returnItems({ salesId: Number(header['salesId']), ...request })
      : this.service.returnItems({ purchaseId: Number(header['purchaseId']), ...request });
    result.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.notify.success(
          `${this.isSales() ? 'Sales' : 'Purchase'} return recorded; stock updated.`,
        );
        this.saving.set(false);
        this.header.set(null);
        this.lines.set([]);
        this.load({ page: 1, pageSize: 10 });
      },
      error: () => {
        this.saving.set(false);
        this.notify.error(`${this.isSales() ? 'Sales' : 'Purchase'} return could not be recorded.`);
      },
    });
  };

  private postPayment = (header: Record<string, unknown>): void => {
    const method = header['method'] as 'Cash' | 'UPI' | 'Card' | 'Bank Transfer' | 'Credit';
    const request = this.isSales()
      ? this.sales.recordPayment({
          customerId: Number(header['customerId']),
          salesId: Number(header['salesId']),
          amount: Number(header['amount']),
          method,
          paidAt: String(header['paidAt']),
        })
      : this.service.recordPayment({
          supplierId: Number(header['supplierId']),
          purchaseId: Number(header['purchaseId']),
          amount: Number(header['amount']),
          method,
          paidAt: String(header['paidAt']),
        });
    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.notify.success(`${this.partyName()} payment recorded.`);
        this.saving.set(false);
        this.header.set(null);
        this.load({ page: 1, pageSize: 10 });
      },
      error: () => {
        this.saving.set(false);
        this.notify.error(`${this.partyName()} payment could not be recorded.`);
      },
    });
  };

  private paymentOptions = (isSales: boolean): DynamicFormOption[] => {
    return (
      isSales
        ? ['Cash', 'UPI', 'Card', 'Bank Transfer', 'Credit']
        : ['Cash', 'UPI', 'Card', 'Bank Transfer', 'Credit']
    ).map((value) => ({ label: value, value }));
  };
}
