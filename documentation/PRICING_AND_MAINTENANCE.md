# Dynamic Pricing & Maintenance Plans

## 1. Centralized Server-Side Pricing Engine

All authoritative pricing calculations execute server-side in `shared-contracts/src/pricing-engine.ts` (`calculateAuthoritativeQuote`) backed by live database configuration (`pricing_rules`, `pricing_packages`, `websites`, `website_features`, `features`, `maintenance_plans`, `discounts`). Browser clients cannot inject or override prices, discounts, or included-feature statuses.

### Formula

```text
One-Time Subtotal =
  Base Package / Ready-Made Edition Price
  + Additional Page Charges (max(0, requestedPages - includedPages) * additionalPageUnitPrice)
  + Page Complexity Adjustment (round((base + extraPages) * (multiplier - 1)))
  + Optional Custom Sections (customSectionsCount * customSectionPrice)
  + Non-Included Feature Charges (one_time + per_page * requestedPages)
  + Non-Included Integration Charges (one_time)

One-Time Total = max(0, One-Time Subtotal - Verified Discount)
```

Separate from One-Time Total:
- **Monthly Recurring Total**: monthly features + monthly maintenance plans.
- **Annual Recurring Total**: annual features + annual maintenance plans.
- **Custom Quote Items**: features or custom maintenance requiring manual technical scoping.
- **Third-Party Costs**: payment gateway fees, WhatsApp Cloud API conversation charges, email/SMS credits, Google Maps billing, AI inference tokens, and hosting/domain renewals are itemized transparently outside development charges.

### Zero Double-Charging

Every ready-made website carries an explicit `website_features` capability inventory (`included`, `optional_upgrade`, `not_applicable`). When a customer selects a feature already marked `included` on that website or package tier, the server records it as `includedInBase: true` at `₹0`.

### Immutable Quotation Snapshots

When a quote is saved (`POST /api/quotes` or attached to `POST /api/inquiries`), `quotations.snapshot_json` and `quote_items` store an immutable snapshot of all prices and selections at quote creation time so subsequent admin price updates never alter existing quotes.

## 2. Maintenance Plans

Configured dynamically in `maintenance_plans` and editable in the Admin Console:
- **Monthly Plans** (`Starter Monthly Care`, `Growth Monthly Care`, `Pro Engineering Monthly`)
- **Annual Plans** (`Annual Essential Care`, `Annual Priority Care`)
- **Custom Maintenance Plan** (`Custom Quote`)

Each plan explicitly defines:
- Configurable price & billing cycle
- Included support hours (never unlimited unless explicitly configured)
- Update frequency & response-time SLA
- Included services & excluded services
- Additional hourly service rate
- Hosting, domain, and third-party fee disclaimers
