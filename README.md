# Web Design Studio

Digital showroom, requirement-driven custom web & software configurator, verified customer reviews, privacy-conscious visitor analytics, and a separate administrative console.

## Monorepo Architecture

```text
/
├── public-website/      # Public Next.js 16 showroom (www.example.com)
├── admin-application/   # Separate Admin Next.js 16 console (admin.example.com)
├── shared-contracts/    # Shared types, pricing engine, validation, DB migrations & repositories
└── documentation/       # Architecture, pricing, review/analytics comparison & deployment guides
```

## Quick Local Development

1. Install workspace dependencies:

```bash
npm install
```

2. Initialize database schema & seed catalog (automatically uses shared `.data/studio.db` locally if `DATABASE_URL` is unset, or PostgreSQL when `DATABASE_URL=postgresql://...` is set):

```bash
npm run db:migrate
npm run db:seed
```

3. Provision an initial Super Admin account for the Admin Console:

```bash
node shared-contracts/src/server/cli/create-admin.mts admin@studio.local "Studio Admin" "StrongAdminPass123"
```

4. Run the public website (`http://localhost:3000`) and separate admin console (`http://localhost:3001`):

```bash
npm run dev:public
npm run dev:admin
```

5. Run all checks across all workspaces:

```bash
npm test
npm run lint
npm run build
```

## Documentation

- [Architecture & Database](documentation/ARCHITECTURE_AND_DATABASE.md)
- [Pricing & Maintenance Plans](documentation/PRICING_AND_MAINTENANCE.md)
- [Reviews & Analytics Provider Comparison & Setup](documentation/REVIEWS_AND_ANALYTICS_SETUP.md)
- [Vercel Subdomain & PostgreSQL Deployment Guide](documentation/DEPLOYMENT_GUIDE.md)
