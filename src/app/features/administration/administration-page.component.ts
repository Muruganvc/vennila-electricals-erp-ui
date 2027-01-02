import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { Observable, finalize, timer } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { CompanyProfile, CompanyProfileService } from '../../core/services/company-profile.service';
import { NotificationService } from '../../core/services/notification.service';
import { ConfirmationService } from '../../shared/services/confirmation.service';
import { FileDownloadService } from '../../shared/services/file-download.service';
import { DynamicFormComponent } from '../../shared/components/dynamic-form/dynamic-form.component';
import { DynamicFormField } from '../../shared/components/dynamic-form/dynamic-form.models';
import { DynamicTableComponent } from '../../shared/components/dynamic-table/dynamic-table.component';
import {
  DynamicTableAction,
  DynamicTableColumn,
  DynamicTableQuery,
  RowAction,
} from '../../shared/components/dynamic-table/dynamic-table.models';
import { TEN_DIGIT_PHONE_NUMBER_PATTERN } from '../../shared/utils/phone-number';
import { AdministrationService, AdminRecord } from './administration.service';
import { PageResponse } from '../../core/models/api.models';

interface AdminDefinition {
  title: string;
  singular: string;
  resource: string;
  permission: string;
  columns: readonly DynamicTableColumn<AdminRecord>[];
  fields: readonly DynamicFormField[];
}
const passwordMatches: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  control.value === control.parent?.get('newPassword')?.value ? null : { passwordMismatch: true };
const statusField: DynamicFormField = {
  name: 'status',
  label: 'Active',
  type: 'checkbox',
  row: 3,
  columns: 2,
  columnSpan: 1,
  defaultValue: true,
};
const defs: Record<string, AdminDefinition> = {
  users: {
    title: 'Users',
    singular: 'User',
    resource: 'users',
    permission: 'users',
    columns: [
      { key: 'userName', label: 'Username', sortable: true, filterable: true },
      { key: 'displayName', label: 'Name', sortable: true, filterable: true },
      { key: 'email', label: 'Email', sortable: true, filterable: true },
      { key: 'roleNames', label: 'Roles' },
      { key: 'lastLoginAt', label: 'Last login', type: 'date' },
      { key: 'status', label: 'Status', type: 'status' },
    ],
    fields: [
      {
        name: 'userName',
        label: 'Username',
        type: 'text',
        required: true,
        row: 1,
        columns: 2,
        columnSpan: 1,
        validators: [Validators.maxLength(64)],
      },
      {
        name: 'displayName',
        label: 'Display name',
        type: 'text',
        required: true,
        row: 1,
        columns: 2,
        columnSpan: 1,
      },
      {
        name: 'email',
        label: 'Email',
        type: 'text',
        required: true,
        row: 2,
        columns: 2,
        columnSpan: 1,
        validators: [Validators.email],
      },
      {
        name: 'roleIds',
        label: 'Roles',
        type: 'select',
        required: true,
        row: 2,
        columns: 2,
        columnSpan: 1,
        multiple: true,
      },
      statusField,
    ],
  },
  roles: {
    title: 'Roles',
    singular: 'Role',
    resource: 'roles',
    permission: 'roles',
    columns: [
      { key: 'code', label: 'Role code', sortable: true },
      { key: 'name', label: 'Role', sortable: true, filterable: true },
      { key: 'roleLevel', label: 'Access level', type: 'number', sortable: true },
      { key: 'userCount', label: 'Users', type: 'number' },
      { key: 'permissionCount', label: 'Permissions', type: 'number' },
      { key: 'status', label: 'Status', type: 'status' },
    ],
    fields: [
      {
        name: 'name',
        label: 'Role name',
        type: 'text',
        required: true,
        row: 1,
        columns: 2,
        columnSpan: 1,
      },
      {
        name: 'description',
        label: 'Description',
        type: 'textarea',
        row: 2,
        columns: 1,
        columnSpan: 1,
      },
      {
        name: 'permissionIds',
        label: 'Permissions',
        type: 'select',
        required: true,
        row: 3,
        columns: 1,
        columnSpan: 1,
        multiple: true,
      },
      { ...statusField, row: 4 },
    ],
  },
  permissions: {
    title: 'Permissions',
    singular: 'Permission',
    resource: 'permissions',
    permission: 'permissions',
    columns: [
      { key: 'key', label: 'Permission key', sortable: true, filterable: true },
      { key: 'name', label: 'Permission', sortable: true, filterable: true },
      { key: 'description', label: 'Description' },
      { key: 'category', label: 'Area', sortable: true },
    ],
    fields: [
      {
        name: 'key',
        label: 'Permission key',
        type: 'text',
        required: true,
        row: 1,
        columns: 2,
        columnSpan: 1,
        validators: [Validators.pattern(/^[a-z0-9.-]+$/)],
      },
      {
        name: 'name',
        label: 'Permission name',
        type: 'text',
        required: true,
        row: 1,
        columns: 2,
        columnSpan: 1,
      },
      {
        name: 'category',
        label: 'Area',
        type: 'text',
        required: true,
        row: 2,
        columns: 2,
        columnSpan: 1,
      },
      {
        name: 'description',
        label: 'Description',
        type: 'textarea',
        row: 2,
        columns: 2,
        columnSpan: 1,
      },
    ],
  },
  settings: {
    title: 'Application settings',
    singular: 'Setting',
    resource: 'settings',
    permission: 'settings',
    columns: [
      { key: 'key', label: 'Setting key', sortable: true, filterable: true },
      { key: 'value', label: 'Value' },
      { key: 'description', label: 'Description' },
      { key: 'updatedAt', label: 'Last updated', type: 'date' },
    ],
    fields: [
      {
        name: 'key',
        label: 'Setting key',
        type: 'text',
        required: true,
        row: 1,
        columns: 2,
        columnSpan: 1,
      },
      {
        name: 'value',
        label: 'Setting value',
        type: 'textarea',
        required: true,
        row: 1,
        columns: 2,
        columnSpan: 1,
      },
      {
        name: 'description',
        label: 'Description',
        type: 'textarea',
        row: 2,
        columns: 1,
        columnSpan: 1,
      },
    ],
  },
};

@Component({
  selector: 'app-administration-page',
  standalone: true,
  imports: [
    DynamicFormComponent,
    DynamicTableComponent,
    MatButtonModule,
    MatIconModule,
    RouterLink,
  ],
  templateUrl: './administration-page.component.html',
  styleUrl: './administration-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdministrationPageComponent {
  readonly feature = signal('users');
  readonly definition = computed(() => defs[this.feature()] ?? null);
  readonly pageTitle = computed(
    () =>
      this.definition()?.title ??
      (this.isPassword()
        ? 'Change password'
        : this.isCompany()
          ? 'Company profile'
          : 'Profile settings'),
  );
  readonly isPassword = computed(() => this.feature() === 'change-password');
  readonly isProfile = computed(() => this.feature() === 'profile');
  readonly isCompany = computed(() => this.feature() === 'company');
  readonly companyProfile = signal<CompanyProfile | null>(null);
  readonly companyFields: readonly DynamicFormField[] = [
    {
      name: 'companyName',
      label: 'Company name',
      type: 'text',
      required: true,
      row: 1,
      columns: 2,
      columnSpan: 1,
      validators: [Validators.maxLength(120)],
    },
    {
      name: 'legalName',
      label: 'Registered legal name',
      type: 'text',
      required: true,
      row: 1,
      columns: 2,
      columnSpan: 1,
      validators: [Validators.maxLength(160)],
    },
    {
      name: 'gstNumber',
      label: 'GSTIN',
      type: 'text',
      row: 2,
      columns: 3,
      columnSpan: 1,
      validators: [Validators.pattern(/^[0-9A-Z]{15}$/)],
    },
    {
      name: 'phone',
      label: 'Business phone',
      type: 'tel',
      placeholder: '10-digit phone number',
      row: 2,
      columns: 3,
      columnSpan: 1,
      validators: [Validators.pattern(TEN_DIGIT_PHONE_NUMBER_PATTERN)],
      validationMessages: { pattern: 'Enter a 10-digit phone number.' },
    },
    {
      name: 'email',
      label: 'Business email',
      type: 'text',
      row: 2,
      columns: 3,
      columnSpan: 1,
      validators: [Validators.email],
    },
    {
      name: 'address',
      label: 'Business address',
      type: 'textarea',
      row: 3,
      columns: 1,
      columnSpan: 1,
      rows: 3,
    },
    {
      name: 'invoicePrefix',
      label: 'Invoice number prefix',
      type: 'text',
      required: true,
      row: 4,
      columns: 2,
      columnSpan: 1,
      validators: [Validators.maxLength(12)],
    },
    {
      name: 'receiptPaperWidth',
      label: 'Mini-printer paper width',
      type: 'select',
      required: true,
      row: 4,
      columns: 2,
      columnSpan: 1,
      defaultValue: '80mm',
      options: [
        { label: '80 mm', value: '80mm' },
        { label: '58 mm', value: '58mm' },
      ],
    },
  ];
  readonly companyFormOpen = signal(false);
  readonly records = signal<readonly AdminRecord[]>([]);
  readonly passwordResetPendingUserIds = signal<ReadonlySet<number>>(new Set());
  readonly total = signal(0);
  readonly loading = signal(false);
  readonly backupRunning = signal(false);
  readonly error = signal<string | null>(null);
  readonly formOpen = signal(false);
  readonly mode = signal<'add' | 'edit'>('add');
  readonly readOnly = signal(false);
  readonly selected = signal<AdminRecord | null>(null);
  readonly fields = signal<readonly DynamicFormField[]>([]);
  readonly canCreate = computed(() =>
    this.auth.hasPermission(`${this.definition()?.permission}.create`),
  );
  readonly actions = computed<readonly RowAction[]>(() => {
    const definition = this.definition();
    const canManagePassword =
      this.feature() === 'users' &&
      (this.auth.hasRole('Super Admin') || this.auth.hasRole('Admin'));
    return [
      'view',
      ...(this.auth.hasPermission(`${definition?.permission}.update`) ? ['edit' as const] : []),
      ...(canManagePassword ? ['reset-password' as const] : []),
      ...(this.auth.hasPermission(`${definition?.permission}.delete`) ? ['delete' as const] : []),
    ];
  });
  readonly passwordFields: readonly DynamicFormField[] = [
    {
      name: 'currentPassword',
      label: 'Current password',
      type: 'password',
      required: true,
      row: 1,
      columns: 1,
      columnSpan: 1,
    },
    {
      name: 'newPassword',
      label: 'New password',
      type: 'password',
      required: true,
      row: 2,
      columns: 2,
      columnSpan: 1,
      validators: [Validators.minLength(12)],
      validationMessages: { minlength: 'New password must be at least 12 characters.' },
    },
    {
      name: 'confirmPassword',
      label: 'Confirm new password',
      type: 'password',
      required: true,
      row: 2,
      columns: 2,
      columnSpan: 1,
      validators: [passwordMatches],
      validationMessages: { passwordMismatch: 'Passwords must match.' },
    },
  ];
  private query: DynamicTableQuery = { page: 1, pageSize: 10 };

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(AdministrationService);
  private readonly companyService = inject(CompanyProfileService);
  readonly auth = inject(AuthService);
  private readonly notify = inject(NotificationService);
  private readonly confirmation = inject(ConfirmationService);
  private readonly fileDownloads = inject(FileDownloadService);
  private readonly destroyRef = inject(DestroyRef);
  private passwordResetRequestsLoading = false;
  private passwordResetRequestErrorReported = false;

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const feature = params.get('feature') ?? 'users';
      this.feature.set(feature);
      this.records.set([]);
      this.error.set(null);
      this.formOpen.set(false);
      this.companyFormOpen.set(false);
      this.passwordResetPendingUserIds.set(new Set());
      if (defs[feature]) {
        this.setupFields(defs[feature]);
        this.load({ page: 1, pageSize: 10 });
        if (feature === 'users' && (this.auth.hasRole('Super Admin') || this.auth.hasRole('Admin')))
          this.loadPasswordResetRequests();
      } else if (feature === 'profile') this.loadProfile();
      else if (feature === 'change-password') this.fields.set(this.passwordFields);
      else if (feature === 'company') this.loadCompanyProfile();
    });
    timer(30_000, 30_000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        if (
          this.feature() === 'users' &&
          (this.auth.hasRole('Super Admin') || this.auth.hasRole('Admin'))
        ) {
          this.loadPasswordResetRequests();
        }
      });
  }

  load = (query: DynamicTableQuery = this.query): void => {
    const definition = this.definition();
    if (!definition) return;
    this.query = query;
    if (!query.suppressLoading) this.loading.set(true);
    this.error.set(null);
    this.service
      .list(definition.resource, query)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (page: PageResponse<AdminRecord>) => {
          this.records.set(page.items);
          this.total.set(page.totalCount);
          this.loading.set(false);
        },
        error: () => {
          this.error.set(`${definition.title} could not be loaded. Try again or contact support.`);
          this.loading.set(false);
        },
      });
  };

  private loadPasswordResetRequests = (): void => {
    if (this.passwordResetRequestsLoading) return;
    this.passwordResetRequestsLoading = true;
    this.service
      .passwordResetRequests()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (requests) => {
          this.passwordResetPendingUserIds.set(new Set(requests.map((request) => request.userId)));
          this.passwordResetRequestsLoading = false;
          this.passwordResetRequestErrorReported = false;
        },
        error: () => {
          this.passwordResetRequestsLoading = false;
          if (!this.passwordResetRequestErrorReported) {
            this.notify.error('Password reset request status could not be loaded.');
            this.passwordResetRequestErrorReported = true;
          }
        },
      });
  };

  startCreate = (): void => {
    if (!this.canCreate()) return;
    this.selected.set(null);
    this.mode.set('add');
    this.readOnly.set(false);
    if (this.feature() === 'users') {
      this.fields.set([
        ...this.fields(),
        {
          name: 'password',
          label: 'Initial password (optional; default: $email-local-part$)',
          type: 'password',
          row: 4,
          columns: 2,
          columnSpan: 1,
          validators: [Validators.minLength(12), Validators.maxLength(256)],
        },
      ]);
    }
    this.formOpen.set(true);
  };
  initialValue = (): Record<string, unknown> => {
    const selected = this.selected();
    return selected
      ? {
          ...selected,
          status:
            String(selected['status']).toLowerCase() === 'active' || selected['status'] === true,
        }
      : { status: true };
  };
  companyInitialValue = (): Record<string, unknown> => {
    return { ...(this.companyProfile() ?? this.companyService.profile()) };
  };
  closeForm = (): void => {
    this.formOpen.set(false);
    this.selected.set(null);
  };

  downloadDatabaseBackup = (): void => {
    this.downloadBackup(
      this.service.downloadDatabaseBackup(),
      'inventra-erp-backup',
      'Database backup downloaded. Store it securely; it contains business and account data.',
    );
  };

  downloadDatabaseRestoreScript = (): void => {
    this.downloadBackup(
      this.service.downloadDatabaseRestoreScript(),
      'inventra-erp-restore-script',
      'Restore script downloaded. Store it securely; it contains business and account data.',
    );
  };

  private downloadBackup = (
    request: Observable<Blob>,
    fileNamePrefix: string,
    successMessage: string,
  ): void => {
    if (this.backupRunning()) return;
    this.backupRunning.set(true);
    request
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.backupRunning.set(false)),
      )
      .subscribe({
        next: (backup) => {
          const fileName = `${fileNamePrefix}-${new Date().toISOString().replace(/[:.]/g, '-')}.sql`;
          void this.fileDownloads
            .download(backup, fileName)
            .then(({ location }) =>
              this.notify.success(
                location ? `${successMessage} Find it in ${location}.` : successMessage,
              ),
            )
            .catch(() =>
              this.notify.error(
                'Database backup could not be saved. Try again later or contact support.',
              ),
            );
        },
        error: (error: unknown) =>
          this.notify.error(
            error instanceof HttpErrorResponse && error.status === 403
              ? 'Only a Super Admin can download database backup files.'
              : 'Database backup failed. Try again later or contact support.',
          ),
      });
  };

  handleAction = (event: DynamicTableAction<AdminRecord>): void => {
    const definition = this.definition();
    if (!definition) return;
    if (event.action === 'reset-password') {
      if (
        this.feature() !== 'users' ||
        (!this.auth.hasRole('Super Admin') && !this.auth.hasRole('Admin'))
      )
        return;
      if (this.passwordResetPendingUserIds().has(event.row.id)) {
        void this.router.navigateByUrl('/administration/password-reset-requests');
        return;
      }
      const userName = String(event.row['userName'] ?? event.row['displayName'] ?? event.row['id']);
      this.confirmation
        .confirm({
          title: 'Reset password?',
          message: `Reset ${userName}'s password to the default email-based password?`,
          confirmLabel: 'Reset password',
        })
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((confirmed) => {
          if (!confirmed) return;
          this.service
            .resetUserPassword(event.row.id)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
              next: (result) => this.notify.success(`Password reset to ${result.defaultPassword}.`),
              error: () => this.notify.error('Password could not be reset.'),
            });
        });
      return;
    }
    if (event.action === 'delete') {
      if (
        definition.resource === 'roles' &&
        (event.row['isSystem'] === true || event.row['is_system'] === true)
      ) {
        this.notify.error('Built-in access tiers cannot be deleted.');
        return;
      }
      if (!this.auth.hasPermission(`${definition.permission}.delete`)) return;
      this.confirmation
        .confirm({
          title: `Delete ${definition.singular.toLowerCase()}?`,
          message: `Delete “${String(event.row['name'] ?? event.row['userName'] ?? event.row['key'] ?? event.row['id'])}”? This may affect assigned users or related settings.`,
          confirmLabel: 'Delete',
          destructive: true,
        })
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((confirmed) => {
          if (!confirmed) return;
          this.service
            .delete(definition.resource, event.row.id)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
              next: () => {
                this.notify.success(`${definition.singular} deleted.`);
                this.load();
              },
              error: () =>
                this.notify.error(`${definition.singular} cannot be deleted or is still in use.`),
            });
        });
      return;
    }
    if (event.action === 'edit' && !this.auth.hasPermission(`${definition.permission}.update`))
      return;
    this.selected.set(event.row);
    this.mode.set('edit');
    this.readOnly.set(event.action === 'view');
    if (this.feature() === 'users')
      this.fields.set(this.fields().filter((field) => field.name !== 'password'));
    if (this.feature() === 'roles')
      this.fields.set([
        {
          name: 'code',
          label: 'Role code',
          type: 'text',
          required: false,
          disabled: true,
          row: 1,
          columns: 2,
          columnSpan: 1,
        },
        ...this.fields().map((field) => ({ ...field, row: field.row + 1 })),
      ]);
    this.formOpen.set(true);
  };

  submit = (value: Record<string, unknown>): void => {
    if (this.isPassword()) {
      this.changePassword(value);
      return;
    }
    if (this.isProfile()) {
      this.saveProfile(value);
      return;
    }
    if (this.isCompany()) {
      this.saveCompanyProfile(value);
      return;
    }
    const definition = this.definition();
    if (!definition || this.readOnly()) {
      this.closeForm();
      return;
    }
    const selected = this.selected();
    if (!(selected ? this.auth.hasPermission(`${definition.permission}.update`) : this.canCreate()))
      return;
    const body: Record<string, unknown> = {
      ...value,
      status: value['status'] === true ? 'Active' : 'Inactive',
    };
    delete body['id'];
    delete body['lastLoginAt'];
    if (definition.resource === 'roles') delete body['code'];
    if (selected && 'password' in body) delete body['password'];
    const request = selected
      ? this.service.update(definition.resource, selected.id, body)
      : this.service.create(definition.resource, body);
    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.notify.success(`${definition.singular} ${selected ? 'updated' : 'created'}.`);
        this.closeForm();
        this.load();
      },
      error: () => this.notify.error(`${definition.singular} could not be saved.`),
    });
  };

  private loadProfile = (): void => {
    this.loading.set(true);
    this.service
      .profile()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (profile) => {
          this.records.set([profile]);
          this.fields.set([
            {
              name: 'displayName',
              label: 'Display name',
              type: 'text',
              required: true,
              row: 1,
              columns: 2,
              columnSpan: 1,
            },
            {
              name: 'email',
              label: 'Email address',
              type: 'text',
              required: true,
              row: 1,
              columns: 2,
              columnSpan: 1,
              validators: [Validators.email],
              disabled: true,
            },
          ]);
          this.selected.set(profile);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Profile settings could not be loaded.');
          this.loading.set(false);
        },
      });
  };
  private loadCompanyProfile = (): void => {
    this.fields.set(this.companyFields);
    this.companyProfile.set(this.companyService.profile());
    this.service
      .companyProfile()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (profile) => {
          this.companyProfile.set(profile);
          this.companyService.setProfile(profile);
        },
        error: () =>
          this.notify.info(
            'Showing the configured company name. Company details could not be loaded.',
          ),
      });
  };

  private saveCompanyProfile = (value: Record<string, unknown>): void => {
    if (!this.auth.hasPermission('settings.update')) return;
    const profile: CompanyProfile = {
      companyName: String(value['companyName'] ?? '').trim(),
      legalName: String(value['legalName'] ?? '').trim(),
      gstNumber: String(value['gstNumber'] ?? '')
        .trim()
        .toUpperCase(),
      phone: String(value['phone'] ?? '').trim(),
      email: String(value['email'] ?? '').trim(),
      address: String(value['address'] ?? '').trim(),
      invoicePrefix: String(value['invoicePrefix'] ?? '')
        .trim()
        .toUpperCase(),
      receiptPaperWidth: value['receiptPaperWidth'] === '58mm' ? '58mm' : '80mm',
    };
    this.service
      .updateCompanyProfile(profile)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (saved) => {
          this.companyProfile.set(saved);
          this.companyService.setProfile(saved);
          this.companyFormOpen.set(false);
          this.notify.success('Company profile updated.');
        },
        error: () =>
          this.notify.error('Company profile could not be saved. Try again or contact support.'),
      });
  };
  private setupFields = (definition: AdminDefinition): void => {
    let fields = [...definition.fields];
    if (this.feature() === 'users')
      fields = fields.map((item) =>
        item.name === 'roleIds'
          ? { ...item, options$: this.service.options('lookups/roles') }
          : item,
      );
    if (this.feature() === 'roles')
      fields = fields.map((item) =>
        item.name === 'permissionIds'
          ? { ...item, options$: this.service.options('administration/permissions/options') }
          : item,
      );
    this.fields.set(fields);
  };
  private saveProfile = (value: Record<string, unknown>): void => {
    if (!this.auth.hasPermission('profile.update')) return;
    this.service
      .updateProfile({ displayName: value['displayName'] })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.notify.success('Profile updated.');
          this.formOpen.set(false);
          this.loadProfile();
        },
        error: () => this.notify.error('Profile could not be updated.'),
      });
  };
  private changePassword = (value: Record<string, unknown>): void => {
    if (value['newPassword'] !== value['confirmPassword']) {
      this.notify.error('New password and confirmation must match.');
      return;
    }
    const wasForced = this.auth.mustChangePassword();
    this.service
      .changePassword({
        currentPassword: String(value['currentPassword']),
        newPassword: String(value['newPassword']),
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (session) => {
          this.auth.completePasswordChange(session);
          this.notify.success('Password changed.');
          this.formOpen.set(false);
          if (wasForced) void this.router.navigateByUrl('/dashboard');
        },
        error: () =>
          this.notify.error(
            'Password change failed. Confirm your current password and follow the password policy.',
          ),
      });
  };
}
