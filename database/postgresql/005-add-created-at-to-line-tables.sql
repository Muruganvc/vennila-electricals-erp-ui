-- Add CreatedEntity timestamps omitted from the original fresh-install schema.
-- Safe to run once against an existing PostgreSQL database; preserves existing rows.
BEGIN;

ALTER TABLE stock_transfer_lines
    ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE purchase_invoice_lines
    ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE sales_invoice_lines
    ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE purchase_return_lines
    ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE sales_return_lines
    ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();

COMMIT;
