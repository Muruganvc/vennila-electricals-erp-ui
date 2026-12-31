import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BaseChartDirective } from 'ng2-charts';
import {
  CategoryScale,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
  ChartData,
  ChartOptions,
} from 'chart.js';
import { provideCharts } from 'ng2-charts';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { DynamicTableComponent } from '../../shared/components/dynamic-table/dynamic-table.component';
import { DynamicTableColumn } from '../../shared/components/dynamic-table/dynamic-table.models';
import { DashboardService } from './dashboard.service';
import { DashboardSummary, DashboardTransaction, TopSellingProduct } from './dashboard.models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [BaseChartDirective, DynamicTableComponent, MatButtonModule, MatIconModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
  providers: [
    provideCharts({
      registerables: [
        CategoryScale,
        Filler,
        Legend,
        LinearScale,
        LineController,
        LineElement,
        PointElement,
        Tooltip,
      ],
    }),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {
  readonly summary = signal<DashboardSummary | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly transactionColumns: readonly DynamicTableColumn<DashboardTransaction>[] = [
    { key: 'reference', label: 'Invoice', sortable: true, filterable: true },
    { key: 'partyName', label: 'Customer / Supplier', sortable: true, filterable: true },
    { key: 'date', label: 'Date', type: 'date', sortable: true },
    { key: 'amount', label: 'Amount', type: 'currency', sortable: true },
    { key: 'status', label: 'Status', type: 'status' },
  ];
  readonly topProductColumns: readonly DynamicTableColumn<TopSellingProduct>[] = [
    { key: 'productName', label: 'Product', sortable: true },
    { key: 'productCode', label: 'Code' },
    { key: 'quantitySold', label: 'Units sold', type: 'number', sortable: true },
    { key: 'revenue', label: 'Revenue', type: 'currency', sortable: true },
  ];
  readonly chartData = computed<ChartData<'line'>>(() => {
    const chart = this.summary()?.salesPurchases;
    return {
      labels: chart?.labels ?? [],
      datasets: [
        {
          label: 'Sales',
          data: chart?.sales ?? [],
          borderColor: '#18866b',
          backgroundColor: '#18866b1b',
          fill: true,
          tension: 0.35,
          pointRadius: 2,
        },
        {
          label: 'Purchases',
          data: chart?.purchases ?? [],
          borderColor: '#e2a342',
          backgroundColor: '#e2a34216',
          fill: true,
          tension: 0.35,
          pointRadius: 2,
        },
      ],
    };
  });
  readonly chartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    plugins: {
      legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 7, padding: 18 } },
    },
    scales: {
      x: { grid: { display: false } },
      y: { beginAtZero: true, grid: { color: '#edf0f2' } },
    },
  };
  readonly metricCards = computed(() => {
    const data = this.summary();
    if (!data) return [];
    return [
      {
        label: 'Total products',
        value: this.number(data.totalProducts),
        icon: 'inventory_2',
        tone: 'green',
        note: 'Active product catalogue',
      },
      {
        label: 'Categories',
        value: this.number(data.totalCategories),
        icon: 'category',
        tone: 'blue',
        note: 'Across product ranges',
      },
      {
        label: 'Stock valuation',
        value: this.currency(data.totalStockValue),
        icon: 'account_balance_wallet',
        tone: 'violet',
        note: 'Current inventory value',
      },
      {
        label: "Today's sales",
        value: this.currency(data.todaysSales),
        icon: 'trending_up',
        tone: 'green',
        note: 'Sales recorded today',
      },
      {
        label: "Today's purchases",
        value: this.currency(data.todaysPurchases),
        icon: 'shopping_cart',
        tone: 'amber',
        note: 'Purchases recorded today',
      },
      {
        label: 'Monthly sales',
        value: this.currency(data.monthlySales),
        icon: 'bar_chart',
        tone: 'blue',
        note: 'Current month to date',
      },
      {
        label: 'Monthly purchases',
        value: this.currency(data.monthlyPurchases),
        icon: 'receipt_long',
        tone: 'violet',
        note: 'Current month to date',
      },
      {
        label: 'Low / out of stock',
        value: `${this.number(data.lowStockProducts)} / ${this.number(data.outOfStockProducts)}`,
        icon: 'warning_amber',
        tone: 'red',
        note: 'Reorder attention needed',
      },
    ];
  });

  private readonly dashboard = inject(DashboardService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.load();
  }

  load = (): void => {
    this.loading.set(true);
    this.error.set(null);
    this.dashboard
      .getSummary()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (summary) => {
          this.summary.set(summary);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Dashboard data could not be loaded. Try again later.');
          this.loading.set(false);
        },
      });
  };

  currency = (value: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);
  };
  number = (value: number): string => {
    return new Intl.NumberFormat('en-IN').format(value);
  };
}
