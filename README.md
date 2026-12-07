# TechPartners

Futuristic digital showroom, website marketplace, requirement-driven custom web & software configurator, and dynamic server-validated pricing engine built with Next.js 16.

## Local Development

1. Install dependencies:

```bash
npm install
```

2. Copy environment variables if needed (`.env.example` -> `.env.local`):

```bash
NEXT_PUBLIC_CONTACT_EMAIL=techpartners.support@gmail.com
NEXT_PUBLIC_WHATSAPP_NUMBER=917092264160
```

3. Start the development server (`http://localhost:3000`):

```bash
npm run dev
```

4. Run verification checks:

```bash
npm test
npm run lint
npm run build
```

## Vercel Deployment

Import the repository directly into Vercel with the default root directory (`.`). Vercel auto-detects Next.js, installs dependencies, runs `next build`, and serves routes and static assets cleanly.
