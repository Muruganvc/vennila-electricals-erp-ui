import { Routes } from '@angular/router';
import { authGuard, permissionGuard } from './core/auth/auth.guard';
import { featurePermissionGuard, superAdminGuard } from './core/auth/feature-permission.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./features/public/public-landing.component').then(
        (module) => module.PublicLandingComponent,
      ),
  },
  {
    path: 'shop',
    loadComponent: () =>
      import('./features/storefront/storefront.component').then(
        (module) => module.StorefrontComponent,
      ),
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then((module) => module.LoginComponent),
  },
  {
    path: '',
    canActivate: [authGuard],
    canActivateChild: [permissionGuard],
    loadComponent: () =>
      import('./layout/main-layout/main-layout.component').then(
        (module) => module.MainLayoutComponent,
      ),
    children: [
      {
        path: 'dashboard',
        data: { permission: 'dashboard.read' },
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then(
            (module) => module.DashboardComponent,
          ),
      },
      {
        path: 'masters/products',
        data: { permission: 'products.read' },
        loadComponent: () =>
          import('./features/masters/products/products-page.component').then(
            (module) => module.ProductsPageComponent,
          ),
      },
      {
        path: 'masters/:resource',
        canActivate: [featurePermissionGuard],
        loadComponent: () =>
          import('./features/masters/master-data-page.component').then(
            (module) => module.MasterDataPageComponent,
          ),
      },
      {
        path: 'attendance/manage',
        data: { permission: 'attendance.read', workforceArea: 'attendance', workforceMode: 'manage' },
        loadComponent: () =>
          import('./features/attendance/attendance-page.component').then(
            (module) => module.AttendancePageComponent,
          ),
      },
      {
        path: 'attendance/self',
        data: { permission: 'attendance.self', workforceArea: 'attendance', workforceMode: 'self' },
        loadComponent: () =>
          import('./features/attendance/attendance-page.component').then(
            (module) => module.AttendancePageComponent,
          ),
      },
      {
        path: 'leave/manage',
        data: { permission: 'leave.read', workforceArea: 'leave', workforceMode: 'manage' },
        loadComponent: () =>
          import('./features/attendance/attendance-page.component').then(
            (module) => module.AttendancePageComponent,
          ),
      },
      {
        path: 'leave/self',
        data: { permission: 'leave.apply', workforceArea: 'leave', workforceMode: 'self' },
        loadComponent: () =>
          import('./features/attendance/attendance-page.component').then(
            (module) => module.AttendancePageComponent,
          ),
      },
      {
        path: 'permission-time/manage',
        data: {
          permission: 'permission-time.read',
          workforceArea: 'permission-time',
          workforceMode: 'manage',
        },
        loadComponent: () =>
          import('./features/attendance/attendance-page.component').then(
            (module) => module.AttendancePageComponent,
          ),
      },
      {
        path: 'permission-time/self',
        data: {
          permission: 'permission-time.apply',
          workforceArea: 'permission-time',
          workforceMode: 'self',
        },
        loadComponent: () =>
          import('./features/attendance/attendance-page.component').then(
            (module) => module.AttendancePageComponent,
          ),
      },
      {
        path: 'inventory/:feature',
        canActivate: [featurePermissionGuard],
        loadComponent: () =>
          import('./features/inventory/inventory-page.component').then(
            (module) => module.InventoryPageComponent,
          ),
      },
      {
        path: 'purchase/:feature',
        data: { commerce: 'purchase' },
        canActivate: [featurePermissionGuard],
        loadComponent: () =>
          import('./features/purchase/purchase-page.component').then(
            (module) => module.CommercePageComponent,
          ),
      },
      {
        path: 'sales/guest-orders',
        data: { permission: 'sales.read' },
        loadComponent: () =>
          import('./features/sales/guest-orders-page.component').then(
            (module) => module.GuestOrdersPageComponent,
          ),
      },
      {
        path: 'sales/:feature',
        data: { commerce: 'sales' },
        canActivate: [featurePermissionGuard],
        loadComponent: () =>
          import('./features/purchase/purchase-page.component').then(
            (module) => module.CommercePageComponent,
          ),
      },
      {
        path: 'reports/:feature',
        data: { permissionArea: 'reports' },
        canActivate: [featurePermissionGuard],
        loadComponent: () =>
          import('./features/reports/reports-page.component').then(
            (module) => module.ReportsPageComponent,
          ),
      },
      {
        path: 'administration/audit-logs',
        canActivate: [superAdminGuard],
        loadComponent: () =>
          import('./features/administration/audit-logs-page.component').then(
            (module) => module.AuditLogsPageComponent,
          ),
      },
      {
        path: 'administration/database-backups',
        canActivate: [superAdminGuard],
        loadComponent: () =>
          import('./features/administration/database-backup-history-page.component').then(
            (module) => module.DatabaseBackupHistoryPageComponent,
          ),
      },
      {
        path: 'administration/password-reset-requests',
        loadComponent: () =>
          import('./features/administration/password-reset-requests-page.component').then(
            (module) => module.PasswordResetRequestsPageComponent,
          ),
      },
      {
        path: 'administration/:feature',
        canActivate: [featurePermissionGuard],
        loadComponent: () =>
          import('./features/administration/administration-page.component').then(
            (module) => module.AdministrationPageComponent,
          ),
      },
      {
        path: 'forbidden',
        loadComponent: () =>
          import('./features/workspace/forbidden.component').then(
            (module) => module.ForbiddenComponent,
          ),
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
