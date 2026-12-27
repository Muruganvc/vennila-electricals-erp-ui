import { ChangeDetectionStrategy, Component, ElementRef, HostListener, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { ExportService } from '../../services/export.service';
import { DynamicTableAction, DynamicTableColumn, DynamicTableQuery, RowAction } from './dynamic-table.models';
import { formatUiDate } from '../../utils/date-format';

@Component({
  selector: 'app-dynamic-table',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatCheckboxModule, MatIconModule],
  templateUrl: './dynamic-table.component.html',
  styleUrl: './dynamic-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DynamicTableComponent<T extends object> implements OnInit {
  readonly columns = input.required<readonly DynamicTableColumn<T>[]>();
  readonly rows = input<readonly T[]>([]);
  readonly loading = input(false);
  readonly error = input<string | null>(null);
  readonly totalCount = input<number>();
  readonly pageSizeOptions = input<readonly number[]>([10, 25, 50]);
  readonly serverSide = input(false);
  readonly exportFileName = input('inventra-export');
  readonly actions = input<readonly RowAction[]>(['view', 'edit', 'delete']);
  readonly rowAction = output<DynamicTableAction<T>>();
  readonly queryChange = output<DynamicTableQuery>();
  readonly selectionChange = output<readonly T[]>();

  readonly searchTerm = signal('');
  readonly appliedSearchTerm = signal('');
  readonly pageIndex = signal(0);
  readonly pageSize = signal(10);
  readonly hiddenColumns = signal<string[]>([]);
  readonly sort = signal<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  readonly selected = signal<Set<T>>(new Set<T>());
  readonly visibleColumns = computed(() => this.columns().filter((column) => !this.hiddenColumns().includes(column.key)));
  readonly displayRows = computed(() => {
    let result = [...this.rows()];
    if (!this.serverSide()) {
      const term = this.searchTerm().trim().toLocaleLowerCase();
      if (term) result = result.filter((row) => this.columns().some((column) => this.value(row, column.key).toLocaleLowerCase().includes(term)));
      const sort = this.sort();
      if (sort) {
        const column = this.columns().find((item) => item.key === sort.key);
        result.sort((left, right) => this.compareValues(this.value(left, sort.key), this.value(right, sort.key), column?.type) * (sort.direction === 'asc' ? 1 : -1));
      }
      const start = this.pageIndex() * this.pageSize();
      result = result.slice(start, start + this.pageSize());
    }
    return result;
  });
  readonly total = computed(() => this.totalCount() ?? this.rows().length);
  readonly pageCount = computed(() => Math.max(1, Math.ceil(this.total() / this.pageSize())));

  private readonly exports = inject(ExportService);
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);

  @HostListener('document:click', ['$event'])
  closeColumnPicker = (event: MouseEvent): void => {
    const picker = this.elementRef.nativeElement.querySelector<HTMLDetailsElement>('.column-picker');
    if (picker && event.target instanceof Node && !picker.contains(event.target)) picker.open = false;
  };

  ngOnInit(): void {
    this.hiddenColumns.set(this.columns().filter((column) => column.visible === false).map((column) => column.key));
  }

  value = (row: T, key: string): string => {
    const value = (row as Record<string, unknown>)[key];
    return value === null || value === undefined ? '' : String(value);
  };

  private compareValues = (left: string, right: string, type?: DynamicTableColumn<T>['type']): number => {
    if (type === 'number' || type === 'currency') {
      const leftNumber = Number(left);
      const rightNumber = Number(right);
      if (Number.isFinite(leftNumber) && Number.isFinite(rightNumber)) return leftNumber === rightNumber ? 0 : leftNumber < rightNumber ? -1 : 1;
    }
    return left.localeCompare(right, undefined, { sensitivity: 'base' });
  };

  formatted = (row: T, column: DynamicTableColumn<T>): string => {
    const raw = (row as Record<string, unknown>)[column.key];
    if (raw === null || raw === undefined || raw === '') return '—';
    if (column.type === 'currency') return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(raw));
    if (column.type === 'number') return new Intl.NumberFormat('en-IN').format(Number(raw));
    if (column.type === 'date') return formatUiDate(String(raw));
    return String(raw);
  };

  setSearch = (value: string): void => {
    this.searchTerm.set(value);
    if (!this.serverSide()) {
      this.pageIndex.set(0);
      this.appliedSearchTerm.set(value.trim());
      this.emitQuery();
    }
  };

  applySearch = (event: Event): void => {
    event.preventDefault();
    this.pageIndex.set(0);
    this.appliedSearchTerm.set(this.searchTerm().trim());
    this.emitQuery();
  };

  toggleSort = (column: DynamicTableColumn<T>): void => {
    if (!column.sortable) return;
    this.sort.update((current) => current?.key === column.key
      ? { key: column.key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
      : { key: column.key, direction: 'asc' });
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
    this.hiddenColumns.update((hidden) => hidden.includes(key) ? hidden.filter((item) => item !== key) : [...hidden, key]);
  };

  toggleRow = (row: T, checked: boolean): void => {
    this.selected.update((current) => {
      const next = new Set(current);
      checked ? next.add(row) : next.delete(row);
      this.selectionChange.emit([...next]);
      return next;
    });
  };

  togglePage = (checked: boolean): void => {
    const next = new Set(this.selected());
    for (const row of this.displayRows()) checked ? next.add(row) : next.delete(row);
    this.selected.set(next);
    this.selectionChange.emit([...next]);
  };

  isSelected = (row: T): boolean => { return this.selected().has(row); };
  pageIsSelected = (): boolean => { return this.displayRows().length > 0 && this.displayRows().every((row) => this.isSelected(row)); };
  action = (action: RowAction, row: T): void => {
    this.rowAction.emit({ action, row });
    if (action === 'view' || action === 'edit') {
      const pageContent = this.elementRef.nativeElement.closest<HTMLElement>('.page-content');
      if (pageContent) requestAnimationFrame(() => pageContent.scrollTo({ top: 0, behavior: 'smooth' }));
    }
  };

  exportExcel = (): void => {
    const rows = this.rows().map((row) => Object.fromEntries(this.visibleColumns().map((column) => [
      column.label,
      column.type === 'date' ? this.formatted(row, column) : (row as Record<string, unknown>)[column.key],
    ])));
    this.exports.toExcel(rows, this.exportFileName());
  };

  private emitQuery = (): void => {
    const sort = this.sort();
    this.queryChange.emit({
      page: this.pageIndex() + 1,
      pageSize: this.pageSize(),
      ...(sort ? { sortBy: sort.key, sortDirection: sort.direction } : {}),
      ...(this.appliedSearchTerm() ? { search: this.appliedSearchTerm() } : {}),
    });
  };
}
