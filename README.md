# Website Design Studio

A digital showroom and custom web development studio built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **Motion**, **[GSAP](https://github.com/greensock/GSAP.git)** (`gsap` + `ScrollTrigger`), **Three.js / React Three Fiber**, and **Lucide React**.

## Architecture Overview

This application acts as the central **Website Design Studio** marketplace and custom development storefront. Ready-made website products live in their own independent GitHub repositories and Vercel deployments; this storefront stores only public product metadata, multi-viewport showcase previews, package options, and optional `demoUrl` links.

```text
Standalone Website Repository (GitHub)
        ↓
Independent Vercel Production URL
        ↓
Website Design Studio (`src/data/websites.ts` → `demoUrl`)
```

No private repository URLs, source files, API secrets, user accounts, or payment gateways are exposed in this public showroom.

---

## Quick Configuration

1. Copy `.env.example` to `.env.local` for local development (or set these variables in **Vercel Project Settings → Environment Variables**):

```env
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
NEXT_PUBLIC_CONTACT_EMAIL=studio@yourdomain.com
NEXT_PUBLIC_WHATSAPP_NUMBER=14155550199
NEXT_PUBLIC_CONTACT_ENDPOINT=
```

2. Update studio legal entity and fallback configuration in [`src/config/studio.ts`](src/config/studio.ts).

3. Add or update ready-made website listings in [`src/data/websites.ts`](src/data/websites.ts):
   - Place preview imagery in `public/images/websites/`
   - Populate `demoUrl` with your live Vercel deployment URL to automatically activate the **Live Preview** button (omitted automatically when `demoUrl` is unset)
   - Customize per-website `packages` and `features`

4. Customize service categories in [`src/data/services.ts`](src/data/services.ts) and industry categories in [`src/data/categories.ts`](src/data/categories.ts).

---

## Local Development & Production Build

```bash
npm install
npm run dev
```

Verify type-checking, linting, and production output before deploying:

```bash
npm run lint
npm run build
npm run start
```

---

## Vercel & Custom Hosting Deployment

- **Vercel**: Push this repository to GitHub and import it in Vercel. Dynamic routes (`/websites/[slug]`), `sitemap.xml`, `robots.txt`, and `opengraph-image` build cleanly with Next.js App Router so browser refreshes work across all routes without 404 errors.
- **Custom Infrastructure**: Run `npm run build && npm run start` behind Node.js / reverse proxy with the same `NEXT_PUBLIC_*` environment variables.
"# WebDesignStudio" 
