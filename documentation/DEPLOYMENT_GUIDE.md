# Production Deployment Guide (`www.example.com` & `admin.example.com`)

Both applications share one PostgreSQL database while deploying independently to separate subdomains.

## 1. Provision Shared PostgreSQL Database (Required for Multi-Project Hosting)

A local SQLite file cannot be shared across two separate Vercel serverless deployments. Create one managed PostgreSQL database:

- **Recommended Free/Managed Options**:
  - **Neon**: Create a project at https://neon.tech -> copy the pooled `DATABASE_URL` (`postgresql://...`).
  - **Supabase**: Create a project at https://supabase.com -> Settings -> Database -> copy the Connection Pooler URI (`postgresql://...`).

Run initial migrations & seed catalog from your terminal against production `DATABASE_URL`:

```bash
# PowerShell example
$env:DATABASE_URL="postgresql://user:pass@host/db?sslmode=require"
$env:ADMIN_INITIAL_EMAIL="admin@yourdomain.com"
$env:ADMIN_INITIAL_NAME="Studio Owner"
$env:ADMIN_INITIAL_PASSWORD="ChooseAStrong16+CharPassword1"
npm run db:migrate
npm run db:seed
```

## 2. Deploy Public Website (`www.example.com`) on Vercel

1. Import the GitHub repository into Vercel as **Project 1**.
2. Open **Settings -> Build and Deployment -> Root Directory**:
   - Set **Root Directory** to `public-website` (do NOT leave it empty / `.` because Next.js and `public/` assets live in the workspace app folder).
   - Keep **Include source files outside of the Root Directory in the Build Step** enabled so Vercel accesses `shared-contracts/` and root workspace manifests.
   - `public-website/vercel.json` automatically configures `installCommand` (`cd .. && npm install --include=dev`), `buildCommand` (`cd .. && npm run build:shared && npm run build:public`), and `outputDirectory` (`.next`).
3. Add Environment Variables to **Project 1**:
   - `DATABASE_URL` = your shared PostgreSQL connection string
   - `AUTH_SESSION_SECRET` = 32+ char random secret (e.g. `openssl rand -hex 32`)
   - `ANALYTICS_HASH_SECRET` = 32+ char random secret
   - `NEXT_PUBLIC_SITE_URL` = `https://www.example.com`
   - `NEXT_PUBLIC_CONTACT_EMAIL` = your studio business email
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` = digits only with country code (optional)
   - `NEXT_PUBLIC_CONTACT_ENDPOINT` = `/api/inquiries`
4. Attach custom domain `www.example.com` (and apex `example.com` redirect).

## 3. Deploy Separate Admin Application (`admin.example.com`) on Vercel

1. Import the same GitHub repository into Vercel as **Project 2**.
2. Open **Settings -> Build and Deployment -> Root Directory**:
   - Set **Root Directory** to `admin-application` (do NOT leave empty / `.`).
   - Keep **Include source files outside of the Root Directory in the Build Step** enabled.
   - `admin-application/vercel.json` automatically configures `installCommand` (`cd .. && npm install --include=dev`), `buildCommand` (`cd .. && npm run build:shared && npm run build:admin`), and `outputDirectory` (`.next`).
3. Add Environment Variables to **Project 2**:
   - `DATABASE_URL` = the exact same PostgreSQL connection string as Project 1
   - `AUTH_SESSION_SECRET` = 32+ char random secret
4. Attach custom domain `admin.example.com` (DNS `CNAME` record pointing `admin` -> `cname.vercel-dns.com`).

## 4. Troubleshooting `[NEXT_NO_ROUTES_MANIFEST]` on Vercel

If Vercel fails with:

`Error: [NEXT_NO_ROUTES_MANIFEST] The file "/vercel/path0/.next/routes-manifest.json" couldn't be found.`

that means **Root Directory** in Vercel Project Settings is still blank (pointing to repository root `/vercel/path0` instead of `public-website` or `admin-application`). Set **Settings -> General / Build and Deployment -> Root Directory** to `public-website` for the public site (or `admin-application` for the admin console), ensure **Include files outside the Root Directory** is enabled, and redeploy.

## 5. Verification Checklist

1. Visit `https://www.example.com/api/health` -> verify `{ "ok": true, "dialect": "postgres" }`.
2. Visit `https://admin.example.com` -> confirm login screen loads and `robots.txt` returns `Disallow: /`.
3. Sign in with your provisioned `ADMIN_INITIAL_EMAIL` account.
4. Update a feature price in **Pricing & Plans**, reload `https://www.example.com/services`, and confirm the configurator reflects the updated price immediately.
5. Submit a test inquiry on `https://www.example.com/contact` and confirm it appears in **Inquiries & Quotes** inside `admin.example.com`.
