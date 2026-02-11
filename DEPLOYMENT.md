# Deployment Guide (GitHub + Vercel + Custom Domain)

This guide is for deploying `jewelry-store` to Vercel and connecting a custom domain (including Freenom-managed domains).

## 1) Push project to GitHub

Run in project root:

```bash
git init
git add .
git commit -m "Initial production setup"
```

Create a new empty repository on GitHub, then:

```bash
git remote add origin <YOUR_GITHUB_REPO_URL>
git branch -M main
git push -u origin main
```

## 2) Import project in Vercel

1. Go to `https://vercel.com/new`
2. Select your GitHub repository.
3. Framework should auto-detect as `Next.js`.
4. Create project.

## 3) Configure environment variables in Vercel

Project -> Settings -> Environment Variables.

Add these:

- `DATABASE_URL`
- `NEXTAUTH_SECRET`
- `NEXTAUTH_URL`
- `NEXT_PUBLIC_SITE_URL`
- `AUTH_LOGIN_MAX_ATTEMPTS` (e.g. `5`)
- `AUTH_LOGIN_LOCKOUT_BASE_SECONDS` (e.g. `30`)
- `AUTH_LOGIN_LOCKOUT_MAX_SECONDS` (e.g. `900`)
- `ADMIN_EMAIL` (optional)
- `SMTP_HOST` (`smtp-relay.brevo.com`)
- `SMTP_PORT` (`587`)
- `SMTP_USER` (Brevo login email)
- `SMTP_PASS` (Brevo SMTP key)
- `SMTP_FROM` (e.g. `Golden Grace <goldengrace011@gmail.com>`)
- `CONTACT_EMAIL` (contact form inbox)
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

If you use Supabase pooler on Vercel, set `DATABASE_URL` with Prisma-safe params:

- `?pgbouncer=true&connection_limit=1&sslmode=require`
- Example:
  `postgresql://USER:PASSWORD@aws-REGION.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1&sslmode=require`

For production domain `<your-domain.com>`:

- `NEXTAUTH_URL=https://<your-domain.com>`
- `NEXT_PUBLIC_SITE_URL=https://<your-domain.com>`

Login lockout behavior defaults to `5` failed attempts, with escalating lock durations from `30s` up to the configured max.

## 4) Database schema in production

This project currently uses `prisma db push` flow.

After first deploy, run once against production DB:

```bash
npx prisma db push
```

If you need seed data:

```bash
npm run db:seed
```

## 5) Configure domain in Vercel

1. Project -> Settings -> Domains
2. Add:
- `<your-domain.com>`
- `www.<your-domain.com>`

Vercel will show required DNS records.

## 6) Freenom DNS setup

If domain is managed in Freenom:

Option A (recommended): set nameservers to Vercel:

- `ns1.vercel-dns.com`
- `ns2.vercel-dns.com`

Option B: keep Freenom DNS and copy exact A/CNAME records from Vercel domain screen.

Wait for DNS propagation, then verify in Vercel.

## 7) Brevo SMTP requirements

In Brevo:

- Create SMTP key and set it in `SMTP_PASS`.
- Use your Brevo login email in `SMTP_USER`.
- Set `SMTP_FROM` as the sender value you want users to see.

## 8) Stripe webhooks (production)

In Stripe Dashboard:

1. Add webhook endpoint:
- `https://<your-domain.com>/api/webhooks/stripe`

2. Subscribe to events used by app (at least `checkout.session.completed`).
3. Copy webhook signing secret to:
- `STRIPE_WEBHOOK_SECRET`

## 9) Cloudinary setup

Make sure production credentials are valid:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Admin product uploads rely on `/api/cloudinary/signature`.

## 10) Deploy from CLI (optional)

If you prefer CLI:

```bash
npx vercel login
npx vercel link
npx vercel --prod
```

## 11) Production checklist

- Vercel deployment is green
- Environment variables set correctly
- Database reachable from Vercel
- `prisma db push` executed
- Stripe webhook configured
- Brevo SMTP credentials verified
- Domain SSL active (`https`)
- Login, register, verify email, reset password, checkout, and contact form tested end-to-end
