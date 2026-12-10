# Candy Store — Multi-vendor marketplace

Next.js App Router + Neon PostgreSQL + Neon Auth + Prisma + Paystack (NGN).

## Included in this foundation
- Premium responsive storefront, category browsing, product detail pages
- Neon-hosted PostgreSQL/Prisma data model for users, vendors, products, carts, addresses, orders, payments and reviews
- Neon Auth-managed email/password and email OTP sign-in, sign-up, sessions, and optional Google social sign-in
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

5. Initialize the Neon database schema. This repository currently has no checked-in Prisma migration history, so for the initial setup run:

   ```bash
   npm run db:push
   ```

   Do not use `npm run db:deploy` until Prisma migration files have been created and committed. For ongoing production schema changes, create and review migrations in development with `npm run db:migrate`, commit the generated `prisma/migrations` directory, and apply them to production with `npm run db:deploy`. Seed optional starter categories/admin data with `npm run db:seed` only after reviewing the seed credentials and using a strong one-time admin password.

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

## Neon Auth setup

The marketplace now uses Neon Auth as its authentication provider. The browser client uses `NEXT_PUBLIC_NEON_AUTH_URL`; the server handler and session verifier use `NEON_AUTH_BASE_URL`. Both must be the exact Auth URL copied from the Neon Console and must end in `/neondb/auth`.

1. Install dependencies and generate Prisma Client:

   ```bash
   npm install
   npm run db:generate
   ```

2. Add the following variables to `.env.local` and to the Vercel project (Production, Preview, and Development as needed):

   - `NEON_AUTH_BASE_URL` = the Neon Auth URL.
   - `NEXT_PUBLIC_NEON_AUTH_URL` = the same Neon Auth URL.
   - `NEON_AUTH_COOKIE_SECRET` = a unique random secret with at least 32 characters. Generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`.
   - Keep the existing Neon PostgreSQL `DATABASE_URL` and `DATABASE_URL_UNPOOLED` / `DIRECT_URL` variables.

3. Restart the local server or redeploy on Vercel after setting the variables.

4. Open `/register` to create a Neon Auth account and `/login` to sign in. Google sign-in must also be enabled and configured in the Neon Auth settings.

The server session bridge links Neon Auth identities to the marketplace's Prisma `User` row by email. This preserves existing orders, carts, and vendor records for users who register in Neon Auth using the same email address. Existing Auth.js password hashes are not imported into Neon Auth; returning users must create/reset their Neon Auth credentials once. Marketplace roles remain stored in Prisma and are never taken from browser-supplied data.

The JWKS URL is Neon Auth's signing-key discovery endpoint. The official Neon Auth SDK validates and manages sessions for the app; the project does not need to manually hardcode or parse the JWKS response.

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

### Google sign-in and password recovery

- The Neon Auth UI provider enables the Google button and the forgot-password flow. The Google provider must also be enabled in the Neon Console under the project's Auth settings.
- In Neon Console, open the Auth configuration for this project, enable Google, and enter the Google OAuth client ID and client secret obtained from Google Cloud Console. Add the callback/redirect URI shown by Neon to the Google OAuth client's Authorized redirect URIs. Use the exact URI displayed by Neon; do not guess or substitute a generic NextAuth callback.
- Add the production Candy Store URL (and localhost for development, if shown as an allowed origin/redirect setting) to the allowed origins/redirect URLs in Neon Auth.
- The sign-in page links to `/auth/forgot-password`; the Neon Auth dynamic page also provides its reset-password view. Configure the email sender/provider in Neon Auth so reset emails can be delivered.
- Google OAuth credentials and email-provider credentials belong in Neon Console, not in source code or committed environment files.


## Firebase setup (clean database)

This deployment uses Firebase project `candy-store-85e1e`. Create a Cloud Firestore database and enable Email/Password (and Google if desired) under Firebase Authentication.

### Render environment variables

Set the following public Firebase web-app values:

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=candy-store-85e1e.firebaseapp.com`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID=candy-store-85e1e`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=candy-store-85e1e.firebasestorage.app`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=426717009807`
- `NEXT_PUBLIC_FIREBASE_APP_ID=1:426717009807:web:a8978387bbabb2702c5dfa`
- `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-TMZ253D92N`
- `FIREBASE_SERVICE_ACCOUNT_JSON`: the complete Firebase Admin service-account JSON, stored as a private Render environment variable. Never commit this JSON or expose its private key.

Add `candy-store-9bnb.onrender.com` to Firebase Authentication > Settings > Authorized domains. The Firebase `authDomain` remains `candy-store-85e1e.firebaseapp.com`; it is not the Render hostname.

The Firebase SDK and server Admin SDK are initialized in `src/lib/firebase/client.ts` and `src/lib/firebase/admin.ts`. The migration of all legacy Prisma-backed marketplace routes is a separate required step; do not remove the old database dependencies until those routes and pages have been migrated and the build passes.
