# Customer Reviews & Website Analytics — Comparison & Setup Guide

## 1. Customer Review System Comparison

| Option | Free Tier / Cost | Commercial Use & API | Moderation & Verification | Data Ownership | Verdict |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Native DB Review System** | ₹0 extra SaaS cost | Full internal REST APIs | Pre-publish moderation (`pending -> approved`), tied to completed `projects` | 100% self-owned | **Implemented Default** |
| **Google Business Profile API** | Free (`300 QPM` after approval) | OAuth 2.0 (`accounts.locations.reviews`) | Replies supported; no per-project filtering | Hosted on Google | Optional Future Sync |
| **Trustpilot / Judge.me / CusRev** | Free tiers limited or Shopify/WP-bound | Scripts/widgets/paid API plans | Platform-controlled branding & rules | Third-party SaaS | Not needed for custom showroom |

### Optional External Setup Report: Google Business Profile Reviews

Do not claim Google reviews are active until you complete manual verification:

1. **Platform Name**: Google Business Profile API (`mybusiness.googleapis.com` / Business Profile APIs)
2. **Official Website**: https://developers.google.com/my-business/content/review-data
3. **Free-Tier Restrictions & Prerequisites**:
   - No per-request fee; default quota after approval is `300 QPM`.
   - Requires a Google Business Profile verified and active for at least **60 days** with an active official website linked.
   - Requires manual Google Cloud API access approval (project quota starts at `0 QPM` until approved via Google's access request form).
4. **Configuration Steps**:
   - Create a project in Google Cloud Console (`https://console.cloud.google.com/`).
   - Enable the Google My Business / Business Profile APIs and submit the official Business Profile API Access Request Form with your Project Number.
   - Wait for quota approval (`0 QPM` -> `300 QPM`).
   - Create OAuth 2.0 Client credentials (`Web application`) with scope `https://www.googleapis.com/auth/business.manage` and obtain a server-side refresh token for your business account.
5. **Required Environment Variables (Public Website Server Only)**:
   - `GBP_CLIENT_ID`
   - `GBP_CLIENT_SECRET`
   - `GBP_REFRESH_TOKEN`
   - `GBP_ACCOUNT_ID`
   - `GBP_LOCATION_ID`

---

## 2. Website Analytics Comparison

| Option | Cost & License | Privacy & Cookie Consent | Hosting & Ownership | Admin Reporting | Verdict |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **First-Party PostgreSQL Analytics** | ₹0 extra cost | Cookieless `sessionStorage` ID + daily rotating SHA-256 visitor hash; zero raw IP/PII stored | Runs inside existing shared DB & API | Native Admin Analytics tab with project & quote metrics | **Implemented Default** |
| **Umami** | MIT (free self-host / cloud free tier) | Cookieless | Requires separate Node/DB service or cloud account | External dashboard or API sync | Strong optional alternative |
| **Plausible CE** | AGPLv3 (paid cloud / self-hosted) | Cookieless | Requires 2GB+ Docker host | External dashboard | Good marketing option |
| **PostHog** | MIT core (1M free events/mo cloud) | Session replay/cookies require consent | Heavy self-host (ClickHouse + Redis) | Product funnels & replays | Overkill for showroom |
| **Google Analytics 4** | Free proprietary | Consent banner required in many regions | Hosted by Google (`14`-month standard cap) | External property + sampling | Optional marketing add-on |

### Privacy & Bot Handling Implemented
- Route changes trigger `POST /api/analytics/collect` once per navigation (no component re-render inflation).
- Automated crawlers (`Googlebot`, `curl`, headless bots, missing UAs) are flagged `is_bot = true` and excluded from visitor/pageview totals.
- Raw client IPs are transformed immediately via `SHA-256(ANALYTICS_HASH_SECRET + UTC_DATE + IP + browser/device)` and never written to disk.
