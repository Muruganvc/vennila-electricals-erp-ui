export interface NavigationItem {
  label: string;
  icon: string;
  route?: string;
  permission?: string;
  role?: string | readonly string[];
  children?: readonly NavigationItem[];
}

export const NAVIGATION: readonly NavigationItem[] = [
  {
    label: 'Dashboard',
    icon: 'space_dashboard',
    route: '/dashboard',
    permission: 'dashboard.read',
  },
  {
    label: 'Masters',
    icon: 'category',
    children: [
      {
        label: 'Product categories',
        icon: 'sell',
        route: '/masters/categories',
        permission: 'categories.read',
      },
      {
        label: 'Subcategories',
        icon: 'label',
        route: '/masters/subcategories',
        permission: 'subcategories.read',
      },
      {
        label: 'Products',
        icon: 'inventory_2',
        route: '/masters/products',
        permission: 'products.read',
      },
      {
        label: 'Brands / Companies',
        icon: 'business',
        route: '/masters/brands',
        permission: 'brands.read',
      },
      { label: 'Units', icon: 'straighten', route: '/masters/units', permission: 'units.read' },
      {
        label: 'Suppliers',
        icon: 'local_shipping',
        route: '/masters/suppliers',
        permission: 'suppliers.read',
      },
      {
        label: 'Tax / GST',
        icon: 'receipt_long',
        route: '/masters/tax-gst',
        permission: 'tax.read',
      },
    ],
  },
  {
    label: 'Inventory',
    icon: 'warehouse',
    children: [
      {
        label: 'Stock entry',
        icon: 'add_box',
        route: '/inventory/stock-entry',
        permission: 'inventory.adjust',
      },
      {
        label: 'Current stock',
        icon: 'inventory',
        route: '/inventory/current-stock',
        permission: 'inventory.read',
      },
      {
        label: 'Stock adjustment',
        icon: 'tune',
        route: '/inventory/stock-adjustment',
        permission: 'inventory.adjust',
      },
      {
        label: 'Stock transfer',
        icon: 'swap_horiz',
        route: '/inventory/stock-transfer',
        permission: 'inventory.transfer',
      },
      {
        label: 'Stock movement',
        icon: 'sync_alt',
        route: '/inventory/stock-movement',
        permission: 'inventory.read',
      },
      {
        label: 'Low stock',
        icon: 'warning_amber',
        route: '/inventory/low-stock',
        permission: 'inventory.read',
      },
      {
        label: 'Maximum stock',
        icon: 'north',
        route: '/inventory/maximum-stock',
        permission: 'inventory.read',
      },
      {
        label: 'Out of stock',
        icon: 'remove_shopping_cart',
        route: '/inventory/out-of-stock',
        permission: 'inventory.read',
      },
    ],
  },
  {
    label: 'Purchase',
    icon: 'shopping_cart',
    children: [
      {
        label: 'Purchase entry',
        icon: 'add_shopping_cart',
        route: '/purchase/purchase-entry',
        permission: 'purchases.create',
      },
      {
        label: 'Purchase invoices',
        icon: 'description',
        route: '/purchase/purchase-invoices',
        permission: 'purchases.read',
      },
      {
        label: 'Purchase returns',
        icon: 'assignment_return',
        route: '/purchase/purchase-returns',
        permission: 'purchases.return',
      },
      {
        label: 'Supplier payments',
        icon: 'payments',
        route: '/purchase/supplier-payments',
        permission: 'supplier-payments.create',
      },
    ],
  },
  {
    label: 'Sales',
    icon: 'point_of_sale',
    children: [
      {
        label: 'Sales entry',
        icon: 'add_shopping_cart',
        route: '/sales/sales-entry',
        permission: 'sales.create',
      },
      {
        label: 'POS billing',
        icon: 'point_of_sale',
        route: '/sales/pos-billing',
        permission: 'sales.create',
      },
      {
        label: 'Sales invoices',
        icon: 'receipt',
        route: '/sales/sales-invoices',
        permission: 'sales.read',
      },
      {
        label: 'Guest order requests',
        icon: 'shopping_bag',
        route: '/sales/guest-orders',
        permission: 'sales.read',
      },
      {
        label: 'Sales returns',
        icon: 'assignment_return',
        route: '/sales/sales-returns',
        permission: 'sales.return',
      },
      {
        label: 'Customer payments',
        icon: 'payments',
        route: '/sales/customer-payments',
        permission: 'customer-payments.create',
      },
    ],
  },
  {
    label: 'Reports',
    icon: 'analytics',
    children: [
      {
        label: 'Daily report',
        icon: 'today',
        route: '/reports/daily-report',
        permission: 'reports.read',
      },
      {
        label: 'Daily purchase',
        icon: 'receipt_long',
        route: '/reports/daily-purchase',
        permission: 'reports.read',
      },
      {
        label: 'Weekly report',
        icon: 'date_range',
        route: '/reports/weekly-report',
        permission: 'reports.read',
      },
      {
        label: 'Monthly report',
        icon: 'calendar_month',
        route: '/reports/monthly-report',
        permission: 'reports.read',
      },
      {
        label: 'Yearly report',
        icon: 'calendar_today',
        route: '/reports/yearly-report',
        permission: 'reports.read',
      },
      {
        label: 'Stock report',
        icon: 'inventory',
        route: '/reports/stock-report',
        permission: 'reports.read',
      },
      {
        label: 'Purchase report',
        icon: 'shopping_bag',
        route: '/reports/purchase-report',
        permission: 'reports.read',
      },
      {
        label: 'Sales report',
        icon: 'monitoring',
        route: '/reports/sales-report',
        permission: 'reports.read',
      },
      {
        label: 'Product-wise sales',
        icon: 'sell',
        route: '/reports/product-sales',
        permission: 'reports.read',
      },
      {
        label: 'Category-wise sales',
        icon: 'category',
        route: '/reports/category-sales',
        permission: 'reports.read',
      },
      {
        label: 'Brand-wise sales',
        icon: 'branding_watermark',
        route: '/reports/brand-sales',
        permission: 'reports.read',
      },
      {
        label: 'Stock movement',
        icon: 'sync_alt',
        route: '/reports/stock-movement',
        permission: 'reports.read',
      },
      {
        label: 'Profit and loss',
        icon: 'account_balance',
        route: '/reports/profit-and-loss',
        permission: 'reports.read',
      },
      {
        label: 'GST report',
        icon: 'receipt_long',
        route: '/reports/gst-report',
        permission: 'reports.read',
      },
      {
        label: 'Supplier outstanding',
        icon: 'local_shipping',
        route: '/reports/supplier-outstanding',
        permission: 'reports.read',
      },
      {
        label: 'Customer outstanding',
        icon: 'person_search',
        route: '/reports/customer-outstanding',
        permission: 'reports.read',
      },
    ],
  },
  {
    label: 'Workforce',
    icon: 'badge',
    children: [
      {
        label: 'Employees',
        icon: 'groups',
        route: '/masters/employees',
        permission: 'employees.read',
      },
      {
        label: 'Leave types',
        icon: 'event_available',
        route: '/masters/leave-types',
        permission: 'leave-types.read',
      },
      {
        label: 'Attendance',
        icon: 'fact_check',
        route: '/attendance/manage',
        permission: 'attendance.read',
      },
      {
        label: 'My attendance',
        icon: 'schedule',
        route: '/attendance/self',
        permission: 'attendance.self',
      },
      {
        label: 'Leave requests',
        icon: 'event_busy',
        route: '/leave/manage',
        permission: 'leave.read',
      },
      {
        label: 'Apply for leave',
        icon: 'event',
        route: '/leave/self',
        permission: 'leave.apply',
      },
      {
        label: 'Permission time',
        icon: 'timer',
        route: '/permission-time/manage',
        permission: 'permission-time.read',
      },
      {
        label: 'Request permission time',
        icon: 'more_time',
        route: '/permission-time/self',
        permission: 'permission-time.apply',
      },
    ],
  },
  {
    label: 'Administration',
    icon: 'admin_panel_settings',
    children: [
      { label: 'Users', icon: 'person', route: '/administration/users', permission: 'users.read' },
      {
        label: 'Roles',
        icon: 'groups',
        route: '/administration/roles',
        permission: 'roles.read',
        role: 'Super Admin',
      },
      {
        label: 'Permissions',
        icon: 'key',
        route: '/administration/permissions',
        permission: 'permissions.read',
        role: 'Super Admin',
      },
      {
        label: 'Audit logs',
        icon: 'manage_search',
        route: '/administration/audit-logs',
        role: 'Super Admin',
      },
      {
        label: 'Database backups',
        icon: 'backup',
        route: '/administration/database-backups',
        role: 'Super Admin',
      },
      {
        label: 'Password reset requests',
        icon: 'lock_reset',
        route: '/administration/password-reset-requests',
        role: ['Super Admin', 'Admin'],
      },
      {
        label: 'Company profile',
        icon: 'store',
        route: '/administration/company',
        permission: 'settings.read',
      },
      {
        label: 'Application settings',
        icon: 'settings',
        route: '/administration/settings',
        permission: 'settings.read',
      },
    ],
  },
];
