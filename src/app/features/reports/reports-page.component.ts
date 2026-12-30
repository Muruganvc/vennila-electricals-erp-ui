import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../core/services/notification.service';
import { DynamicTableComponent } from '../../shared/components/dynamic-table/dynamic-table.component';
import { DynamicTableColumn } from '../../shared/components/dynamic-table/dynamic-table.models';
import { ExportService } from '../../shared/services/export.service';
import { formatUiDate, formatUiDateTime } from '../../shared/utils/date-format';
import { ReportResult, ReportsService } from './reports.service';

interface ReportRow extends Record<string, unknown> {
  id?: string;
}
interface ReportDefinition {
  title: string;
  endpoint: string;
  columns: readonly DynamicTableColumn<ReportRow>[];
}
const col = (
  key: string,
  label: string,
  type: DynamicTableColumn<ReportRow>['type'] = 'text',
  sortable = true,
): DynamicTableColumn<ReportRow> => ({ key, label, type, sortable, filterable: type === 'text' });
const salesColumns = [
  col('invoiceNumber', 'Invoice'),
  col('invoiceDate', 'Date', 'date'),
  col('customerName', 'Customer'),
  col('categoryName', 'Category'),
  col('brandName', 'Brand'),
  col('totalAmount', 'Total', 'currency'),
  col('gstAmount', 'GST', 'currency'),
  col('paymentStatus', 'Status', 'status'),
];
const purchaseColumns = [
  col('invoiceNumber', 'Invoice'),
  col('invoiceDate', 'Date', 'date'),
  col('supplierName', 'Supplier'),
  col('totalAmount', 'Total', 'currency'),
  col('paidAmount', 'Paid', 'currency'),
  col('balanceAmount', 'Balance', 'currency'),
  col('paymentStatus', 'Status', 'status'),
];
const stockColumns = [
  col('productCode', 'Code'),
  col('productName', 'Product'),
  col('categoryName', 'Category'),
  col('brandName', 'Brand'),
  col('currentStock', 'Stock', 'number'),
  col('minimumStock', 'Minimum', 'number'),
  col('stockValue', 'Value', 'currency'),
];
const movementColumns = [
  col('occurredAt', 'Date', 'date'),
  col('productName', 'Product'),
  col('movementType', 'Type', 'status'),
  col('quantityIn', 'In', 'number'),
  col('quantityOut', 'Out', 'number'),
  col('balanceAfter', 'Balance', 'number'),
  col('reference', 'Reference'),
];
const profitColumns = [
  col('period', 'Period'),
  col('sales', 'Sales', 'currency'),
  col('salesReturns', 'Sales returns', 'currency'),
  col('purchases', 'Purchases', 'currency'),
  col('purchaseReturns', 'Purchase returns', 'currency'),
  col('expenses', 'Expenses', 'currency'),
  col('grossProfit', 'Gross profit', 'currency'),
  col('netProfit', 'Net profit', 'currency'),
];
const gstColumns = [
  col('hsnCode', 'HSN code'),
  col('taxableValue', 'Taxable value', 'currency'),
  col('cgst', 'CGST', 'currency'),
  col('sgst', 'SGST', 'currency'),
  col('igst', 'IGST', 'currency'),
  col('totalTax', 'Total GST', 'currency'),
];
const outstandingColumns = [
  col('partyName', 'Party'),
  col('invoiceNumber', 'Invoice'),
  col('invoiceDate', 'Date', 'date'),
  col('dueDate', 'Due date', 'date'),
  col('totalAmount', 'Invoice total', 'currency'),
  col('paidAmount', 'Paid', 'currency'),
  col('balanceAmount', 'Outstanding', 'currency'),
];
const REPORTS: Record<string, ReportDefinition> = {
  'daily-report': { title: 'Daily sales', endpoint: 'daily-sales', columns: salesColumns },
  'weekly-report': { title: 'Weekly sales', endpoint: 'weekly-sales', columns: salesColumns },
  'monthly-report': { title: 'Monthly sales', endpoint: 'monthly-sales', columns: salesColumns },
  'yearly-report': { title: 'Yearly sales', endpoint: 'yearly-sales', columns: salesColumns },
  'daily-purchase': {
    title: 'Daily purchases',
    endpoint: 'daily-purchases',
    columns: purchaseColumns,
  },
  'monthly-purchase': {
    title: 'Monthly purchases',
    endpoint: 'monthly-purchases',
    columns: purchaseColumns,
  },
  'sales-report': { title: 'Sales report', endpoint: 'sales', columns: salesColumns },
  'purchase-report': { title: 'Purchase report', endpoint: 'purchases', columns: purchaseColumns },
  'product-sales': {
    title: 'Product-wise sales',
    endpoint: 'product-sales',
    columns: [
      col('productCode', 'Code'),
      col('productName', 'Product'),
      col('quantitySold', 'Quantity', 'number'),
      col('revenue', 'Revenue', 'currency'),
      col('grossProfit', 'Gross profit', 'currency'),
    ],
  },
  'category-sales': {
    title: 'Category-wise sales',
    endpoint: 'category-sales',
    columns: [
      col('categoryName', 'Category'),
      col('invoiceCount', 'Invoices', 'number'),
      col('quantitySold', 'Quantity', 'number'),
      col('revenue', 'Revenue', 'currency'),
    ],
  },
  'brand-sales': {
    title: 'Brand-wise sales',
    endpoint: 'brand-sales',
    columns: [
      col('brandName', 'Brand'),
      col('invoiceCount', 'Invoices', 'number'),
      col('quantitySold', 'Quantity', 'number'),
      col('revenue', 'Revenue', 'currency'),
    ],
  },
  'stock-report': { title: 'Current stock', endpoint: 'stock', columns: stockColumns },
  'low-stock': { title: 'Low stock', endpoint: 'low-stock', columns: stockColumns },
  'stock-movement': {
    title: 'Stock movement',
    endpoint: 'stock-movement',
    columns: movementColumns,
  },
  'profit-and-loss': {
    title: 'Profit and loss',
    endpoint: 'profit-and-loss',
    columns: profitColumns,
  },
  'gst-report': { title: 'GST summary', endpoint: 'gst', columns: gstColumns },
  'supplier-outstanding': {
    title: 'Supplier outstanding',
    endpoint: 'supplier-outstanding',
    columns: outstandingColumns,
  },
  'customer-outstanding': {
    title: 'Customer outstanding',
    endpoint: 'customer-outstanding',
    columns: outstandingColumns,
  },
};

@Component({
  selector: 'app-reports-page',
  standalone: true,
  imports: [
    CommonModule,
    DynamicTableComponent,
    ReactiveFormsModule,
    MatButtonModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatMenuModule,
    RouterLink,
  ],
  templateUrl: './reports-page.component.html',
  styleUrl: './reports-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportsPageComponent {
  readonly feature = signal('sales-report');
  readonly definition = computed(() => REPORTS[this.feature()] ?? REPORTS['sales-report']);
  readonly rows = signal<readonly ReportRow[]>([]);
  readonly totals = signal<Record<string, number>>({});
  readonly summaryEntries = computed(() => {
    const totals = this.totals();
    if (
      ['daily-report', 'weekly-report', 'monthly-report', 'yearly-report', 'sales-report'].includes(
        this.feature(),
      )
    ) {
      return [
        { key: 'gstAmount', label: 'GST', value: totals['gstAmount'] ?? 0 },
        { key: 'amount', label: 'Amount', value: totals['amount'] ?? 0 },
        { key: 'totalAmount', label: 'Total Amount', value: totals['totalAmount'] ?? 0 },
      ];
    }
    return Object.entries(totals)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, value]) => ({ key, label: this.formatTotalLabel(key), value }));
  });
  readonly generatedAt = signal<string | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly hasRun = signal(false);
  readonly hasTotals = computed(() => Object.keys(this.totals()).length > 0);
  private parseDate = (value: string): Date => {
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day);
  };
  private today = (): string => {
    return new Date().toISOString().slice(0, 10);
  };
  private startOfMonth = (): string => {
    return `${new Date().toISOString().slice(0, 7)}-01`;
  };
  readonly form = inject(FormBuilder).nonNullable.group({
    from: [this.parseDate(this.startOfMonth()), Validators.required],
    to: [this.parseDate(this.today()), Validators.required],
  });

  private readonly route = inject(ActivatedRoute);
  private readonly reports = inject(ReportsService);
  private readonly exports = inject(ExportService);
  private readonly notifications = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.feature.set(params.get('feature') ?? 'sales-report');
      this.hasRun.set(false);
      this.rows.set([]);
      this.totals.set({});
      if (['daily-report', 'daily-purchase'].includes(this.feature()))
        this.setRange(this.today(), this.today());
      else if (this.feature() === 'weekly-report') this.setRange(this.daysAgo(6), this.today());
      else if (['monthly-report', 'monthly-purchase'].includes(this.feature()))
        this.setRange(this.startOfMonth(), this.today());
      else if (this.feature() === 'yearly-report')
        this.setRange(`${new Date().getFullYear()}-01-01`, this.today());
      else this.setRange(this.startOfMonth(), this.today());
      this.run();
    });
  }

  run = (): void => {
    this.form.markAllAsTouched();
    const { from, to } = this.form.getRawValue();
    if (this.form.invalid || from > to) {
      this.notifications.error('Choose a valid date range.');
      return;
    }
    this.loading.set(true);
    this.error.set(null);
    this.reports
      .run<ReportRow>(this.definition().endpoint, {
        from: this.formatDate(from),
        to: this.formatDate(to),
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result: ReportResult<ReportRow>) => {
          this.rows.set(result.rows);
          this.totals.set(result.totals ?? {});
          this.generatedAt.set(result.generatedAt);
          this.loading.set(false);
          this.hasRun.set(true);
        },
        error: () => {
          this.rows.set([]);
          this.error.set(
            'This report could not be loaded. Check the selected date range and try again.',
          );
          this.loading.set(false);
          this.hasRun.set(true);
        },
      });
  };

  exportCsv = (): void => {
    this.exports.toCsv(this.rowsForExport(), `inventra-${this.feature()}`);
  };
  print = (): void => {
    window.print();
  };
  exportPdf = (): void => {
    const columns = this.definition().columns;
    const rows = this.rows().map((row) => columns.map((column) => this.exportValue(row, column)));
    this.exports.toPdf(
      columns.map((column) => column.label),
      rows,
      `inventra-${this.feature()}`,
      this.definition().title,
    );
  };

  formatGeneratedAt = (value: string): string => {
    return formatUiDateTime(value);
  };
  formatTotalLabel = (key: string): string => {
    const label = key.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/^gst\b/i, 'GST');
    return label.charAt(0).toUpperCase() + label.slice(1);
  };

  private rowsForExport = (): Record<string, unknown>[] => {
    return this.rows().map((row) =>
      Object.fromEntries(
        this.definition().columns.map((column) => [
          column.label,
          column.type === 'date'
            ? formatUiDate(row[column.key] as string | null | undefined)
            : row[column.key],
        ]),
      ),
    );
  };
  private exportValue = (row: ReportRow, column: DynamicTableColumn<ReportRow>): string => {
    return String(
      column.type === 'date'
        ? formatUiDate(row[column.key] as string | null | undefined)
        : (row[column.key] ?? ''),
    );
  };
  private setRange = (from: string, to: string): void => {
    this.form.setValue({ from: this.parseDate(from), to: this.parseDate(to) });
  };
  private formatDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  private daysAgo = (count: number): string => {
    const date = new Date();
    date.setDate(date.getDate() - count);
    return date.toISOString().slice(0, 10);
  };
}
