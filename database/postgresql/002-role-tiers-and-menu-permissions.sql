-- RBAC/menu visibility upgrade for databases created from earlier PostgreSQL baseline.
-- PostgreSQL 14+. Safe to run repeatedly.
BEGIN;

ALTER TABLE roles
    ADD COLUMN IF NOT EXISTS role_level smallint NOT NULL DEFAULT 10;

DO $migration$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'ck_roles_role_level'
          AND conrelid = 'roles'::regclass
    ) THEN
        ALTER TABLE roles
            ADD CONSTRAINT ck_roles_role_level CHECK (role_level BETWEEN 1 AND 100);
    END IF;
END
$migration$;

INSERT INTO permissions (permission_key, name, category, description)
VALUES ('dashboard.read', 'View dashboard', 'Dashboard', 'Read dashboard summary and metrics')
ON CONFLICT (permission_key) DO NOTHING;

INSERT INTO roles (code, name, description, is_system, role_level)
VALUES
    ('SUPER_ADMIN', 'Super Admin', 'Full access and role/permission administration.', true, 100),
    ('ADMIN', 'Admin', 'Permissions are explicitly configured by a Super Admin.', true, 50),
    ('USER', 'User', 'Permissions are explicitly configured by a Super Admin.', true, 10)
ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    is_system = true,
    role_level = EXCLUDED.role_level;

-- Grant Super Admin all currently known permissions; repeat this statement after adding permissions.
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles AS r
CROSS JOIN permissions AS p
WHERE r.code = 'SUPER_ADMIN'
ON CONFLICT (role_id, permission_id) DO NOTHING;

COMMIT;
