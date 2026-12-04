# Candy Store — Multi-vendor marketplace

Next.js App Router + Neon PostgreSQL + Prisma + Auth.js + Paystack (NGN).

## Included in this foundation
- Premium responsive storefront, category browsing, product detail pages
- Neon-hosted PostgreSQL/Prisma data model for users, vendors, products, carts, addresses, orders, payments and reviews
- Auth.js credentials sign-in, optional Google sign-in, registration with bcrypt password hashing
- Role-aware server-side access helpers (`CUSTOMER`, `VENDOR`, `ADMIN`)
- Vendor application flow and admin vendor-approval API
- Product listing and vendor product-creation API (approved vendors only)
- Authenticated cart API and customer cart view
- Saved delivery address API and checkout page
- Transactional checkout with stock decrement, immutable order-item price snapshots, vendor commission split and idempotency key
- Paystack transaction initialization and HMAC-SHA512 webhook verification
- Admin overview API and dashboard summary

## Requirements
- Node.js 20.19+ (required by the Neon config tooling)
- Neon account and a Neon PostgreSQL project
- Paystack account for payments (start with test keys)

## Neon setup
Run all Neon CLI commands from the repository root (the folder containing `package.json`).

1. Install the Neon CLI:

   ```bash
   npm i -g neon@latest
   ```

   If global installation fails, use `npx neon@latest` in place of `neon` in the commands below. If a command opens a browser sign-in, complete the sign-in in that browser. If authentication times out or fails, run `neon login` and retry.

2. Link this app to the specified Neon project and declare Postgres plus Neon Auth:

   ```bash
   neon init -y --org-id org-red-night-81639678 --project-id calm-cloud-99722070 --branch production --services postgres,auth
   ```

3. Apply the declared Neon services and pull connection variables into `.env.local` (or `.env` if it already exists):

   ```bash
   neon deploy
   ```

4. Install project dependencies and generate Prisma Client:

   ```bash
   npm install
   npm run db:generate
   ```

5. Apply the Prisma schema to the Neon production branch:

   ```bash
   npm run db:deploy
   ```

   For a first-time local development database, use `npm run db:migrate` instead, then seed optional starter data with `npm run db:seed`.

6. Configure the Vercel project environment with the Neon pooled `DATABASE_URL`, the Neon direct `DATABASE_URL_UNPOOLED` (or `DIRECT_URL`), plus the existing Auth.js and Paystack environment variables. Do not commit `.env.local` or secrets.

7. Verify the app:

   ```bash
   npm run build
   npm run start
   ```

   Open `http://localhost:3000` and test registration/login, product browsing, cart, checkout, and database-backed pages.

## Database connection architecture
- The Next.js application uses Neon's pooled `DATABASE_URL` through `@prisma/adapter-neon`, which is suitable for Vercel's serverless Node.js runtime.
- Prisma CLI operations use the direct connection: `DIRECT_URL`, falling back to Neon CLI's `DATABASE_URL_UNPOOLED`, then `DATABASE_URL`.
- The Prisma data model and existing queries remain unchanged.

## Authentication note
This repository already uses Auth.js (NextAuth) with the Prisma adapter for credentials and optional Google login. The Neon `auth: true` declaration provisions Neon Managed Auth (Better Auth) as a separate service; it does not automatically replace or connect to Auth.js. The existing Auth.js login remains active to avoid breaking current users. Migrating the application login to Neon Managed Auth requires a deliberate authentication migration and schema/route changes.

## Paystack setup
Configure your Paystack webhook URL as:
`https://YOUR_DOMAIN/api/payments/paystack/webhook`

The webhook verifies `x-paystack-signature` using HMAC SHA-512 and checks the expected amount/currency before marking an order paid. Never mark an order paid from the browser redirect alone. Keep secret keys server-side only.

## Important production completion checklist
This repository is a deployable engineering foundation, not a fully audited production launch. Before accepting real customers or payments:
- Complete address edit/delete/default-address management; validate delivery zones, shipping costs, taxes and serviceability.
- Complete vendor product-management UI, image upload to managed object storage, inventory adjustment, order fulfilment and payout reconciliation.
- Add admin UI for vendor review, product moderation, order disputes/refunds, commission configuration and audit logs.
- Add rate limiting (especially registration, credentials login, cart, checkout and payment initialization), bot protection, email verification, password reset and MFA for administrators.
- Add CSRF/origin protections for custom mutation routes as appropriate, secure headers/CSP, request size limits, structured logs, monitoring, backups and restore drills.
- Add payment reconciliation jobs, refund handling, webhook event deduplication/event ledger and robust handling of payment/stock race conditions.
- Confirm Paystack subaccount/split-payment or scheduled payout design. The current commission fields calculate internal ledger amounts only; they do not transfer vendor funds.
- Add automated unit/integration/e2e tests, accessibility review, load testing, security review and legal/privacy/consumer policies.
- Use managed Neon PostgreSQL with SSL, separate staging/production environments and database migrations in deployment.
- Confirm current supported framework/dependency versions and update packages before production deployment.

## Security notes
- Admin/vendor permissions are enforced on the server, not by UI visibility.
- Do not promote users to ADMIN by editing client data. Bootstrap the first admin through the one-time seed process and remove seed credentials.
- Prices and stock are always read from the database at checkout; never trust client totals.
- Payment webhook signature and amount are verified server-side.
- Do not commit `.env` or payment credentials.