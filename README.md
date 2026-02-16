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
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`

Optional:

- `ADMIN_EMAIL`

## Environment Variables on Vercel

1. Open Vercel project settings -> `Environment Variables`.
2. Add all required variables from `.env.example`, including:
   - Auth: `NEXTAUTH_SECRET`, `NEXTAUTH_URL`
   - Database: `DATABASE_URL`
   - Security/rate-limit: `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`
   - Mail, Stripe, Cloudinary values
3. Set values for the correct environments (`Production`, `Preview`, `Development` as needed).
4. Redeploy after updates so the new values are applied.

If any secret is leaked, rotate it immediately in the source provider and update the new value in Vercel before redeploying.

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

---

## ქართული ვერსია (დეტალური აღწერა)

ეს პროექტი არის **fullstack ონლაინ საიუველირო მაღაზია** (`Golden Grace`), რომელიც აწყობილია `Next.js 14 App Router`-ზე. პროექტი არ არის მხოლოდ სტატიკური ლენდინგი; მას აქვს რეალური backend, მონაცემთა ბაზა, აუთენთიფიკაცია, გადახდები, ადმინისტრირების პანელი და ელფოსტის ფლოები.

### რაზეა აწყობილი

- `Next.js 14` + `TypeScript`
- `Tailwind CSS` (UI სტილიზაცია)
- `Prisma + PostgreSQL` (მონაცემთა ბაზის ფენა)
- `NextAuth (Credentials + JWT session)` (ლოგინი/როლები)
- `Stripe` (Checkout + Webhooks + Card methods)
- `Nodemailer/Brevo SMTP` (ვერიფიკაცია, პაროლის აღდგენა, contact)
- `Cloudinary` (ადმინიდან სურათების ატვირთვა)
- `next-intl` (`en` / `ka`) და locale-cookie
- `Zustand` (კალათა client-side persist-ით)

### არქიტექტურა

- `app/` შეიცავს App Router გვერდებს, layout-ებს და `app/api/*` route handler-ებს.
- `components/` შეიცავს UI/feature კომპონენტებს (server და client ნაწილებს).
- `lib/` არის ბიზნეს-ლოგიკა: auth, db, orders, stripe, mail, validators, analytics.
- `prisma/` შეიცავს schema-ს და seed-ს.
- `messages/` არის ლოკალიზაციის json ფაილები (`en.json`, `ka.json`).
- `store/` შეიცავს Zustand store-ს (კალათა ინახება `localStorage`-ში).

### სტატიკურია თუ დინამიკური

პროექტი არის **ძირითადად დინამიკური SSR აპი**.

- `npm run build` შედეგით, route-ების დიდი ნაწილი არის `ƒ Dynamic` (server-rendered on demand).
- სტატიკურად პრერენდერდება მხოლოდ `○ /robots.txt` და `○ /sitemap.xml`.
- ამიტომ ეს არ არის `next export` ტიპის pure-static საიტი; სჭირდება Node runtime და გარემოს ცვლადები.

### ძირითადი ფუნქციონალი

- პროდუქტის კატალოგი, კატეგორიები, ფილტრები, ძებნა, ფასდაკლებები.
- პროდუქტის დეტალური გვერდი, რაოდენობის არჩევა, კალათაში დამატება.
- Checkout ფლოი `Stripe Checkout`-ზე.
- შეკვეთის სტატუსების დამუშავება webhook-ით (`PENDING/PAID/CANCELLED`) და stock განახლება ტრანზაქციით.
- მომხმარებლის კაბინეტი: პროფილი, მისამართები, პაროლის შეცვლა, გადახდის ბარათები, შეკვეთები.
- ავტორიზაცია + ვერიფიკაცია: რეგისტრაცია, 6-ნიშნა email OTP, forgot/reset password.
- ადმინ პანელი: პროდუქტები, შეკვეთები, კატეგორიები, მომხმარებლები, analytics, settings.

### უსაფრთხოება და წვდომა

- `middleware.ts` იცავს `/admin/*` და `/account/*` როუტებს.
- `/admin` ითხოვს `ADMIN` როლს.
- ყველა account/admin API endpoint ამოწმებს სესიას.
- პაროლები ინახება `bcrypt` hash-ით.
- reset-token/verification-code ინახება hash-ით და ვადაგასვლით.

### API ფენა

პროექტში არის მრავალ endpoint-იანი API ფენა `app/api/*` ქვეშ (auth, account, admin, checkout, webhook, contact, locale, cloudinary signature). ეს backend ნაწილს სრულად ამავე პროექტში ამუშავებს.

### Deployment-ისთვის რა არის საჭირო

- Database (`DATABASE_URL`)
- Auth env-ები (`NEXTAUTH_SECRET`, `NEXTAUTH_URL`)
- Stripe keys/webhook secret
- SMTP კონფიგურაცია
- Cloudinary credentials
- `NEXT_PUBLIC_SITE_URL`

დეტალური დეფლოის ინსტრუქცია არის `DEPLOYMENT.md`-ში.
