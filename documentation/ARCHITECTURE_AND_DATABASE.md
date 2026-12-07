# Web Design Studio — Architecture & Database Reference

## 1. Workspace Structure

```text
/
├── package.json                  # npm workspaces root
├── shared-contracts/             # @wds/shared (types, pricing engine, validation, DB, auth, analytics)
├── public-website/               # Public Next.js 16 showroom (www.example.com)
├── admin-application/            # Separate Admin Next.js 16 console (admin.example.com)
└── documentation/                # Architecture, pricing, integration, and deployment docs
```

- **Shared Package Boundary**:
  - `@wds/shared` exports strictly isomorphic TypeScript contracts, pricing calculations, search normalization, and input sanitization safe for browser bundles.
  - `@wds/shared/server` exports database connections (`pg` / `node:sqlite`), reversible migrations, repositories, `scryptSync` password hashing, RBAC, rate limiting, and daily-salted analytics hashing. It is imported only by Server Components and API Route Handlers.

## 2. Database Entities & Relationships

All tables live in `shared-contracts/migrations/{postgres,sqlite}/001_initial_up.sql` with matching down migrations in `001_initial_down.sql`.

- **Identity & Security**: `roles`, `users`, `sessions`, `admin_audit_logs`, `rate_limits`
- **Catalog & Pricing Configuration**: `pricing_rules`, `pricing_packages`, `websites`, `features`, `website_features`, `maintenance_plans`, `discounts`
- **Quotes, Inquiries & Projects**: `quotations`, `quote_items`, `inquiries`, `projects`
- **Verified Customer Reviews**: `reviews` (with partial unique indexes preventing duplicate reviews per project/website)
- **Privacy-Conscious Analytics**: `analytics_sessions`, `analytics_events`

## 3. Migrations

Run migrations using the shared CLI:

```bash
npm run db:migrate
npm run db:seed
```

To roll back the latest migration:

```bash
node shared-contracts/src/server/cli/migrate.mts down
```

To provision an initial `super_admin` account safely from CLI:

```bash
node shared-contracts/src/server/cli/create-admin.mts admin@yourdomain.com "Studio Owner" "YourStrongPassword123"
```
