# TechPartners — Technical & Content SEO Audit

**Website:** https://www.techpartners.in  
**Framework:** Next.js 16.5.0 (App Router, TypeScript, Turbopack, `cacheComponents: true`)  
**Hosting / Source Control:** Vercel / GitHub  
**Target Market:** India (Startups, Small Businesses, Medium-Sized Businesses, Enterprises)  
**Audit Date:** December 2026

---

## 1. Existing App Router Structure & Public Routes

Inspected all route files under `src/app/`:

### Public Content Pages
| Route | Source File | Purpose | Indexing Status |
| :--- | :--- | :--- | :--- |
| `/` | `src/app/page.tsx` | Homepage (Hero, Studio Values, Featured Projects, 19 Categories, Services Preview, About Preview, CTA) | Indexable (`○` Static) |
| `/websites` | `src/app/websites/page.tsx` | Public Portfolio / Ready-Made Website Showroom & Filterable Catalog | Indexable (`○` Static) |
| `/websites/[slug]` | `src/app/websites/[slug]/page.tsx` | Dynamic Portfolio / Project Detail Pages (3 active projects) | Indexable (`◐` PPR + static params) |
| `/services` | `src/app/services/page.tsx` | Custom Development Services Overview, Dynamic INR Configurator & Maintenance Plans | Indexable (`○` Static) |
| `/services/[slug]` | `src/app/services/[slug]/page.tsx` | Dynamic Service Landing Pages (9 existing slugs prior to this audit) | Indexable (`◐` PPR + static params) |
| `/blog` | `src/app/blog/page.tsx` | Insights & Technical Guides Index | Indexable (`○` Static) |
| `/blog/[slug]` | `src/app/blog/[slug]/page.tsx` | Dynamic Technical & Pricing Guide Articles (10 existing posts) | Indexable (`◐` PPR + static params) |
| `/about` | `src/app/about/page.tsx` | About Us (15+ specialist collective, workflow, values, tech expertise) | Indexable (`○` Static) |
| `/contact` | `src/app/contact/page.tsx` | Contact Us, Direct WhatsApp/Email & 4-Step Project Brief Wizard | Indexable (`○` Static) |
| `/privacy` | `src/app/privacy/page.tsx` | Privacy Policy (India IT Act & DPDP Act, 2023) | Indexable (`○` Static) |
| `/terms` | `src/app/terms/page.tsx` | Terms & Conditions, IP, Refunds & Attributions | Indexable (`○` Static) |

### Active Public Portfolio Detail Routes (`src/data/websites.ts`)
- `/websites/advocates-management-application` — Advocates Management Application (Multi-role Client, Advocate & Admin legal portal)
- `/websites/pj-essence` — PJ Essence (Active client luxury perfumery e-commerce progress showcase, not for sale)
- `/websites/vignesh-career-portfolio` — Vignesh S — Engineering Portfolio (Delivered client C++ & industrial automation portfolio, sold)

### Existing Service Detail Routes (`src/data/service-seo.ts` & `src/data/catalog.ts`)
- `/services/website-design`
- `/services/website-development`
- `/services/ecommerce`
- `/services/business-websites`
- `/services/landing-pages`
- `/services/web-applications`
- `/services/3d-interactive-websites`
- `/services/api-integration`
- `/services/maintenance`

### Non-Page / Machine-Readable / Internal Routes (Excluded from Search Index Pages)
- `/sitemap.xml` (`src/app/sitemap.ts`)
- `/robots.txt` (`src/app/robots.ts`)
- `/llms.txt` (`public/llms.txt`)
- `/manifest.webmanifest` (`src/app/manifest.ts`)
- `/opengraph-image`, `/websites/[slug]/opengraph-image`, `/blog/[slug]/opengraph-image`
- `/api/catalog`, `/api/health`, `/api/inquiries`, `/api/pricing/calculate`, `/api/quotes`
- `/_not-found` (`src/app/not-found.tsx`)

No `/admin`, `/login`, `/auth`, or `/dashboard` routes exist in `src/app/`.

---

## 2. Existing SEO Foundations to Preserve

1. **Next.js Metadata API (`src/app/layout.tsx`, `src/config/seo.ts`)**:
   - `metadataBase` is configured to `https://www.techpartners.in`.
   - Title template `%s | TechPartners` is configured, with an absolute title on the homepage.
   - Deprecated `<meta name="keywords">` is already omitted across all pages.
   - Unique titles, descriptions, canonicals, Open Graph tags, and Twitter `summary_large_image` tags are generated per route.
   - Branded `1200×630` Open Graph images exist at `src/app/opengraph-image.tsx`, `src/app/websites/[slug]/opengraph-image.tsx`, and `src/app/blog/[slug]/opengraph-image.tsx`.
2. **Crawl & Discovery Files**:
   - `src/app/sitemap.ts` outputs all valid canonical public URLs under `https://www.techpartners.in` with accurate static `lastModified` dates and excludes API/private routes.
   - `src/app/robots.ts` allows `/` and disallows `/api/`, `/admin/`, `/dashboard/`, `/auth/`, and `/login/`, pointing to `https://www.techpartners.in/sitemap.xml`.
   - `public/llms.txt` provides structured Markdown context for AI crawlers.
3. **Structured Data (`src/lib/seo-schema.ts`)**:
   - Global `Organization` and `WebSite` (with `SearchAction`) JSON-LD in `src/app/layout.tsx`.
   - `BreadcrumbList` JSON-LD on inner pages via `Breadcrumbs`.
   - `Service` / `OfferCatalog` JSON-LD on homepage and `/services`, `Service` + `FAQPage` JSON-LD on `/services/[slug]`, `CollectionPage` on `/websites` and `/blog`, `Product` on `/websites/[slug]`, and `BlogPosting` on `/blog/[slug]`.
   - Does not fabricate `LocalBusiness` street addresses, phone numbers, aggregate ratings, reviews, or awards.
4. **Asset & Performance Hygiene**:
   - All website screenshots and branding images include descriptive `alt` attributes and exist under `public/` (enforced by `tests/seo.test.mts`).
   - Images are served via `next/image` with AVIF/WebP support (`next.config.ts`).

---

## 3. Identified SEO Issues & Gaps

### Issue 1 — Missing Dedicated Landing Pages for 2 Core Services
Comparing the 7 core offered services against existing routes:
- **Mobile Application Development** is currently bundled inside `/services/web-applications` (`"Web & Mobile Application Development Company in India"`). Users searching for `mobile app development company India`, `Android app development company`, `iOS app development company`, or `cross platform app development` lack a dedicated landing page.
- **Website Redesign** has no dedicated route and is only mentioned as a single capability bullet on `/services/website-design`. Users searching for `website redesign company India`, `website revamp services`, or `business website redesign` lack a dedicated landing page.

### Issue 2 — Existing Service Pages Need Keyword & Internal-Link Alignment
- `/services/web-applications` currently splits focus between web applications and mobile apps. Separating mobile app development to `/services/mobile-app-development` allows `/services/web-applications` to target `custom web application development company`, `SaaS application development company`, and `web portal development company` cleanly.
- `/services/ecommerce` uses `"E-Commerce Website Development & Storefront Engineering"` as its title without `"Company"` or `"India"` commercial intent modifiers.
- `/services/website-design` focuses primarily on general website design rather than explicitly capturing the `UI/UX design company India` and `website UI/UX design services` cluster.
- `/services/business-websites` specifies `relatedWebsiteCategorySlugs: ["business", "corporate", "startup", "healthcare", "real-estate"]`, which matches **zero** of the 3 active projects in `WEBSITES` (`saas`, `ecommerce`, `portfolio`), causing the "Related Showroom Projects" block to omit examples on `/services/business-websites`.
- `/services/page.tsx` and `CORE_PAGE_SEO.services.description` reference `"9 custom web development services"`, which becomes stale once the 2 missing service pages are added.

### Issue 3 — Homepage Keyword Alignment
- `CORE_PAGE_SEO.home` currently uses `"Website Design & Custom Development Studio in India"`. Updating it to `"Website Development & Design Company in India"` aligns directly with commercial high-intent Indian search queries (`website development company in India`, `website design company in India`, `custom website development company`) while remaining concise and natural.

### Issue 4 — Service Schema Offer URL Mismatch
- `buildServiceJsonLd` (`src/lib/seo-schema.ts`) sets `offers.url` to `/contact?projectType=${encodeURIComponent(service.h1)}`. However, `resolveInquiryContext` (`src/lib/contact.ts`) validates `projectType` against `ALLOWED_PROJECT_TYPES` (`STUDIO_SERVICES.map(s => s.title)` + `PROJECT_TYPES`), not `service.h1`. Passing the matching service title ensures Offer links prefill `/contact` accurately.

### Issue 5 — Informational Content Coverage Gaps
- `src/data/blog.ts` already covers 10 strong guides (cost in India, choosing a company, custom vs ready-made, React vs Next.js, e-commerce cost, custom web app benefits, why small businesses need a website, maintenance guide, payment gateways, AI integration).
- Remaining high-value informational topics to schedule for future publication (documented in `docs/seo-keyword-map.md`): *Business Website vs Web Application*, *How to Create an Online Store for a Small Business*, *Features Every Business Website Should Have*, *How to Improve Website Loading Speed*, *When Should a Business Redesign Its Website?*, *Android vs iOS Application Development*, and *UI vs UX Design Explained*.

---

## 4. Recommended Keyword-to-Page Mapping Summary

| Cluster | Primary Target Page | Primary Keyword Candidate | Action |
| :--- | :--- | :--- | :--- |
| Main Website Development | `/` | `website development company in India` | Optimize homepage metadata & SEO config |
| Business Website Development | `/services/business-websites` | `business website development` | Improve existing page keywords & project links |
| E-commerce Website Development | `/services/ecommerce` | `ecommerce website development company India` | Improve existing page title, keywords & copy |
| Custom Web Application Development | `/services/web-applications` | `custom web application development company` | Refocus existing page on web apps/SaaS/portals |
| Mobile Application Development | `/services/mobile-app-development` | `mobile app development company India` | **Create new dedicated service page** |
| UI/UX Design | `/services/website-design` | `UI UX design company India` | Improve existing design page for UI/UX cluster |
| Website Redesign | `/services/website-redesign` | `website redesign company India` | **Create new dedicated service page** |
| Website Maintenance | `/services/website-maintenance` *(existing: `/services/maintenance`)* | `website maintenance services India` | Improve existing `/services/maintenance` (avoid duplicate route) |
