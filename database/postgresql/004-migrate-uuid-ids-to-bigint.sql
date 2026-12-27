-- Back up the database before running this migration.
-- This transaction preserves rows while replacing UUID identifiers with BIGINT identities.
BEGIN;

CREATE TEMP TABLE uuid_id_migration_map (
    legacy_id uuid PRIMARY KEY,
    numeric_id bigint GENERATED ALWAYS AS IDENTITY UNIQUE
) ON COMMIT DROP;

CREATE TEMP TABLE uuid_id_migration_tables (
    table_name name PRIMARY KEY
) ON COMMIT DROP;

INSERT INTO pg_temp.uuid_id_migration_tables (table_name) VALUES
    ('app_users'), ('roles'), ('permissions'), ('user_roles'), ('role_permissions'),
    ('refresh_tokens'), ('company_profiles'), ('app_settings'), ('categories'),
    ('subcategories'), ('brands'), ('units'), ('tax_rates'), ('suppliers'),
    ('customers'), ('products'), ('product_images'), ('stock_locations'),
    ('stock_balances'), ('stock_movements'), ('stock_transfers'), ('stock_transfer_lines'),
    ('purchase_invoices'), ('purchase_invoice_lines'), ('sales_invoices'),
    ('sales_invoice_lines'), ('purchase_returns'), ('purchase_return_lines'),
    ('sales_returns'), ('sales_return_lines'), ('supplier_payments'),
    ('supplier_payment_allocations'), ('customer_payments'),
    ('customer_payment_allocations'), ('audit_logs'), ('outbox_messages'),
    ('invoice_number_sequences');

CREATE TEMP TABLE uuid_id_migration_constraints (
    table_schema name NOT NULL,
    table_name name NOT NULL,
    constraint_name name NOT NULL,
    constraint_type "char" NOT NULL,
    definition text NOT NULL
) ON COMMIT DROP;

CREATE FUNCTION pg_temp.map_legacy_uuid(uuid) RETURNS bigint
LANGUAGE plpgsql STABLE
AS $map$
DECLARE
    mapped_id bigint;
BEGIN
    IF $1 IS NULL THEN
        RETURN NULL;
    END IF;

    SELECT numeric_id INTO mapped_id
    FROM pg_temp.uuid_id_migration_map
    WHERE legacy_id = $1;

    IF mapped_id IS NULL THEN
        RAISE EXCEPTION 'No numeric ID mapping exists for UUID %', $1;
    END IF;

    RETURN mapped_id;
END;
$map$;

DO $migration$
DECLARE
    item record;
    next_id bigint;
    has_rows boolean;
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name IN (SELECT table_name FROM pg_temp.uuid_id_migration_tables)
          AND column_name = 'id'
          AND data_type = 'uuid'
    ) THEN
        RAISE EXCEPTION 'No UUID primary ID columns found; this migration is for the existing UUID schema.';
    END IF;

    FOR item IN
        SELECT table_name, column_name
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name IN (SELECT table_name FROM pg_temp.uuid_id_migration_tables)
          AND data_type = 'uuid'
          AND column_name <> 'correlation_id'
        ORDER BY table_name, column_name
    LOOP
        EXECUTE format(
            'INSERT INTO pg_temp.uuid_id_migration_map (legacy_id)
             SELECT DISTINCT %I FROM %I.%I WHERE %I IS NOT NULL
             ON CONFLICT (legacy_id) DO NOTHING',
            item.column_name, 'public', item.table_name, item.column_name);
    END LOOP;

    INSERT INTO pg_temp.uuid_id_migration_constraints (
        table_schema, table_name, constraint_name, constraint_type, definition)
    SELECT table_ns.nspname, app_table.relname, constraint_row.conname, constraint_row.contype,
           pg_get_constraintdef(constraint_row.oid)
    FROM pg_constraint AS constraint_row
    JOIN pg_class AS app_table ON app_table.oid = constraint_row.conrelid
    JOIN pg_namespace AS table_ns ON table_ns.oid = app_table.relnamespace
    WHERE table_ns.nspname = 'public'
      AND app_table.relname IN (SELECT table_name FROM pg_temp.uuid_id_migration_tables)
      AND constraint_row.contype IN ('p', 'f', 'u');

    FOR item IN
        SELECT table_schema, table_name, constraint_name
        FROM pg_temp.uuid_id_migration_constraints
    LOOP
        EXECUTE format('ALTER TABLE %I.%I DROP CONSTRAINT %I',
            item.table_schema, item.table_name, item.constraint_name);
    END LOOP;

    FOR item IN
        SELECT table_name, column_name
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name IN (SELECT table_name FROM pg_temp.uuid_id_migration_tables)
          AND data_type = 'uuid'
          AND column_name <> 'correlation_id'
        ORDER BY table_name, column_name
    LOOP
        EXECUTE format('ALTER TABLE %I.%I ALTER COLUMN %I DROP DEFAULT',
            'public', item.table_name, item.column_name);
        EXECUTE format(
            'ALTER TABLE %I.%I ALTER COLUMN %I TYPE bigint USING pg_temp.map_legacy_uuid(%I)',
            'public', item.table_name, item.column_name, item.column_name);
    END LOOP;

    UPDATE public.audit_logs AS audit_log
    SET entity_id = migration_map.numeric_id::text
    FROM pg_temp.uuid_id_migration_map AS migration_map
    WHERE audit_log.entity_id ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      AND migration_map.legacy_id = audit_log.entity_id::uuid;

    FOR item IN
        SELECT table_schema, table_name
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name IN (SELECT table_name FROM pg_temp.uuid_id_migration_tables)
          AND column_name = 'id'
          AND data_type = 'bigint'
          AND table_name <> 'audit_logs'
        ORDER BY table_name
    LOOP
        EXECUTE format('ALTER TABLE %I.%I ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY',
            item.table_schema, item.table_name);
        EXECUTE format('SELECT COALESCE(MAX(id), 1), MAX(id) IS NOT NULL FROM %I.%I',
            item.table_schema, item.table_name)
        INTO next_id, has_rows;
        PERFORM setval(
            pg_get_serial_sequence(format('%I.%I', item.table_schema, item.table_name), 'id')::regclass,
            next_id,
            has_rows);
    END LOOP;

    FOR item IN
        SELECT table_schema, table_name, constraint_name, definition
        FROM pg_temp.uuid_id_migration_constraints
        ORDER BY CASE constraint_type WHEN 'p' THEN 0 WHEN 'u' THEN 1 ELSE 2 END,
                 table_name, constraint_name
    LOOP
        EXECUTE format('ALTER TABLE %I.%I ADD CONSTRAINT %I %s',
            item.table_schema, item.table_name, item.constraint_name, item.definition);
    END LOOP;
END;
$migration$;

COMMIT;
