import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

const FEATURE_PERMISSION: Record<string, string> = {
  'stock-entry': 'inventory.adjust',
  'stock-adjustment': 'inventory.adjust',
  'stock-transfer': 'inventory.transfer',
  'current-stock': 'inventory.read',
  'stock-movement': 'inventory.read',
  'low-stock': 'inventory.read',
  'maximum-stock': 'inventory.read',
  'out-of-stock': 'inventory.read',
  'purchase-entry': 'purchases.create',
  'purchase-invoices': 'purchases.read',
  'purchase-returns': 'purchases.return',
  'supplier-payments': 'supplier-payments.create',
  'sales-entry': 'sales.create',
  'pos-billing': 'sales.create',
  'sales-invoices': 'sales.read',
  'sales-returns': 'sales.return',
  'customer-payments': 'customer-payments.create',
  'daily-report': 'reports.read',
  'weekly-report': 'reports.read',
  'monthly-report': 'reports.read',
  'yearly-report': 'reports.read',
  'stock-report': 'reports.read',
  'purchase-report': 'reports.read',
  'sales-report': 'reports.read',
  'profit-and-loss': 'reports.read',
  'gst-report': 'reports.read',
  users: 'users.read',
  roles: 'roles.read',
  permissions: 'permissions.read',
  settings: 'settings.read',
  company: 'settings.read',
  profile: 'profile.read',
  'change-password': 'profile.update',
};

export const featurePermissionGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const key = route.paramMap.get('resource') ?? route.paramMap.get('feature') ?? '';
  const feature = route.data['permissionFeature'] as string | undefined;
  const area = route.data['permissionArea'] as string | undefined;
  if (key === 'change-password' && auth.mustChangePassword()) return true;
  if ((key === 'roles' || key === 'permissions') && !auth.hasRole('Super Admin')) {
    return router.createUrlTree(['/forbidden']);
  }
  const resourcePermission = route.paramMap.has('resource')
    ? `${key === 'tax-gst' ? 'tax' : key}.read`
    : undefined;
  const permission =
    area === 'reports'
      ? 'reports.read'
      : feature
        ? `${key}.${feature}`
        : (resourcePermission ?? FEATURE_PERMISSION[key]);
  return !permission || auth.hasPermission(permission)
    ? true
    : router.createUrlTree(['/forbidden']);
};

export const superAdminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.hasRole('Super Admin') ? true : router.createUrlTree(['/forbidden']);
};
