import { randomUUID } from "node:crypto";
import {
  DEFAULT_PRICING_RULES,
  formatINR,
  getPricingTierForPrice,
  WEBSITE_CATEGORIES,
} from "../../index.ts";
import type {
  CategorySlug,
  ConfigurableFeature,
  DiscountRule,
  MaintenancePlanConfig,
  PackageOption,
  PackageTier,
  PricingRulesConfig,
  Website,
  WebsiteCategory,
  WebsiteFeatureInventoryItem,
  WebsiteTechnicalInventory,
} from "../../types.ts";
import type { PricingCatalogContext } from "../../pricing-engine.ts";
import { toBool, type DatabaseClient } from "../db/client.ts";

function safeParseJson<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== "string") return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function getPricingRules(db: DatabaseClient): Promise<PricingRulesConfig> {
  const row = await db.queryOne<{ rules_json: string }>(
    "SELECT rules_json FROM pricing_rules WHERE id = $1",
    ["default"]
  );
  if (!row) return DEFAULT_PRICING_RULES;
  return {
    ...DEFAULT_PRICING_RULES,
    ...safeParseJson<Partial<PricingRulesConfig>>(row.rules_json, {}),
  };
}

export async function updatePricingRules(
  db: DatabaseClient,
  rules: PricingRulesConfig,
  actorUserId: string
): Promise<PricingRulesConfig> {
  const now = new Date().toISOString();
  await db.execute(
    `INSERT INTO pricing_rules (id, rules_json, updated_by, updated_at)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (id) DO UPDATE SET rules_json = $2, updated_by = $3, updated_at = $4`,
    ["default", JSON.stringify(rules), actorUserId, now]
  );
  return rules;
}

export async function listFeatures(
  db: DatabaseClient,
  options?: { includeInactive?: boolean }
): Promise<ConfigurableFeature[]> {
  const where = options?.includeInactive ? "" : "WHERE is_active = $1";
  const params = options?.includeInactive ? [] : [true];
  const rows = await db.query<Record<string, unknown>>(
    `SELECT * FROM features ${where} ORDER BY sort_order ASC, name ASC`,
    params
  );

  return rows.map((row) => ({
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    description: String(row.description),
    category: row.category as ConfigurableFeature["category"],
    pricingModel: row.pricing_model as ConfigurableFeature["pricingModel"],
    price: Number(row.price),
    availability: row.availability as ConfigurableFeature["availability"],
    estimatedEffort: String(row.estimated_effort),
    dependencies: safeParseJson<string[]>(row.dependencies_json, []),
    thirdPartyRequired: toBool(row.third_party_required),
    thirdPartyCostNote: row.third_party_cost_note
      ? String(row.third_party_cost_note)
      : null,
    isActive: toBool(row.is_active),
    sortOrder: Number(row.sort_order),
  }));
}

export async function upsertFeature(
  db: DatabaseClient,
  input: Omit<ConfigurableFeature, "id"> & { id?: string }
): Promise<ConfigurableFeature> {
  const now = new Date().toISOString();
  const existing = await db.queryOne<{ id: string }>(
    "SELECT id FROM features WHERE slug = $1",
    [input.slug]
  );
  const id = input.id ?? existing?.id ?? `feat-${randomUUID().slice(0, 8)}`;

  await db.execute(
    `INSERT INTO features (
      id, slug, name, description, category, pricing_model, price,
      availability, estimated_effort, dependencies_json,
      third_party_required, third_party_cost_note, is_active, sort_order,
      created_at, updated_at
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
    ON CONFLICT (slug) DO UPDATE SET
      name = $3,
      description = $4,
      category = $5,
      pricing_model = $6,
      price = $7,
      availability = $8,
      estimated_effort = $9,
      dependencies_json = $10,
      third_party_required = $11,
      third_party_cost_note = $12,
      is_active = $13,
      sort_order = $14,
      updated_at = $16`,
    [
      id,
      input.slug,
      input.name,
      input.description,
      input.category,
      input.pricingModel,
      Math.max(0, Math.round(input.price)),
      input.availability,
      input.estimatedEffort,
      JSON.stringify(input.dependencies),
      input.thirdPartyRequired,
      input.thirdPartyCostNote ?? null,
      input.isActive,
      input.sortOrder,
      now,
      now,
    ]
  );

  const features = await listFeatures(db, { includeInactive: true });
  return features.find((f) => f.slug === input.slug)!;
}

export async function listMaintenancePlans(
  db: DatabaseClient,
  options?: { includeUnavailable?: boolean }
): Promise<MaintenancePlanConfig[]> {
  const where = options?.includeUnavailable ? "" : "WHERE is_available = $1";
  const params = options?.includeUnavailable ? [] : [true];
  const rows = await db.query<Record<string, unknown>>(
    `SELECT * FROM maintenance_plans ${where} ORDER BY sort_order ASC, price ASC`,
    params
  );

  return rows.map((row) => {
    const price = Number(row.price);
    const billingCycle = row.billing_cycle as MaintenancePlanConfig["billingCycle"];
    return {
      id: String(row.id),
      slug: String(row.slug),
      name: String(row.name),
      description: String(row.description),
      billingCycle,
      price,
      priceLabel: billingCycle === "custom" ? "Custom Quote" : formatINR(price),
      includedSupportHours: Number(row.included_support_hours),
      updateFrequency: String(row.update_frequency),
      responseTimeSla: String(row.response_time_sla),
      includedServices: safeParseJson<string[]>(row.included_services_json, []),
      excludedServices: safeParseJson<string[]>(row.excluded_services_json, []),
      additionalServiceRate: String(row.additional_service_rate),
      hostingDomainNote: String(row.hosting_domain_note),
      thirdPartyCostNote: String(row.third_party_cost_note),
      highlighted: toBool(row.highlighted),
      isAvailable: toBool(row.is_available),
      sortOrder: Number(row.sort_order),
    };
  });
}

export async function upsertMaintenancePlan(
  db: DatabaseClient,
  input: Omit<MaintenancePlanConfig, "id" | "priceLabel"> & { id?: string }
): Promise<MaintenancePlanConfig> {
  const now = new Date().toISOString();
  const existing = await db.queryOne<{ id: string }>(
    "SELECT id FROM maintenance_plans WHERE slug = $1",
    [input.slug]
  );
  const id = input.id ?? existing?.id ?? `maint-${randomUUID().slice(0, 8)}`;

  await db.execute(
    `INSERT INTO maintenance_plans (
      id, slug, name, description, billing_cycle, price,
      included_support_hours, update_frequency, response_time_sla,
      included_services_json, excluded_services_json, additional_service_rate,
      hosting_domain_note, third_party_cost_note, highlighted, is_available,
      sort_order, updated_at
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
    ON CONFLICT (slug) DO UPDATE SET
      name = $3,
      description = $4,
      billing_cycle = $5,
      price = $6,
      included_support_hours = $7,
      update_frequency = $8,
      response_time_sla = $9,
      included_services_json = $10,
      excluded_services_json = $11,
      additional_service_rate = $12,
      hosting_domain_note = $13,
      third_party_cost_note = $14,
      highlighted = $15,
      is_available = $16,
      sort_order = $17,
      updated_at = $18`,
    [
      id,
      input.slug,
      input.name,
      input.description,
      input.billingCycle,
      Math.max(0, Math.round(input.price)),
      Math.max(0, Math.round(input.includedSupportHours)),
      input.updateFrequency,
      input.responseTimeSla,
      JSON.stringify(input.includedServices),
      JSON.stringify(input.excludedServices),
      input.additionalServiceRate,
      input.hostingDomainNote,
      input.thirdPartyCostNote,
      Boolean(input.highlighted),
      input.isAvailable,
      input.sortOrder,
      now,
    ]
  );

  const all = await listMaintenancePlans(db, { includeUnavailable: true });
  return all.find((p) => p.slug === input.slug)!;
}

export async function listDiscounts(
  db: DatabaseClient,
  options?: { includeInactive?: boolean }
): Promise<DiscountRule[]> {
  const where = options?.includeInactive ? "" : "WHERE is_active = $1";
  const params = options?.includeInactive ? [] : [true];
  const rows = await db.query<Record<string, unknown>>(
    `SELECT * FROM discounts ${where} ORDER BY created_at DESC`,
    params
  );

  return rows.map((row) => ({
    id: String(row.id),
    code: String(row.code),
    name: String(row.name),
    description: String(row.description),
    discountType: row.discount_type as DiscountRule["discountType"],
    value: Number(row.value),
    minSubtotal: Number(row.min_subtotal),
    maxDiscount:
      row.max_discount !== null && row.max_discount !== undefined
        ? Number(row.max_discount)
        : null,
    appliesTo: row.applies_to as DiscountRule["appliesTo"],
    startsAt: row.starts_at ? String(row.starts_at) : null,
    expiresAt: row.expires_at ? String(row.expires_at) : null,
    usageLimit:
      row.usage_limit !== null && row.usage_limit !== undefined
        ? Number(row.usage_limit)
        : null,
    usageCount: Number(row.usage_count),
    isActive: toBool(row.is_active),
  }));
}

export async function upsertDiscount(
  db: DatabaseClient,
  input: Omit<DiscountRule, "id" | "usageCount"> & { id?: string }
): Promise<DiscountRule> {
  const now = new Date().toISOString();
  const code = input.code.trim().toUpperCase();
  const existing = await db.queryOne<{ id: string }>(
    "SELECT id FROM discounts WHERE code = $1",
    [code]
  );
  const id = input.id ?? existing?.id ?? `disc-${randomUUID().slice(0, 8)}`;

  await db.execute(
    `INSERT INTO discounts (
      id, code, name, description, discount_type, value,
      min_subtotal, max_discount, applies_to, starts_at, expires_at,
      usage_limit, usage_count, is_active, created_at
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,0,$13,$14)
    ON CONFLICT (code) DO UPDATE SET
      name = $3,
      description = $4,
      discount_type = $5,
      value = $6,
      min_subtotal = $7,
      max_discount = $8,
      applies_to = $9,
      starts_at = $10,
      expires_at = $11,
      usage_limit = $12,
      is_active = $13`,
    [
      id,
      code,
      input.name,
      input.description,
      input.discountType,
      Math.max(0, Math.round(input.value)),
      Math.max(0, Math.round(input.minSubtotal)),
      input.maxDiscount ?? null,
      input.appliesTo,
      input.startsAt ?? null,
      input.expiresAt ?? null,
      input.usageLimit ?? null,
      input.isActive,
      now,
    ]
  );

  const list = await listDiscounts(db, { includeInactive: true });
  return list.find((d) => d.code === code)!;
}

export async function listPricingPackages(
  db: DatabaseClient
): Promise<Array<PackageOption & { categorySlug: string; scope: "custom" | "category" }>> {
  const rows = await db.query<Record<string, unknown>>(
    "SELECT * FROM pricing_packages WHERE is_active = $1 ORDER BY sort_order ASC",
    [true]
  );
  return rows.map((row) => ({
    id: String(row.id),
    name: String(row.name),
    tier: row.tier as PackageTier | "custom_base",
    badge: row.badge ? String(row.badge) : undefined,
    price: Number(row.base_price),
    priceLabel: formatINR(Number(row.base_price)),
    includedPages: Number(row.included_pages),
    additionalPagePrice: Number(row.additional_page_price),
    deliveryEstimate: String(row.delivery_estimate),
    description: String(row.description),
    includes: safeParseJson<string[]>(row.included_features_text_json, []),
    includedFeatureSlugs: safeParseJson<string[]>(
      row.included_feature_slugs_json,
      []
    ),
    highlighted: toBool(row.highlighted),
    categorySlug: String(row.category_slug),
    scope: row.scope as "custom" | "category",
  }));
}

export async function updatePackagePricing(
  db: DatabaseClient,
  packageId: string,
  updates: {
    basePrice: number;
    includedPages: number;
    additionalPagePrice: number;
    deliveryEstimate?: string;
    description?: string;
  }
): Promise<void> {
  const now = new Date().toISOString();
  await db.execute(
    `UPDATE pricing_packages
     SET base_price = $1,
         included_pages = $2,
         additional_page_price = $3,
         delivery_estimate = COALESCE($4, delivery_estimate),
         description = COALESCE($5, description),
         updated_at = $6
     WHERE id = $7`,
    [
      Math.max(0, Math.round(updates.basePrice)),
      Math.max(1, Math.round(updates.includedPages)),
      Math.max(0, Math.round(updates.additionalPagePrice)),
      updates.deliveryEstimate ?? null,
      updates.description ?? null,
      now,
      packageId,
    ]
  );
}

export async function listWebsites(
  db: DatabaseClient,
  options?: { includeInactive?: boolean }
): Promise<Website[]> {
  const where = options?.includeInactive ? "" : "WHERE is_active = $1";
  const params = options?.includeInactive ? [] : [true];
  const rows = await db.query<Record<string, unknown>>(
    `SELECT * FROM websites ${where} ORDER BY featured DESC, release_date DESC`,
    params
  );

  const wfRows = await db.query<{
    website_id: string;
    feature_slug: string;
    status: WebsiteFeatureInventoryItem["status"];
    override_price: number | null;
  }>(
    `SELECT wf.website_id, f.slug AS feature_slug, wf.status, wf.override_price
     FROM website_features wf
     JOIN features f ON f.id = wf.feature_id`
  );

  const invByWebsite = new Map<string, WebsiteFeatureInventoryItem[]>();
  for (const wf of wfRows) {
    const arr = invByWebsite.get(wf.website_id) ?? [];
    arr.push({
      featureSlug: wf.feature_slug,
      status: wf.status,
      overridePrice: wf.override_price,
    });
    invByWebsite.set(wf.website_id, arr);
  }

  const packages = await listPricingPackages(db);
  const packagesByCategory = new Map<string, PackageOption[]>();
  for (const pkg of packages) {
    if (pkg.scope !== "category") continue;
    const list = packagesByCategory.get(pkg.categorySlug) ?? [];
    list.push(pkg);
    packagesByCategory.set(pkg.categorySlug, list);
  }

  return rows.map((row) => {
    const id = String(row.id);
    const category = String(row.category) as CategorySlug;
    const basePrice =
      row.base_price !== null && row.base_price !== undefined
        ? Number(row.base_price)
        : null;
    const catPackages = packagesByCategory.get(category) ?? [];

    return {
      id,
      slug: String(row.slug),
      name: String(row.name),
      tagline: String(row.tagline),
      category,
      categoryLabel: String(row.category_label),
      shortDescription: String(row.short_description),
      description: String(row.description),
      purpose: String(row.purpose),
      targetAudience: String(row.target_audience),
      designConcept: String(row.design_concept),
      mainFunctionality: String(row.main_functionality),
      image: String(row.image),
      gallery: safeParseJson(row.gallery_json, []),
      demoUrl: row.demo_url ? String(row.demo_url) : undefined,
      technologies: safeParseJson(row.technologies_json, []),
      features: safeParseJson(row.features_json, []),
      packages: catPackages.map((p) => ({
        ...p,
        id: `${id}-${p.id}`,
      })),
      price: basePrice,
      pricingTier: getPricingTierForPrice(basePrice),
      availability: row.availability as Website["availability"],
      featured: toBool(row.featured),
      isActive: toBool(row.is_active),
      releaseDate: String(row.release_date),
      highlights: safeParseJson(row.highlights_json, {
        architecture: "",
        responsiveness: "",
        deliveryFormat: "",
      }),
      technicalInventory: safeParseJson<WebsiteTechnicalInventory>(
        row.technical_inventory_json,
        {
          includedPages: Number(row.included_pages) || 4,
          frontendStack: [],
          backendStack: [],
          database: "Optional",
          authentication: false,
          adminFunctionality: false,
          paymentIntegration: false,
          whatsappIntegration: true,
          apiIntegrations: [],
          deploymentRequirements: "Vercel or Node.js",
          includedServices: [],
          optionalUpgrades: [],
        }
      ),
      featureInventory: invByWebsite.get(id) ?? [],
    };
  });
}

export async function getWebsiteBySlugFromDb(
  db: DatabaseClient,
  slug: string,
  options?: { includeInactive?: boolean }
): Promise<Website | null> {
  const all = await listWebsites(db, options);
  return all.find((site) => site.slug === slug) ?? null;
}

export async function listCategoriesWithLivePricing(
  db: DatabaseClient
): Promise<WebsiteCategory[]> {
  const packages = await listPricingPackages(db);
  const byCategory = new Map<string, PackageOption[]>();
  for (const pkg of packages) {
    if (pkg.scope !== "category") continue;
    const arr = byCategory.get(pkg.categorySlug) ?? [];
    arr.push(pkg);
    byCategory.set(pkg.categorySlug, arr);
  }

  return WEBSITE_CATEGORIES.map((cat) => {
    const livePkgs = byCategory.get(cat.slug);
    if (!livePkgs || livePkgs.length === 0) return cat;
    const basic =
      livePkgs.find((p) => p.tier === "basic")?.price ?? cat.pricing.basic;
    const professional =
      livePkgs.find((p) => p.tier === "professional")?.price ??
      cat.pricing.professional;
    const premium =
      livePkgs.find((p) => p.tier === "premium")?.price ?? cat.pricing.premium;
    return {
      ...cat,
      pricing: { basic, professional, premium },
      packages: livePkgs,
    };
  });
}

export type UpsertWebsiteInput = {
  id?: string;
  slug: string;
  name: string;
  tagline: string;
  category: CategorySlug;
  categoryLabel: string;
  shortDescription: string;
  description: string;
  purpose: string;
  targetAudience: string;
  designConcept: string;
  mainFunctionality: string;
  image: string;
  gallery?: Website["gallery"];
  demoUrl?: string | null;
  technologies: string[];
  features: string[];
  highlights: Website["highlights"];
  technicalInventory: WebsiteTechnicalInventory;
  basePrice: number | null;
  availability: Website["availability"];
  featured: boolean;
  isActive: boolean;
  releaseDate: string;
  featureInventory: WebsiteFeatureInventoryItem[];
};

export async function upsertWebsite(
  db: DatabaseClient,
  input: UpsertWebsiteInput
): Promise<Website> {
  const now = new Date().toISOString();
  const existing = await db.queryOne<{ id: string }>(
    "SELECT id FROM websites WHERE slug = $1",
    [input.slug]
  );
  const id = input.id ?? existing?.id ?? input.slug;
  const pricingTier = getPricingTierForPrice(input.basePrice);
  const gallery =
    input.gallery && input.gallery.length > 0
      ? input.gallery
      : [
          {
            id: `${input.slug}-desktop`,
            label: "Desktop View",
            viewport: "desktop" as const,
            src: input.image,
            alt: `${input.name} desktop preview`,
            caption: `${input.name} responsive desktop showcase.`,
          },
        ];

  await db.transaction(async (tx) => {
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
      ON CONFLICT (id) DO UPDATE SET
        slug = $2,
        name = $3,
        tagline = $4,
        category = $5,
        category_label = $6,
        short_description = $7,
        description = $8,
        purpose = $9,
        target_audience = $10,
        design_concept = $11,
        main_functionality = $12,
        image = $13,
        gallery_json = $14,
        demo_url = $15,
        technologies_json = $16,
        features_json = $17,
        highlights_json = $18,
        technical_inventory_json = $19,
        base_price = $20,
        pricing_tier = $21,
        included_pages = $22,
        availability = $23,
        featured = $24,
        is_active = $25,
        release_date = $26,
        updated_at = $28`,
      [
        id,
        input.slug,
        input.name,
        input.tagline,
        input.category,
        input.categoryLabel,
        input.shortDescription,
        input.description,
        input.purpose,
        input.targetAudience,
        input.designConcept,
        input.mainFunctionality,
        input.image,
        JSON.stringify(gallery),
        input.demoUrl ?? null,
        JSON.stringify(input.technologies),
        JSON.stringify(input.features),
        JSON.stringify(input.highlights),
        JSON.stringify(input.technicalInventory),
        input.basePrice,
        pricingTier,
        Math.max(1, input.technicalInventory.includedPages),
        input.availability,
        input.featured,
        input.isActive,
        input.releaseDate,
        now,
        now,
      ]
    );

    await tx.execute("DELETE FROM website_features WHERE website_id = $1", [id]);
    const featureRows = await tx.query<{ id: string; slug: string }>(
      "SELECT id, slug FROM features"
    );
    const featureBySlug = new Map(featureRows.map((r) => [r.slug, r.id]));
    for (const inv of input.featureInventory) {
      const featureId = featureBySlug.get(inv.featureSlug);
      if (!featureId) continue;
      await tx.execute(
        `INSERT INTO website_features (website_id, feature_id, status, override_price)
         VALUES ($1, $2, $3, $4)`,
        [id, featureId, inv.status, inv.overridePrice ?? null]
      );
    }
  });

  const saved = await getWebsiteBySlugFromDb(db, input.slug, {
    includeInactive: true,
  });
  return saved!;
}

export async function deleteWebsite(db: DatabaseClient, id: string): Promise<boolean> {
  const res = await db.execute("DELETE FROM websites WHERE id = $1", [id]);
  return res.rowCount > 0;
}

export async function getPricingCatalogContext(
  db: DatabaseClient
): Promise<PricingCatalogContext> {
  const [rules, features, maintenancePlans, discounts, websites, allPackages] =
    await Promise.all([
      getPricingRules(db),
      listFeatures(db, { includeInactive: true }),
      listMaintenancePlans(db, { includeUnavailable: false }),
      listDiscounts(db, { includeInactive: false }),
      listWebsites(db, { includeInactive: false }),
      listPricingPackages(db),
    ]);

  return {
    rules,
    features,
    maintenancePlans,
    discounts,
    websites,
    categoryPackages: allPackages,
  };
}
