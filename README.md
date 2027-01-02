# Inventra ERP

Responsive Angular 21 ERP frontend for electrical and plumbing inventory operations. Uses standalone components, strict TypeScript, Angular Material/CDK, Reactive Forms, Signals, and lazy-loaded routes.

## Run

- Install: `npm install`
- Start Angular: `npm start` and open `http://localhost:4200`
- Production build: `npm run build`
- Tests: `npm test -- --watch=false`

## Install as a home-screen app

The production build includes a PWA manifest, branded app icons, and an Angular service worker that pre-caches the application shell. Deploy over HTTPS (or test on localhost), open the sign-in page, and use the browser's install action or **Add Inventra to home screen** in the authenticated profile menu. On iPhone/iPad Safari, use **Share → Add to Home Screen**. The service worker does not cache `/api` responses; inventory and other business data still require the backend/network.

## Build and open the Android app

Run `npm run android:sync` to create the production web build and sync it into the Android project. Then run `npm run android:open` to open the project in Android Studio. These scripts use the local Angular and Capacitor CLI dependencies.

## Android and Google Play release

Google Play distribution should use a signed Android App Bundle (AAB), not the debug APK. The release Gradle tasks require these environment variables: `ANDROID_KEYSTORE_PATH`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, and `ANDROID_KEY_PASSWORD`. Create an upload key, keep its keystore and passwords backed up securely, and set the variables in your local build environment or CI secret store. Do not commit the keystore or passwords; Android keystore file extensions are ignored by Git. Run the command below with JDK 21 available (Android Studio's JBR is suitable).

Set `appVersion` in `src/environments/environment.production.ts` for each release. The Android Gradle build reads it for `versionName` and derives an increasing `versionCode` from the major, minor, and patch numbers. Keep the minor and patch numbers below 100. After setting the signing variables, build the bundle with `.\android\gradlew.bat -p android bundleRelease`. The signed bundle is written to `android\app\build\outputs\bundle\release\app-release.aab`. For Play App Signing, use this key as the upload key and let Play manage the app-signing key. Complete the Play Console store listing, privacy policy, data-safety form, content rating, and testing requirements before rollout.

For direct APK distribution, set `appVersion`, build the web app, replace `public/downloads/inventra-erp-android.apk`, and deploy the public `app-update.json` file. `npm run build:production` updates `app-update.json` automatically from `appVersion`. Installed native apps check this manifest when opened and prompt for the matching APK version.

## Development sign-in

Development builds have a fake in-memory administrator login to allow navigation before the backend exists:

- Email: `demo@inventra.local`
- Password: `InventraDemo!2026`

This identity exists only in `src/environments/environment.ts`. Production builds replace it with `src/environments/environment.production.ts`, where demo authentication is disabled and credentials are blank. The demo session is not persisted, and its pseudo-token is never sent to the API.

## Frontend scope

Implemented pages and shared controls include:

- Responsive authenticated shell, nested navigation, mobile drawer, breadcrumbs, profile menu, notifications, and footer.
- Public `/shop` product catalog and guest order requests; sales staff can review pending requests from Sales → Guest order requests.
- Secure API authentication path with HttpOnly-cookie refresh contract, guards, permission checks, interceptors, centralized errors, and loading indicator.
- API-backed dashboard and product CRUD with product image upload.
- Reusable flat-config dynamic forms and server/local dynamic tables.
- Master CRUD for categories, subcategories, brands, units, suppliers, customers, tax rates, and products.
- Inventory balances, low/max/out-of-stock alerts, movement history, stock adjustments/entries, and transfers.
- Purchase and sales invoices, multi-line calculations, returns, payment history, barcode lookup/POS, and printable invoices. Customer sales print a compact purchased-items-only receipt to 58mm/80mm thermal printers; supplier purchase invoices remain PDF, and reports use normal A4 print.
- Date-filtered reports for daily/weekly/monthly/yearly sales, purchases, stock, product/category/brand sales, profit/loss, GST, and outstanding balances with Excel/CSV/PDF export.
- Administration for users, roles, permissions, settings, profile, and password changes.

## Business data and backend boundary

No mock products, stock, transactions, customers, chart values, reports, or administration records are included. Every business dataset and mutation is requested through feature services and the centralized API service. Until an ASP.NET Core API is available, those pages intentionally show loading, empty, or API error states; only navigation can be exercised using the demo sign-in.

The frontend assumes an API base URL of `/api`, configurable in `src/environments/environment.ts`. Paginated resources return `{ items, totalCount, page, pageSize }`. Adjust service DTOs/endpoints to match the backend contract. The backend must enforce validation, permissions, transactional stock posting, refresh-token revocation, CSRF protection for cookie-authenticated mutations, and all security-sensitive business rules. Client permissions are only a user-experience layer.

Guest order requests are stored separately from sales invoices until staff review them. For an existing PostgreSQL database, run `database/postgresql/006-add-guest-orders.sql` after the previous schema scripts; `database/postgresql/fresh-install.sql` already includes these tables.

The configured organization display name is **Vennila Electricals and Rewing Works**. It appears alongside the Inventra ERP product branding and is editable from Administration → Company profile. The company profile is loaded/saved through `GET /api/company-profile` and `PUT /api/company-profile` once that backend endpoint is implemented.
