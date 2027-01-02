import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  OnInit,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { Subject, distinctUntilChanged, map, of, switchMap, timer } from 'rxjs';
import { ExportService } from '../../services/export.service';
import {
  DynamicTableAction,
  DynamicTableColumn,
  DynamicTableQuery,
  RowAction,
} from './dynamic-table.models';
import { formatUiDate } from '../../utils/date-format';

const CURRENCY_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});
const NUMBER_FORMATTER = new Intl.NumberFormat('en-IN');

@Component({
  selector: 'app-dynamic-table',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatIconModule, MatMenuModule],
  templateUrl: './dynamic-table.component.html',
  styleUrl: './dynamic-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DynamicTableComponent<T extends object> implements OnInit {
  readonly columns = input.required<readonly DynamicTableColumn<T>[]>();
  readonly rows = input<readonly T[], readonly T[] | null | undefined>([], {
    transform: (rows) => rows ?? [],
  });
  readonly loading = input(false);
  readonly error = input<string | null>(null);
  readonly totalCount = input<number>();
  readonly pageSizeOptions = input<readonly number[]>([10, 25, 50]);
  readonly serverSide = input(false);
  readonly exportFileName = input('inventra-export');
  readonly actions = input<readonly RowAction[]>(['view', 'edit', 'delete']);
  readonly passwordResetPendingUserIds = input<ReadonlySet<number>>(new Set());
  readonly rowAction = output<DynamicTableAction<T>>();
  readonly queryChange = output<DynamicTableQuery>();

  readonly searchTerm = signal('');
  readonly appliedSearchTerm = signal('');
  readonly pageIndex = signal(0);
  readonly pageSize = signal(10);
  readonly hiddenColumns = signal<string[]>([]);
  readonly sort = signal<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  readonly visibleColumns = computed(() =>
    this.columns().filter((column) => !this.hiddenColumns().includes(column.key)),
  );
  readonly displayRows = computed(() => {
    let result = [...this.rows()];
    if (!this.serverSide()) {
      const term = this.searchTerm().trim().toLocaleLowerCase();
      if (term)
        result = result.filter((row) =>
          this.columns().some((column) => this.flexibleMatches(this.value(row, column.key), term)),
        );
      const sort = this.sort();
      if (sort) {
        const column = this.columns().find((item) => item.key === sort.key);
        result.sort(
          (left, right) =>
            this.compareValues(
              this.value(left, sort.key),
              this.value(right, sort.key),
              column?.type,
            ) * (sort.direction === 'asc' ? 1 : -1),
        );
      }
      const start = this.pageIndex() * this.pageSize();
      result = result.slice(start, start + this.pageSize());
    }
    return result;
  });
  readonly total = computed(() => this.totalCount() ?? this.rows().length);
  readonly pageCount = computed(() => Math.max(1, Math.ceil(this.total() / this.pageSize())));
  readonly exportEnabled = computed(() =>
    !this.loading() && !this.error() && this.total() > 0,
  );

  private readonly exports = inject(ExportService);
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly serverSearchChanges = new Subject<{ term: string; immediate: boolean }>();
  private pendingServerExport: 'excel' | 'csv' | 'pdf' | null = null;
  private serverExportBaselineRows: readonly T[] | null = null;
  private serverExportPageSize = 10;
  private serverExportPageIndex = 0;

  constructor() {
    this.serverSearchChanges
      .pipe(
        switchMap(({ term, immediate }) =>
          immediate ? of(term) : timer(300).pipe(map(() => term)),
        ),
        distinctUntilChanged(),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe((term) => {
        this.appliedSearchTerm.set(term);
        this.emitQuery();
      });
    effect(() => {
      const rows = this.rows();
      const format = this.pendingServerExport;
      if (!format || rows === this.serverExportBaselineRows) return;

      this.pendingServerExport = null;
      this.exportFormat(format, rows, true);
      this.pageSize.set(this.serverExportPageSize);
      this.pageIndex.set(this.serverExportPageIndex);
      queueMicrotask(() => this.emitQuery());
    });
  }

  @HostListener('document:click', ['$event'])
  closeColumnPicker = (event: MouseEvent): void => {
    const picker =
      this.elementRef.nativeElement.querySelector<HTMLDetailsElement>('.column-picker');
    if (picker && event.target instanceof Node && !picker.contains(event.target))
      picker.open = false;
    const exportPicker =
      this.elementRef.nativeElement.querySelector<HTMLDetailsElement>('.export-picker');
    if (exportPicker && event.target instanceof Node && !exportPicker.contains(event.target))
      exportPicker.open = false;
  };

  ngOnInit(): void {
    this.hiddenColumns.set(
      this.columns()
        .filter((column) => column.visible === false)
        .map((column) => column.key),
    );
  }

  value = (row: T, key: string): string => {
    const value = (row as Record<string, unknown>)[key];
    return value === null || value === undefined ? '' : String(value);
  };

  private flexibleMatches = (text: string, query: string): boolean => {
    const normalize = (value: string): string =>
      value.toLocaleLowerCase().replace(/[^a-z0-9]+/g, '');
    const compactText = normalize(text);
    const compactQuery = normalize(query);
    if (!compactQuery) return true;
    if (compactText.includes(compactQuery)) return true;

    const chunks = (value: string): readonly string[] =>
      value.toLocaleLowerCase().match(/[a-z]+|\d+/g) ?? [];
    const textChunks = chunks(text);
    const queryChunks = chunks(query);
    if (queryChunks.length === 0) return false;

    return queryChunks.every((queryChunk) =>
      textChunks.some(
        (textChunk) => textChunk.includes(queryChunk) || queryChunk.includes(textChunk),
      ),
    );
  };

  private compareValues = (
    left: string,
    right: string,
    type?: DynamicTableColumn<T>['type'],
  ): number => {
    if (type === 'number' || type === 'currency') {
      const leftNumber = Number(left);
      const rightNumber = Number(right);
      if (Number.isFinite(leftNumber) && Number.isFinite(rightNumber))
        return leftNumber === rightNumber ? 0 : leftNumber < rightNumber ? -1 : 1;
    }
    return left.localeCompare(right, undefined, { sensitivity: 'base' });
  };

  formatted = (row: T, column: DynamicTableColumn<T>): string => {
    const raw = (row as Record<string, unknown>)[column.key];
    if (raw === null || raw === undefined || raw === '') return '—';
    if (column.type === 'currency') return CURRENCY_FORMATTER.format(Number(raw));
    if (column.type === 'number') return NUMBER_FORMATTER.format(Number(raw));
    if (column.type === 'date') return formatUiDate(String(raw));
    return String(raw);
  };

  setSearch = (value: string): void => {
    this.searchTerm.set(value);
    this.pageIndex.set(0);
    if (this.serverSide()) {
      this.serverSearchChanges.next({ term: value.trim(), immediate: false });
      return;
    }
    this.appliedSearchTerm.set(value.trim());
    this.emitQuery();
  };

  applySearch = (event: Event): void => {
    event.preventDefault();
    this.pageIndex.set(0);
    if (this.serverSide()) {
      this.serverSearchChanges.next({ term: this.searchTerm().trim(), immediate: true });
      return;
    }
    this.appliedSearchTerm.set(this.searchTerm().trim());
    this.emitQuery();
  };

  toggleSort = (column: DynamicTableColumn<T>): void => {
    if (!column.sortable) return;
    this.sort.update((current) =>
      current?.key === column.key
        ? { key: column.key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
        : { key: column.key, direction: 'asc' },
    );
    this.pageIndex.set(0);
    this.emitQuery();
  };

  changePage = (delta: number): void => {
    const next = Math.min(this.pageCount() - 1, Math.max(0, this.pageIndex() + delta));
    this.pageIndex.set(next);
    this.emitQuery();
  };

  changePageSize = (value: number): void => {
    this.pageSize.set(value);
    this.pageIndex.set(0);
    this.emitQuery();
  };

  toggleColumn = (key: string): void => {
    this.hiddenColumns.update((hidden) =>
      hidden.includes(key) ? hidden.filter((item) => item !== key) : [...hidden, key],
    );
  };

  action = (action: RowAction, row: T): void => {
    this.rowAction.emit({ action, row });
    if (action === 'view' || action === 'edit') {
      const pageContent = this.elementRef.nativeElement.closest<HTMLElement>('.page-content');
      if (pageContent)
        requestAnimationFrame(() => pageContent.scrollTo({ top: 0, behavior: 'smooth' }));
    }
  };

  passwordResetPending = (row: T): boolean => {
    if (!('id' in row) || typeof row.id !== 'number') return false;
    return this.passwordResetPendingUserIds().has(row.id);
  };

  exportExcel = (): void => {
    if (!this.exportEnabled()) return;
    this.exportFormat('excel', this.rows());
  };

  exportCsv = (): void => {
    if (!this.exportEnabled()) return;
    this.exportFormat('csv', this.rows());
  };

  exportPdf = (): void => {
    if (!this.exportEnabled()) return;
    this.exportFormat('pdf', this.rows());
  };

  preventDisabledExport = (event: MouseEvent): void => {
    if (this.exportEnabled()) return;
    event.preventDefault();
    event.stopPropagation();
  };

  closeExportPicker = (): void => {
    const picker =
      this.elementRef.nativeElement.querySelector<HTMLDetailsElement>('.export-picker');
    if (picker) picker.open = false;
  };

  private exportFormat = (
    format: 'excel' | 'csv' | 'pdf',
    rows: readonly T[],
    serverExportResult = false,
  ): void => {
    if (this.serverSide() && !serverExportResult) {
      this.requestServerExport(format);
      return;
    }
    const columns = this.visibleColumns();
    const exportRows = this.exportRows(rows);
    if (format === 'excel')
      this.exports.toExcel(
        exportRows.map((row) =>
          Object.fromEntries(columns.map((column) => [column.label, row[column.key]])),
        ),
        this.exportFileName(),
      );
    else if (format === 'csv')
      this.exports.toCsv(
        exportRows.map((row) =>
          Object.fromEntries(columns.map((column) => [column.label, row[column.key]])),
        ),
        this.exportFileName(),
      );
    else
      this.exports.toPdf(
        columns.map((column) => column.label),
        exportRows.map((row) => columns.map((column) => row[column.key])),
        this.exportFileName(),
        this.exportFileName(),
      );
  };

  private requestServerExport = (format: 'excel' | 'csv' | 'pdf'): void => {
    const totalCount = this.totalCount() ?? this.rows().length;
    if (totalCount <= 0) return;
    this.pendingServerExport = format;
    this.serverExportBaselineRows = this.rows();
    this.serverExportPageSize = this.pageSize();
    this.serverExportPageIndex = this.pageIndex();
    this.pageSize.set(totalCount);
    this.pageIndex.set(0);
    const sort = this.sort();
    this.queryChange.emit({
      page: 1,
      pageSize: totalCount,
      ...(sort ? { sortBy: sort.key, sortDirection: sort.direction } : {}),
      ...(this.appliedSearchTerm() ? { search: this.appliedSearchTerm() } : {}),
    });
  };

  private exportRows = (source: readonly T[]): Record<string, string>[] =>
    source.map((row) =>
      Object.fromEntries(
        this.visibleColumns().map((column) => [
          column.key,
          column.type === 'date' || column.type === 'currency' || column.type === 'number'
            ? this.formatted(row, column)
            : this.value(row, column.key),
        ]),
      ),
    );

  private emitQuery = (): void => {
    const sort = this.sort();
    this.queryChange.emit({
      page: this.pageIndex() + 1,
      pageSize: this.pageSize(),
      ...(sort ? { sortBy: sort.key, sortDirection: sort.direction } : {}),
      ...(this.appliedSearchTerm() ? { search: this.appliedSearchTerm() } : {}),
      suppressLoading: !!this.appliedSearchTerm(),
    });
  };
}
