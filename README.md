# Golden Grace Jewelry Store

Production-ready fullstack jewelry e-commerce app built with Next.js App Router.

## Tech stack

- Next.js 14 + TypeScript
- Tailwind CSS
- Prisma + PostgreSQL
- NextAuth (Credentials)
- Stripe Checkout + Webhooks
- Brevo SMTP + Nodemailer (verification, reset password, contact)
- Cloudinary (admin image uploads)
- next-intl (`en` / `ka`)
- Zustand (cart)

## Core features

- Luxury storefront UI with localized content
- Product catalog, category and filter support
- Product details with quantity selector and auth-gated purchase actions
- Cart + checkout + Stripe payment flow
- Account area:
  - Profile
  - Addresses
  - Security (change password)
  - Payment methods (Stripe setup intent)
  - Orders
- Email flows:
  - 6-digit email verification OTP
  - Forgot/reset password
  - Contact form delivery
- Admin area for products, orders, users, analytics, settings

## Project structure

- `app/` routes and API handlers
- `components/` UI and feature components
- `lib/` business logic (auth, mail, stripe, db, validators, etc.)
- `messages/` i18n JSON files
- `prisma/` schema and seed
- `store/` Zustand stores

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Create local env file:

```bash
cp .env.example .env
```

PowerShell:

```powershell
Copy-Item .env.example .env
```

3. Set environment values in `.env`.

4. Generate Prisma client and push schema:

```bash
npm run prisma:generate
npm run prisma:push
```

5. (Optional) Seed sample data:

```bash
npm run db:seed
```

6. Start dev server:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Environment variables

Check `.env.example` for the full list.

Required in most environments:

- `DATABASE_URL`
- `NEXTAUTH_SECRET`
- `NEXTAUTH_URL`
- `NEXT_PUBLIC_SITE_URL`
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `SMTP_FROM`
- `CONTACT_EMAIL`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Optional:

- `ADMIN_EMAIL`

Supabase + Vercel note:

- Use the Supabase pooler connection string for `DATABASE_URL` and include `pgbouncer=true&connection_limit=1`.
- Example format:
  `postgresql://USER:PASSWORD@aws-REGION.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1&sslmode=require`
- Without those params, Prisma can fail in serverless with errors like `prepared statement "s1" already exists`.

## Auth flow notes

- Registration creates account as unverified.
- User must verify email with OTP before normal sign-in.
- Password reset tokens are hashed and expire.
- Protected account/admin routes require authenticated session.

## Useful scripts

- `npm run dev` - start development server
- `npm run build` - production build
- `npm run start` - run production server
- `npm run lint` - lint
- `npm run prisma:generate` - generate Prisma client
- `npm run prisma:push` - sync schema to DB
- `npm run prisma:migrate` - local migration workflow
- `npm run db:seed` - seed data

## Deployment

See full step-by-step guide in `DEPLOYMENT.md` (GitHub + Vercel + custom domain/Freenom + DNS + production checklist).
