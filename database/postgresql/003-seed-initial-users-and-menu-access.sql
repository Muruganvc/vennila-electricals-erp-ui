-- Inventra ERP: initial Super Admin, Admin, User, and role-to-menu permissions.
-- PostgreSQL 14+. Run AFTER 001-initial-schema.sql (or after 002 on an upgraded database).
-- DEVELOPMENT ONLY: seeded passwords equal usernames. Change them immediately after first login;
-- never use these credentials in production. Hashes use ASP.NET Core Identity V3 defaults
-- (PBKDF2-HMAC-SHA256, 100,000 iterations, 16-byte salt, 32-byte subkey).
-- User names/emails below are examples; change them to the actual initial account details.
-- Re-runnable reset: refreshes these three accounts and their built-in role permissions.
-- Other users, custom roles, permission definitions, and business data are preserved.
-- Admin/User get starter permissions only; Super Admin can adjust them later in role management.
BEGIN;

-- Make sure menu/API permissions required by these initial roles are present.
INSERT INTO permissions (permission_key, name, category, description) VALUES
    ('dashboard.read', 'View dashboard', 'Dashboard', 'Read dashboard summary and metrics'),
    ('categories.read', 'View categories', 'Categories', 'Read product categories'),
    ('categories.create', 'Create categories', 'Categories', 'Create product categories'),
    ('categories.update', 'Update categories', 'Categories', 'Update product categories'),
    ('categories.delete', 'Delete categories', 'Categories', 'Delete product categories'),
    ('subcategories.read', 'View subcategories', 'Subcategories', 'Read subcategories'),
    ('subcategories.create', 'Create subcategories', 'Subcategories', 'Create subcategories'),
    ('subcategories.update', 'Update subcategories', 'Subcategories', 'Update subcategories'),
    ('subcategories.delete', 'Delete subcategories', 'Subcategories', 'Delete subcategories'),
    ('products.read', 'View products', 'Products', 'Read product catalogue'),
    ('products.create', 'Create products', 'Products', 'Create products'),
    ('products.update', 'Update products', 'Products', 'Update products'),
    ('products.delete', 'Delete products', 'Products', 'Delete products'),
    ('brands.read', 'View brands', 'Brands', 'Read brands'),
    ('brands.create', 'Create brands', 'Brands', 'Create brands'),
    ('brands.update', 'Update brands', 'Brands', 'Update brands'),
    ('brands.delete', 'Delete brands', 'Brands', 'Delete brands'),
    ('units.read', 'View units', 'Units', 'Read units'),
    ('units.create', 'Create units', 'Units', 'Create units'),
    ('units.update', 'Update units', 'Units', 'Update units'),
    ('units.delete', 'Delete units', 'Units', 'Delete units'),
    ('suppliers.read', 'View suppliers', 'Suppliers', 'Read suppliers'),
    ('suppliers.create', 'Create suppliers', 'Suppliers', 'Create suppliers'),
    ('suppliers.update', 'Update suppliers', 'Suppliers', 'Update suppliers'),
    ('suppliers.delete', 'Delete suppliers', 'Suppliers', 'Delete suppliers'),
    ('customers.read', 'View customers', 'Customers', 'Read customers'),
    ('customers.create', 'Create customers', 'Customers', 'Create customers'),
    ('customers.update', 'Update customers', 'Customers', 'Update customers'),
    ('customers.delete', 'Delete customers', 'Customers', 'Delete customers'),
    ('tax.read', 'View tax rates', 'Tax', 'Read GST/tax rates'),
    ('tax.create', 'Create tax rates', 'Tax', 'Create GST/tax rates'),
    ('tax.update', 'Update tax rates', 'Tax', 'Update GST/tax rates'),
    ('tax.delete', 'Delete tax rates', 'Tax', 'Delete GST/tax rates'),
    ('inventory.read', 'Read inventory', 'Inventory', 'Read stock and movements'),
    ('inventory.adjust', 'Adjust inventory', 'Inventory', 'Post stock entries and adjustments'),
    ('inventory.transfer', 'Transfer inventory', 'Inventory', 'Transfer stock between locations'),
    ('purchases.read', 'Read purchases', 'Purchases', 'Read purchase invoices'),
    ('purchases.create', 'Create purchases', 'Purchases', 'Post purchase invoices'),
    ('purchases.update', 'Update purchases', 'Purchases', 'Update permitted purchase documents'),
    ('purchases.return', 'Return purchases', 'Purchases', 'Create purchase returns'),
    ('supplier-payments.create', 'Record supplier payments', 'Payments', 'Create supplier payments'),
    ('sales.read', 'Read sales', 'Sales', 'Read sales invoices'),
    ('sales.create', 'Create sales', 'Sales', 'Post sales and POS invoices'),
    ('sales.update', 'Update sales', 'Sales', 'Update permitted sales documents'),
    ('sales.return', 'Return sales', 'Sales', 'Create sales returns'),
    ('customer-payments.create', 'Record customer payments', 'Payments', 'Create customer payments'),
    ('reports.read', 'Read reports', 'Reports', 'Read dashboards and reports'),
    ('settings.read', 'Read settings', 'Administration', 'Read application and company settings'),
    ('settings.update', 'Update settings', 'Administration', 'Update application and company settings'),
    ('profile.read', 'Read own profile', 'Profile', 'Read current user profile'),
    ('profile.update', 'Update own profile', 'Profile', 'Update current user profile'),
    ('users.read', 'Read users', 'Administration', 'Read users'),
    ('users.create', 'Create users', 'Administration', 'Create users'),
    ('users.update', 'Update users', 'Administration', 'Update users'),
    ('users.delete', 'Delete users', 'Administration', 'Delete users'),
    ('roles.read', 'Read roles', 'Administration', 'Read roles'),
    ('roles.create', 'Create roles', 'Administration', 'Create roles'),
    ('roles.update', 'Update roles', 'Administration', 'Update roles'),
    ('roles.delete', 'Delete roles', 'Administration', 'Delete roles'),
    ('permissions.read', 'Read permissions', 'Administration', 'Read permission catalogue'),
    ('permissions.create', 'Create permissions', 'Administration', 'Create permissions'),
    ('permissions.update', 'Update permissions', 'Administration', 'Update permissions'),
    ('permissions.delete', 'Delete permissions', 'Administration', 'Delete permissions')
ON CONFLICT (permission_key) DO NOTHING;

-- Ensure the three protected role records exist.
INSERT INTO roles (code, name, description, is_system, role_level)
VALUES
    ('SUPER_ADMIN', 'Super Admin', 'Full access and role/permission administration.', true, 100),
    ('ADMIN', 'Admin', 'Operational access; permissions managed by Super Admin.', true, 50),
    ('USER', 'User', 'Limited access; permissions managed by Super Admin.', true, 10)
ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    is_system = true,
    role_level = EXCLUDED.role_level;

-- Keep the initial account values in a temporary table so they can be changed together.
CREATE TEMP TABLE seed_initial_users (
    user_name varchar(64) PRIMARY KEY,
    display_name varchar(160) NOT NULL,
    email varchar(320) NOT NULL,
    password_hash varchar(512) NOT NULL
) ON COMMIT DROP;

INSERT INTO seed_initial_users (user_name, display_name, email, password_hash) VALUES
    ('superadmin', 'Initial Super Admin', 'superadmin@yourcompany.com', 'AQAAAAEAAYagAAAAEPfud69rwW0y4qOaRORJJIRsxHHAehE8KJtKrsLu5KuyK5BfHaVdfXU9zJCz8v2VfA=='),
    ('admin', 'Initial Admin', 'admin@yourcompany.com', 'AQAAAAEAAYagAAAAEEIh/85Tzk4SLIZV0MeIkolMqUI9YjDbPKxenP6mK/eAzups/X6cu3UKp8J1RUq5Yw=='),
    ('user', 'Initial User', 'user@yourcompany.com', 'AQAAAAEAAYagAAAAEP3eqBl5qyA1p9DgVGoXJN2o4WJPOzWMkOlgIXP+qXYY0rSigRtk8L3XPTJmzw+hiQ==');

DO $check_password_hashes$
BEGIN
    IF EXISTS (SELECT 1 FROM seed_initial_users WHERE password_hash LIKE 'REPLACE_%') THEN
        RAISE EXCEPTION 'Replace password hash placeholders with hashes from your configured ASP.NET Core Identity PasswordHasher.';
    END IF;
END
$check_password_hashes$;

-- Reset only the three built-in roles and three seed accounts; do NOT TRUNCATE app_users,
-- roles, or permissions. Those tables are referenced by business/audit records.
DELETE FROM role_permissions AS rp
USING roles AS r
WHERE rp.role_id = r.id
    AND r.code IN ('SUPER_ADMIN','ADMIN','USER');

DELETE FROM user_roles AS ur
USING app_users AS u
WHERE ur.user_id = u.id
    AND u.user_name IN ('superadmin','admin','user');

-- Create Super Admin first so its ID can be recorded as the creator of the other accounts.
INSERT INTO app_users (user_name, display_name, email, password_hash, is_active)
SELECT user_name, display_name, email, password_hash, true
FROM seed_initial_users
WHERE user_name = 'superadmin'
ON CONFLICT (user_name) DO UPDATE SET
        display_name = EXCLUDED.display_name,
        email = EXCLUDED.email,
        password_hash = EXCLUDED.password_hash,
        is_active = true,
        modified_by = app_users.id;

INSERT INTO app_users (user_name, display_name, email, password_hash, is_active, created_by)
SELECT seed.user_name, seed.display_name, seed.email, seed.password_hash, true, creator.id
FROM seed_initial_users AS seed
CROSS JOIN app_users AS creator
WHERE creator.user_name = 'superadmin'
    AND seed.user_name IN ('admin','user')
ON CONFLICT (user_name) DO UPDATE SET
    display_name = EXCLUDED.display_name,
    email = EXCLUDED.email,
    password_hash = EXCLUDED.password_hash,
    is_active = true,
    modified_by = EXCLUDED.created_by;

-- Assign each account to its matching role. Super Admin is recorded as the assigner.
INSERT INTO user_roles (user_id, role_id, created_by, modified_by)
SELECT u.id, r.id, super_admin.id, super_admin.id
FROM (VALUES
    ('superadmin', 'SUPER_ADMIN'),
    ('admin', 'ADMIN'),
    ('user', 'USER')
) AS assignment (user_name, role_code)
JOIN app_users AS u ON u.user_name = assignment.user_name
JOIN roles AS r ON r.code = assignment.role_code
JOIN app_users AS super_admin ON super_admin.user_name = 'superadmin'
ON CONFLICT (user_id, role_id) DO NOTHING;

-- Super Admin receives every permission in the catalogue, including permissions added later.
INSERT INTO role_permissions (role_id, permission_id, created_by, modified_by)
SELECT r.id, p.id, u.id, u.id
FROM roles AS r
CROSS JOIN permissions AS p
CROSS JOIN app_users AS u
WHERE r.code = 'SUPER_ADMIN'
  AND u.user_name = 'superadmin'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Starter Admin profile: all operational/master/report menus and company settings,
-- but no user/role/permission administration. A Super Admin can grant more as required.
INSERT INTO role_permissions (role_id, permission_id, created_by, modified_by)
SELECT r.id, p.id, creator.id, creator.id
FROM roles AS r
JOIN permissions AS p ON
       p.category IN ('Products','Categories','Subcategories','Brands','Units','Suppliers','Customers','Tax','Inventory','Purchases','Sales','Payments','Reports')
    OR p.permission_key IN ('dashboard.read','settings.read','settings.update','profile.read','profile.update')
CROSS JOIN app_users AS creator
WHERE r.code = 'ADMIN'
  AND creator.user_name = 'superadmin'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Starter User profile: dashboard, catalogue lookups, stock read, sales/POS, and own profile only.
-- These grants expose 11 menu entries using the current Angular navigation definition.
INSERT INTO role_permissions (role_id, permission_id, created_by, modified_by)
SELECT r.id, p.id, creator.id, creator.id
FROM roles AS r
JOIN permissions AS p ON p.permission_key IN (
    'dashboard.read',
    'categories.read',
    'products.read',
    'inventory.read',
    'sales.read',
    'sales.create',
    'profile.read',
    'profile.update'
)
CROSS JOIN app_users AS creator
WHERE r.code = 'USER'
  AND creator.user_name = 'superadmin'
ON CONFLICT (role_id, permission_id) DO NOTHING;

COMMIT;

-- Verify account/role assignment and the number of granted permissions.
SELECT u.user_name, u.email, r.code AS role_code, r.name AS role_name,
       count(DISTINCT rp.permission_id) AS permission_count
FROM app_users AS u
JOIN user_roles AS ur ON ur.user_id = u.id
JOIN roles AS r ON r.id = ur.role_id
LEFT JOIN role_permissions AS rp ON rp.role_id = r.id
WHERE u.user_name IN ('superadmin','admin','user')
GROUP BY u.user_name, u.email, r.code, r.name, r.role_level
ORDER BY r.role_level DESC;
