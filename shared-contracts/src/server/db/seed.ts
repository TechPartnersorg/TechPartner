import { randomUUID } from "node:crypto";
import {
  DEFAULT_CONFIGURABLE_FEATURES,
  DEFAULT_DISCOUNTS,
  DEFAULT_MAINTENANCE_PLANS,
  DEFAULT_PRICING_RULES,
  WEBSITE_CATEGORIES,
  WEBSITES,
} from "../../index.ts";
import { hashPassword } from "../crypto.ts";
import { RBAC_ROLE_DEFINITIONS } from "../rbac.ts";
import type { DatabaseClient } from "./client.ts";

export async function seedDatabase(db: DatabaseClient): Promise<void> {
  const now = new Date().toISOString();

  await db.transaction(async (tx) => {
    if (tx.dialect === "postgres") {
      await tx.query("SELECT pg_advisory_xact_lock(72819402)");
    }
    // 1. RBAC roles
    for (const roleDef of RBAC_ROLE_DEFINITIONS) {
      await tx.execute(
        `INSERT INTO roles (id, name, description, permissions_json, created_at)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (name) DO NOTHING`,
        [
          roleDef.id,
          roleDef.name,
          roleDef.description,
          JSON.stringify(roleDef.permissions),
          now,
        ]
      );
    }

    // 2. Global pricing rules (only insert if absent so admin edits persist)
    const existingRules = await tx.queryOne<{ id: string }>(
      "SELECT id FROM pricing_rules WHERE id = $1",
      ["default"]
    );
    if (!existingRules) {
      await tx.execute(
        `INSERT INTO pricing_rules (id, rules_json, updated_at)
         VALUES ($1, $2, $3)
         ON CONFLICT (id) DO NOTHING`,
        ["default", JSON.stringify(DEFAULT_PRICING_RULES), now]
      );
    }

    // 3. Custom base package + 57 category packages
    await tx.execute(
      `INSERT INTO pricing_packages (
        id, slug, scope, category_slug, tier, name, badge,
        base_price, included_pages, additional_page_price, delivery_estimate,
        description, included_features_text_json, included_feature_slugs_json,
        highlighted, is_active, sort_order, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
      ON CONFLICT (id) DO NOTHING`,
      [
        "custom-base",
        "custom-base",
        "custom",
        "custom",
        "custom_base",
        "Custom Website Base Package",
        "Flexible Base",
        DEFAULT_PRICING_RULES.customBasePrice,
        DEFAULT_PRICING_RULES.customIncludedPages,
        DEFAULT_PRICING_RULES.additionalPagePrice,
        "5–10 business days",
        "Modular custom website baseline with responsive layout, brand tokens, and inquiry routing. Add extra pages, complexity, features, and integrations based on project requirements.",
        JSON.stringify([
          "Requirement-driven technology stack selection",
          "Up to 4 structured pages included",
          "Responsive mobile, tablet & desktop layout",
          "SEO metadata & semantic structure",
        ]),
        JSON.stringify([]),
        true,
        true,
        0,
        now,
      ]
    );

    let pkgOrder = 10;
    for (const cat of WEBSITE_CATEGORIES) {
      for (const pkg of cat.packages) {
        pkgOrder += 10;
        await tx.execute(
          `INSERT INTO pricing_packages (
            id, slug, scope, category_slug, tier, name, badge,
            base_price, included_pages, additional_page_price, delivery_estimate,
            description, included_features_text_json, included_feature_slugs_json,
            highlighted, is_active, sort_order, updated_at
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
          ON CONFLICT (id) DO NOTHING`,
          [
            pkg.id,
            pkg.id,
            "category",
            cat.slug,
            pkg.tier ?? "basic",
            pkg.name,
            pkg.badge ?? null,
            pkg.price ?? DEFAULT_PRICING_RULES.customBasePrice,
            pkg.includedPages ?? 4,
            pkg.additionalPagePrice ?? 500,
            pkg.deliveryEstimate,
            pkg.description,
            JSON.stringify(pkg.includes),
            JSON.stringify(pkg.includedFeatureSlugs ?? []),
            Boolean(pkg.highlighted),
            true,
            pkgOrder,
            now,
          ]
        );
      }
    }

    // 4. Configurable features & integrations
    for (const feat of DEFAULT_CONFIGURABLE_FEATURES) {
      await tx.execute(
        `INSERT INTO features (
          id, slug, name, description, category, pricing_model, price,
          availability, estimated_effort, dependencies_json,
          third_party_required, third_party_cost_note, is_active, sort_order,
          created_at, updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
        ON CONFLICT (slug) DO NOTHING`,
        [
          feat.id,
          feat.slug,
          feat.name,
          feat.description,
          feat.category,
          feat.pricingModel,
          feat.price,
          feat.availability,
          feat.estimatedEffort,
          JSON.stringify(feat.dependencies),
          feat.thirdPartyRequired,
          feat.thirdPartyCostNote ?? null,
          feat.isActive,
          feat.sortOrder,
          now,
          now,
        ]
      );
    }

    // 5. Ready-made websites & capability inventory
    const featureRows = await tx.query<{ id: string; slug: string }>(
      "SELECT id, slug FROM features"
    );
    const featureIdBySlug = new Map(featureRows.map((r) => [r.slug, r.id]));

    for (const site of WEBSITES) {
      await tx.execute(
        `INSERT INTO websites (
          id, slug, name, tagline, category, category_label, short_description,
          description, purpose, target_audience, design_concept, main_functionality,
          image, gallery_json, demo_url, technologies_json, features_json,
          highlights_json, technical_inventory_json, base_price, pricing_tier,
          included_pages, availability, featured, is_active, release_date,
          created_at, updated_at
        ) VALUES (
          $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28
        )
        ON CONFLICT (slug) DO NOTHING`,
        [
          site.id,
          site.slug,
          site.name,
          site.tagline,
          site.category,
          site.categoryLabel,
          site.shortDescription,
          site.description,
          site.purpose,
          site.targetAudience,
          site.designConcept,
          site.mainFunctionality,
          site.image,
          JSON.stringify(site.gallery),
          site.demoUrl ?? null,
          JSON.stringify(site.technologies),
          JSON.stringify(site.features),
          JSON.stringify(site.highlights),
          JSON.stringify(site.technicalInventory ?? {}),
          site.price,
          site.pricingTier,
          site.technicalInventory?.includedPages ?? 4,
          site.availability,
          Boolean(site.featured),
          site.isActive !== false,
          site.releaseDate,
          now,
          now,
        ]
      );

      for (const inv of site.featureInventory ?? []) {
        const featId = featureIdBySlug.get(inv.featureSlug);
        if (!featId) continue;
        await tx.execute(
          `INSERT INTO website_features (website_id, feature_id, status, override_price)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (website_id, feature_id) DO NOTHING`,
          [site.id, featId, inv.status, inv.overridePrice ?? null]
        );
      }
    }

    // 6. Maintenance plans
    for (const plan of DEFAULT_MAINTENANCE_PLANS) {
      await tx.execute(
        `INSERT INTO maintenance_plans (
          id, slug, name, description, billing_cycle, price,
          included_support_hours, update_frequency, response_time_sla,
          included_services_json, excluded_services_json, additional_service_rate,
          hosting_domain_note, third_party_cost_note, highlighted, is_available,
          sort_order, updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
        ON CONFLICT (slug) DO NOTHING`,
        [
          plan.id,
          plan.slug,
          plan.name,
          plan.description,
          plan.billingCycle,
          plan.price,
          plan.includedSupportHours,
          plan.updateFrequency,
          plan.responseTimeSla,
          JSON.stringify(plan.includedServices),
          JSON.stringify(plan.excludedServices),
          plan.additionalServiceRate,
          plan.hostingDomainNote,
          plan.thirdPartyCostNote,
          Boolean(plan.highlighted),
          plan.isAvailable,
          plan.sortOrder,
          now,
        ]
      );
    }

    // 7. Discounts
    for (const disc of DEFAULT_DISCOUNTS) {
      await tx.execute(
        `INSERT INTO discounts (
          id, code, name, description, discount_type, value,
          min_subtotal, max_discount, applies_to, starts_at, expires_at,
          usage_limit, usage_count, is_active, created_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
        ON CONFLICT (code) DO NOTHING`,
        [
          disc.id,
          disc.code,
          disc.name,
          disc.description,
          disc.discountType,
          disc.value,
          disc.minSubtotal,
          disc.maxDiscount ?? null,
          disc.appliesTo,
          disc.startsAt ?? null,
          disc.expiresAt ?? null,
          disc.usageLimit ?? null,
          disc.usageCount,
          disc.isActive,
          now,
        ]
      );
    }

    // 8. Provision explicit initial admin ONLY if environment variables are set
    const adminEmail = process.env.ADMIN_INITIAL_EMAIL?.trim().toLowerCase();
    const adminPassword = process.env.ADMIN_INITIAL_PASSWORD;
    const adminName = process.env.ADMIN_INITIAL_NAME?.trim() || "Studio Administrator";

    if (adminEmail && adminPassword && adminPassword.length >= 12) {
      const existingAdmin = await tx.queryOne<{ id: string }>(
        "SELECT id FROM users WHERE email = $1",
        [adminEmail]
      );
      if (!existingAdmin) {
        const pwHash = hashPassword(adminPassword);
        await tx.execute(
          `INSERT INTO users (
            id, email, name, password_hash, role, account_type, status,
            email_verified, created_at, updated_at
          ) VALUES ($1,$2,$3,$4,'super_admin','admin','active',$5,$6,$7)
          ON CONFLICT (email) DO NOTHING`,
          [randomUUID(), adminEmail, adminName, pwHash, true, now, now]
        );
      }
    }
  });
}
