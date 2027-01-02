import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { ConfirmationService } from '../../shared/services/confirmation.service';
import { DynamicFormComponent } from '../../shared/components/dynamic-form/dynamic-form.component';
import { DynamicFormField } from '../../shared/components/dynamic-form/dynamic-form.models';
import { DynamicTableComponent } from '../../shared/components/dynamic-table/dynamic-table.component';
import {
  DynamicTableAction,
  DynamicTableQuery,
  RowAction,
} from '../../shared/components/dynamic-table/dynamic-table.models';
import { PageResponse } from '../../core/models/api.models';
import { MasterDefinition, MasterRecord } from './master-data.models';
import { MASTER_DEFINITIONS } from './master-definitions';
import { MasterDataService } from './master-data.service';

@Component({
  selector: 'app-master-data-page',
  standalone: true,
  imports: [
    DynamicFormComponent,
    DynamicTableComponent,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './master-data-page.component.html',
  styleUrl: './master-data-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MasterDataPageComponent {
  readonly definition = signal<MasterDefinition | null>(null);
  readonly records = signal<readonly MasterRecord[]>([]);
  readonly totalCount = signal(0);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly formOpen = signal(false);
  readonly mode = signal<'add' | 'edit'>('add');
  readonly readOnly = signal(false);
  readonly selected = signal<MasterRecord | null>(null);
  readonly fields = signal<readonly DynamicFormField[]>([]);
  readonly actions = computed<readonly RowAction[]>(() => [
    'view',
    ...(this.auth.hasPermission(`${this.definition()?.permission}.update`)
      ? ['edit' as const]
      : []),
    ...(this.definition()?.allowDelete !== false &&
    this.auth.hasPermission(`${this.definition()?.permission}.delete`)
      ? ['delete' as const]
      : []),
  ]);
  readonly canCreate = computed(() =>
    this.auth.hasPermission(`${this.definition()?.permission}.create`),
  );
  private query: DynamicTableQuery = { page: 1, pageSize: 10 };

  private readonly route = inject(ActivatedRoute);
  private readonly masterData = inject(MasterDataService);
  private readonly auth = inject(AuthService);
  private readonly notifications = inject(NotificationService);
  private readonly confirmation = inject(ConfirmationService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const key = params.get('resource') ?? '';
      const definition = MASTER_DEFINITIONS[key];
      this.formOpen.set(false);
      this.mode.set('add');
      this.readOnly.set(false);
      this.selected.set(null);
      this.fields.set([]);
      this.definition.set(definition ?? null);
      this.records.set([]);
      if (!definition) return;
      this.fields.set(definition.fields);
      this.load({ page: 1, pageSize: 10 });
    });
  }

  load = (query: DynamicTableQuery = this.query): void => {
    const definition = this.definition();
    if (!definition) return;
    this.query = query;
    if (!query.suppressLoading) this.loading.set(true);
    this.error.set(null);
    this.masterData
      .list(definition.endpoint, query)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (page: PageResponse<MasterRecord>) => {
          this.records.set(page.items);
          this.totalCount.set(page.totalCount);
          this.loading.set(false);
        },
        error: () => {
          this.error.set(`${definition.title} could not be loaded. Try again later.`);
          this.loading.set(false);
        },
      });
  };

  startCreate = (): void => {
    const definition = this.definition();
    if (!definition || !this.canCreate()) return;
    this.selected.set(null);
    this.mode.set('add');
    this.readOnly.set(false);
    this.fields.set(definition.fields);
    this.formOpen.set(true);
    this.loadDynamicOptions(definition);
  };

  handleAction = (event: DynamicTableAction<MasterRecord>): void => {
    const definition = this.definition();
    if (!definition) return;
    if (event.action === 'delete') {
      if (!this.auth.hasPermission(`${definition.permission}.delete`)) return;
      const recordName = String(event.row['name'] ?? event.row['code'] ?? event.row['id']).trim();
      this.confirmation
        .confirm({
          title: `Delete ${definition.singular.toLowerCase()}?`,
          message: `“${recordName}” may be in use by other records. This deletion cannot be undone.`,
          confirmLabel: 'Delete',
          destructive: true,
        })
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((confirmed) => {
          if (!confirmed) return;
          this.masterData
            .delete(definition.endpoint, event.row.id)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
              next: () => {
                this.notifications.success(`${definition.singular} deleted.`);
                this.load();
              },
              error: () => this.notifications.error(`${definition.singular} could not be deleted.`),
            });
        });
      return;
    }
    if (event.action === 'edit' && !this.auth.hasPermission(`${definition.permission}.update`))
      return;
    this.selected.set(event.row);
    this.mode.set('edit');
    this.readOnly.set(event.action === 'view');
    this.fields.set(this.fieldsForSelectedRecord(definition));
    this.formOpen.set(true);
    this.loadDynamicOptions(definition);
  };

  submit = (value: Record<string, unknown>): void => {
    const definition = this.definition();
    if (!definition || this.readOnly()) {
      this.closeForm();
      return;
    }
    const selected = this.selected();
    if (!(selected ? this.auth.hasPermission(`${definition.permission}.update`) : this.canCreate()))
      return;
    const request = { ...value };
    request['status'] = value['status'] === true ? 'Active' : 'Inactive';
    if (definition.endpoint === 'units' && request['decimalPlaces'] == null)
      request['decimalPlaces'] = 0;
    delete request['id'];
    delete request['categoryName'];
    delete request['outstanding'];
    if (['categories', 'customers', 'suppliers', 'stock-locations', 'roles'].includes(definition.endpoint))
      delete request['code'];
    const request$ = selected
      ? this.masterData.update(definition.endpoint, selected.id, request)
      : this.masterData.create(definition.endpoint, request);
    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.notifications.success(`${definition.singular} ${selected ? 'updated' : 'created'}.`);
        this.closeForm();
        this.load();
      },
      error: () =>
        this.notifications.error(
          `${definition.singular} could not be saved. Review the fields and try again.`,
        ),
    });
  };

  initialValue = (): Record<string, unknown> => {
    const selected = this.selected();
    return selected
      ? {
          ...selected,
          categoryIds: selected['categoryIds'] ?? [],
          status: String(selected['status']).toLowerCase() === 'active',
        }
      : { status: true, ...(this.definition()?.endpoint === 'brands' ? { categoryIds: [] } : {}) };
  };
  closeForm = (): void => {
    this.formOpen.set(false);
    this.selected.set(null);
  };

  private fieldsForSelectedRecord = (
    definition: MasterDefinition,
  ): readonly DynamicFormField[] => {
    const prefixes: Record<string, string> = {
      categories: 'Category',
      customers: 'Customer',
      suppliers: 'Supplier',
      'stock-locations': 'Stock location',
      roles: 'Role',
    };
    const label = prefixes[definition.endpoint];
    if (!label) return definition.fields;
    const codeField: DynamicFormField = {
      name: 'code',
      label: `${label} code`,
      type: 'text',
      required: false,
      disabled: true,
      row: 1,
      columns: 2,
      columnSpan: 1,
    };
    return [
      codeField,
      ...definition.fields.map((field) => ({
        ...field,
        row: field.row + 1,
      })),
    ];
  };

  private loadDynamicOptions = (definition: MasterDefinition): void => {
    const categoryFields = definition.fields.some(
      (item) => item.name === 'categoryId' || item.name === 'categoryIds',
    );
    if (categoryFields) {
      this.masterData
        .options('lookups/categories')
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (options) =>
            this.fields.set(
              definition.fields.map((item) =>
                item.name === 'categoryId' || item.name === 'categoryIds'
                  ? { ...item, options }
                  : item,
              ),
            ),
          error: () => this.notifications.error('Category options could not be loaded.'),
        });
    }
    if (definition.endpoint === 'employees') {
      this.masterData
        .options('lookups/employee-users', { employeeId: this.selected()?.['id'] })
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (options) =>
            this.fields.set(
              definition.fields.map((item) => (item.name === 'userId' ? { ...item, options } : item)),
            ),
          error: () => this.notifications.error('Login account options could not be loaded.'),
        });
    }
  };
}
