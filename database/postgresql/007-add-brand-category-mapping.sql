-- Map each brand/company to the categories available for its products.
BEGIN;

CREATE TABLE IF NOT EXISTS brand_categories (
    brand_id bigint NOT NULL REFERENCES brands(id) ON DELETE RESTRICT,
    category_id bigint NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    created_by bigint REFERENCES app_users(id) ON DELETE RESTRICT,
    modified_by bigint REFERENCES app_users(id) ON DELETE RESTRICT,
    PRIMARY KEY (brand_id, category_id)
);

CREATE INDEX IF NOT EXISTS ix_brand_categories_category_brand
    ON brand_categories (category_id, brand_id);

INSERT INTO brand_categories (brand_id, category_id)
SELECT DISTINCT brand_id, category_id
FROM products
WHERE brand_id IS NOT NULL
ON CONFLICT (brand_id, category_id) DO NOTHING;

COMMIT;
