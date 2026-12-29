# Inventra ERP user guide and database reference

This guide covers the staff workflow, public product shop, sample data, and PostgreSQL setup. Menu items are permission-controlled, so a user may not see every section described here.

## 1. Start the application

Inventra requires the Angular UI, the ASP.NET Core API, and a PostgreSQL database. The UI alone can show its development demo, but demo sign-in does not connect to the API or save business data.

1. Configure the API's PostgreSQL connection string, JWT signing key, and allowed UI origin outside source control. Use the API deployment instructions for environment-specific setup.
2. For a brand-new database, create an empty PostgreSQL database and run the consolidated script as described in [Database setup](#10-database-setup-and-safety).
3. Start the API and confirm it can connect to PostgreSQL.
4. Install and start the UI:

   ```text
   npm install
   npm start
   ```

5. Open the UI URL, choose **Staff login**, and sign in with the account provisioned by the administrator. The local development-only demo credentials are documented in the repository README; they do not represent a database user.
6. If the account requires a password change, set a new password before using the workspace.

## 2. First-time setup

Complete setup before entering purchase or sales documents:

1. In **Administration → Company profile**, enter the registered business name, phone, email, address, GSTIN, invoice prefix, and thermal receipt width. Use the business's actual registered values.
2. In **Masters → Product categories**, add or review the categories used by the store.
3. In **Masters → Subcategories**, connect each subcategory to its parent category.
4. In **Masters → Units**, add the units used on invoices (for example, piece, metre, or box).
5. In **Masters → Brands / Companies**, create brands and select the categories where each brand may be used.
6. In **Masters → Tax / GST**, configure the applicable HSN/SAC codes and GST rates. Verify tax treatment with the business's accountant; sample values are not tax advice.
7. Add suppliers under **Masters → Suppliers** and customers under **Masters → Customers**. A customer can be optional for some sales flows, but a saved customer is needed for customer-linked balances, payments, and invoice WhatsApp contact lookup.
8. Add products under **Masters → Products**. Set a unique product code and name, brand/category/unit, barcode if available, HSN, GST, MRP, purchase price, selling price, and stock thresholds. Use opening stock only when creating a new product; later stock changes should be recorded as stock movements.
9. In **Administration → Users**, create staff accounts. A Super Admin should assign only the required role permissions.

### Example catalog record

Use your real catalog values in production. The following fictional record demonstrates the fields:

| Field | Example |
|---|---|
| Product code | `DEMO-LED-9W` |
| Product name | `LED bulb 9W` |
| Category / unit | `Lighting Products` / `piece` |
| Brand | `Example Brand` |
| Barcode | `8900000000012` (replace with the actual barcode) |
| Purchase price / selling price | ₹100 / ₹150 |
| GST | Use the applicable rate configured for this item |
| Opening / minimum / maximum stock | 0 / 2 / 50 |

The consolidated database script seeds sample categories, subcategories, units, brands, and products. Sample products have zero price, GST, and stock; update and verify them before using them in transactions. It does not create sample suppliers, customers, purchases, or sales.

## 3. Check stock

- **Inventory → Current stock** shows stock by product and location.
- **Low stock**, **Maximum stock**, and **Out of stock** show products matching their configured thresholds.
- **Stock entry** records received stock with a reason/reference.
- **Stock adjustment** records a positive or negative correction. Enter a clear reason; do not use an adjustment to conceal an unrecorded purchase or sale.
- **Stock movement** provides the movement history.
- **Stock transfer** moves stock between locations. A transfer requires two valid locations; a new installation starts with a Main warehouse location.

Example: if `DEMO-LED-9W` has no opening stock, receive 10 pieces using **Stock entry** and enter a reference such as `Opening count 2026-12-29`. Confirm the resulting quantity in **Current stock**.

## 4. Record a purchase

1. Open **Purchase → Purchase entry**.
2. Choose the supplier, invoice date, and supplier invoice reference.
3. Add each catalog product, quantity, purchase rate, discount, and GST. Review the calculated totals.
4. Enter the amount paid now and select the payment method. Leave the balance due as credit when payment is not made in full.
5. Choose **Post invoice** and verify the success message and invoice number.
6. Review the invoice under **Purchase invoices**. A posted purchase updates stock and supplier balance.
7. Use **Supplier payments** to record a later payment against an outstanding purchase invoice. Use **Purchase returns** to record items returned to a supplier.

Example: buy 10 pieces of `DEMO-LED-9W` at ₹100 each. At an example 18% GST, the taxable amount is ₹1,000, GST is ₹180, and the total is ₹1,180. If no money is paid now, the supplier balance is ₹1,180. Use the actual tax rate for the product.

## 5. Create a sales invoice or POS bill

1. Open **Sales → Sales entry** for a customer invoice, or **Sales → POS billing** for counter billing.
2. Select a customer if applicable. Confirm the invoice date and any customer details.
3. Add catalog products. For a catalog item, use the product lookup or barcode field; the product's saved price and GST are suggested and can be reviewed before adding the line.
4. For a non-catalog item, disable **Use catalog product** and enter its description, quantity (including a unit such as `5M` when appropriate), selling price, discount, and GST. Free-text items do not represent catalog stock.
5. Add all lines and check subtotal, discount, GST, and grand total.
6. Enter the amount paid now and payment method. Choose **Post invoice**.
7. Confirm whether to print. Choose **Yes, print** to open the browser print flow, or **No, skip printing** to stay in the application without printing.
8. Use **Sales invoices** to review posted invoices, payments, or returns. The WhatsApp action opens WhatsApp with a prefilled invoice summary; the sender must review the recipient and tap **Send** in WhatsApp. It does not send automatically.

Example: sell 2 pieces at ₹150 each with an example 18% GST and no discount. Subtotal is ₹300, GST is ₹54, and invoice total is ₹354. If ₹200 is paid, the balance is ₹154. Use **Customer payments** to record the remaining amount later.

Sales invoices reduce stock for catalog products. Posting a document is a business transaction; check the customer, quantities, rates, GST, discount, payment, and totals before posting.

## 6. Returns and payments

- **Customer payments** records collections against open sales invoices. Select the customer and invoice, enter the amount, date, and method, then record the payment.
- **Supplier payments** works the same way for supplier balances and purchase invoices.
- **Sales returns** and **Purchase returns** require the original invoice and returned catalog-product quantities. Confirm the returned quantities before posting; stock and balances are updated by the API.
- Use invoice **Payment history** to review previous allocations where available.

## 7. Public shop and guest orders

1. Open the public landing page and choose **Browse products**, or navigate to `/shop`.
2. A visitor can browse available catalog products and submit an order request without a staff login.
3. Staff review requests under **Sales → Guest order requests**.
4. A guest order is only a request. Review it and create/post the actual sales invoice through the staff sales workflow; the request is not itself a posted invoice or stock movement.

## 8. Reports and exports

Open **Reports** and choose the report period/type. Available reports include daily, weekly, monthly, and yearly summaries; stock, purchase, and sales; product/category/brand sales; stock movements; profit and loss; GST; and supplier/customer outstanding balances. Set the date range, review the results, and use the provided export or print action when needed. Report figures depend on correctly entered master data and posted transactions.

## 9. Administration, sessions, and backups

- **Users**, **Roles**, and **Permissions** control who can open pages and perform actions. UI permission checks support navigation; the API is responsible for enforcing authorization.
- **Company profile** and **Application settings** control organization and application values.
- **Password reset requests** lets authorized administrators review reset requests. Users with a forced password-change requirement must change it at sign-in.
- **Audit logs** record changes for authorized administrators.
- **Database backups** is restricted to Super Admin. Store downloaded files securely because they contain account and business data. Test restores in a separate, empty database.
- The sidebar session timer shows elapsed time, not time remaining. The current UI inactivity timeout is one minute (a testing value); do not assume it is ten minutes. Mouse/keyboard activity resets the inactivity timer.
- Sign out when finished, especially on shared computers.

## 10. Database setup and safety

### Fresh database (one script)

The source-of-truth script is [`database/postgresql/fresh-install.sql`](../database/postgresql/fresh-install.sql). It targets PostgreSQL 14 or later and includes the schema, permission/role seeds, initial accounts, the Main warehouse location, and sample catalog data. It is transactional and refuses to run if Inventra application tables already exist in `public`.

Create a new, empty database, then run from the UI repository root (replace the placeholders; do not put a real password in a checked-in file):

```powershell
psql --host <host> --username <user> --dbname <empty-database> --set ON_ERROR_STOP=1 --file database\postgresql\fresh-install.sql
```

The API repository contains a bundled copy at `ERP.Api/Database/postgresql/fresh-install.sql` for backup/restore. Keep it byte-for-byte synchronized with the source-of-truth script when publishing. For normal fresh setup, run the source script once; do not also run versioned migration files.

The script seeds initial accounts with development-only credentials. Review/configure the account seed for the deployment and change every initial password before the system is reachable from a network. Never use development credentials in production.

### Existing database

Never run `fresh-install.sql` against a database with Inventra data. It is not an upgrade script. Back up first, then apply only the versioned migrations required by the current API release, in the order documented for that release. Do not delete migration history: older deployed databases may still need it. Keep API and UI schema copies synchronized.

### Schema overview

The schema uses BIGINT identity keys, foreign keys, unique/check constraints, and indexes for frequent product, invoice, movement, payment, and audit queries. Main table groups:

| Concern | Tables |
|---|---|
| Users and access control | `app_users`, `roles`, `permissions`, `user_roles`, `role_permissions`, `refresh_tokens` |
| Company and catalog | `company_profiles`, `app_settings`, `categories`, `subcategories`, `brands`, `brand_categories`, `units`, `tax_rates`, `suppliers`, `customers`, `products`, `product_images` |
| Inventory | `stock_locations`, `stock_balances`, `stock_movements`, `stock_transfers`, `stock_transfer_lines` |
| Purchases and sales | `purchase_invoices`, `purchase_invoice_lines`, `sales_invoices`, `sales_invoice_lines`, `purchase_returns`, `purchase_return_lines`, `sales_returns`, `sales_return_lines` |
| Payments | `supplier_payments`, `supplier_payment_allocations`, `customer_payments`, `customer_payment_allocations` |
| Operations and history | `guest_orders`, `guest_order_lines`, `invoice_number_sequences`, `audit_logs`, `database_backup_history`, `password_reset_requests`, `outbox_messages` |

`user_roles` joins users to roles, and `role_permissions` joins roles to permissions. Products refer to categories, brands, units, and tax rates. Invoice headers own their line rows; payment allocation rows associate payments with invoices. Stock movements retain the source/reference and resulting balance. Use the application/API for business writes so its validation, authorization, transactions, audit capture, stock rules, and balance allocations are applied; do not insert invoices or stock balances manually.

## 11. Common issues

- **A page is empty or reports an API error:** confirm the API is running, its database connection works, and the signed-in role has the page permission.
- **A product is missing from a selector:** verify it is active and its category/brand relationship is valid.
- **A sales line is not changing catalog stock:** free-text items do not represent catalog products; use a catalog product when stock tracking is required.
- **Fresh-install script refuses to run:** the target database is not empty. Stop; do not drop tables to bypass the guard. Use the correct migration/restore procedure.
- **Print does not start:** use the in-app print confirmation and then complete the browser/printer dialog. Printing is not silent.
- **WhatsApp does not send:** WhatsApp opens with a prepared message, but the user must tap Send. Confirm the customer has a valid phone number and WhatsApp is available.
