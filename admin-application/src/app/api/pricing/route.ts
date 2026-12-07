import { connection, NextResponse } from "next/server";
import {
  sanitizePlainText,
  sanitizeSlug,
  type DiscountRule,
  type FeatureAvailability,
  type FeatureCategory,
  type MaintenanceBillingCycle,
  type PricingModel,
  type PricingRulesConfig,
} from "@wds/shared";
import {
  ensureDatabaseReady,
  getPricingRules,
  listCategoriesWithLivePricing,
  listDiscounts,
  listFeatures,
  listMaintenancePlans,
  listPricingPackages,
  recordAuditLog,
  updatePackagePricing,
  updatePricingRules,
  upsertDiscount,
  upsertFeature,
  upsertMaintenancePlan,
} from "@wds/shared/server";
import { requireAdminApi } from "@/lib/admin-auth";

export async function GET() {
  await connection();
  const auth = await requireAdminApi("catalog:read");
  if (!auth.ok) return auth.response;

  const db = await ensureDatabaseReady();
  const [rules, categories, packages, features, maintenancePlans, discounts] =
    await Promise.all([
      getPricingRules(db),
      listCategoriesWithLivePricing(db),
      listPricingPackages(db),
      listFeatures(db, { includeInactive: true }),
      listMaintenancePlans(db, { includeUnavailable: true }),
      listDiscounts(db, { includeInactive: true }),
    ]);

  return NextResponse.json({
    rules,
    categories,
    packages,
    features,
    maintenancePlans,
    discounts,
  });
}

export async function PUT(request: Request) {
  const auth = await requireAdminApi("pricing:write");
  if (!auth.ok) return auth.response;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const action = String(body.action || "");
  const db = await ensureDatabaseReady();

  if (action === "update_rules") {
    const raw = (body.rules ?? {}) as Record<string, unknown>;
    const current = await getPricingRules(db);
    const mult = (raw.complexityMultipliers ?? {}) as Record<string, unknown>;
    const updated: PricingRulesConfig = {
      currency: "INR",
      customBasePrice: Math.max(
        0,
        Math.round(Number(raw.customBasePrice ?? current.customBasePrice))
      ),
      customIncludedPages: Math.max(
        1,
        Math.round(
          Number(raw.customIncludedPages ?? current.customIncludedPages)
        )
      ),
      additionalPagePrice: Math.max(
        0,
        Math.round(
          Number(raw.additionalPagePrice ?? current.additionalPagePrice)
        )
      ),
      customSectionPrice: Math.max(
        0,
        Math.round(Number(raw.customSectionPrice ?? current.customSectionPrice))
      ),
      readyMadeAdditionalPagePrice: Math.max(
        0,
        Math.round(
          Number(
            raw.readyMadeAdditionalPagePrice ??
              current.readyMadeAdditionalPagePrice
          )
        )
      ),
      quoteValidityDays: Math.max(
        1,
        Math.min(
          90,
          Math.round(Number(raw.quoteValidityDays ?? current.quoteValidityDays))
        )
      ),
      complexityMultipliers: {
        standard: Math.max(
          1,
          Number(mult.standard ?? current.complexityMultipliers.standard)
        ),
        interactive: Math.max(
          1,
          Number(mult.interactive ?? current.complexityMultipliers.interactive)
        ),
        complex_webapp: Math.max(
          1,
          Number(
            mult.complex_webapp ?? current.complexityMultipliers.complex_webapp
          )
        ),
      },
    };
    await updatePricingRules(db, updated, auth.user.id);
    await recordAuditLog(db, {
      actorUserId: auth.user.id,
      actorEmail: auth.user.email,
      action: "pricing.update_rules",
      resourceType: "pricing_rules",
      resourceId: "default",
      metadata: updated,
      ip: auth.ip,
    });
    return NextResponse.json({ rules: updated });
  }

  if (action === "update_package") {
    const packageId = sanitizeSlug(body.packageId, 80);
    if (!packageId) {
      return NextResponse.json({ error: "packageId required." }, { status: 400 });
    }
    await updatePackagePricing(db, packageId, {
      basePrice: Number(body.basePrice ?? 0),
      includedPages: Number(body.includedPages ?? 4),
      additionalPagePrice: Number(body.additionalPagePrice ?? 500),
      deliveryEstimate:
        typeof body.deliveryEstimate === "string"
          ? sanitizePlainText(body.deliveryEstimate, 80)
          : undefined,
      description:
        typeof body.description === "string"
          ? sanitizePlainText(body.description, 400)
          : undefined,
    });
    await recordAuditLog(db, {
      actorUserId: auth.user.id,
      actorEmail: auth.user.email,
      action: "pricing.update_package",
      resourceType: "pricing_package",
      resourceId: packageId,
      metadata: { basePrice: body.basePrice, includedPages: body.includedPages },
      ip: auth.ip,
    });
    return NextResponse.json({ ok: true });
  }

  if (action === "upsert_feature") {
    const slug = sanitizeSlug(body.slug, 80);
    const name = sanitizePlainText(body.name, 120);
    if (!slug || !name) {
      return NextResponse.json(
        { error: "Feature slug and name are required." },
        { status: 400 }
      );
    }
    const saved = await upsertFeature(db, {
      id: typeof body.id === "string" ? body.id : undefined,
      slug,
      name,
      description: sanitizePlainText(body.description, 400),
      category: (body.category as FeatureCategory) || "business",
      pricingModel: (body.pricingModel as PricingModel) || "one_time",
      price: Number(body.price ?? 0),
      availability: (body.availability as FeatureAvailability) || "available",
      estimatedEffort:
        sanitizePlainText(body.estimatedEffort, 60) || "1–2 days",
      dependencies: Array.isArray(body.dependencies)
        ? body.dependencies.map((d) => sanitizeSlug(d, 60)).filter(Boolean)
        : [],
      thirdPartyRequired: Boolean(body.thirdPartyRequired),
      thirdPartyCostNote:
        typeof body.thirdPartyCostNote === "string"
          ? sanitizePlainText(body.thirdPartyCostNote, 400) || null
          : null,
      isActive: body.isActive !== false,
      sortOrder: Math.round(Number(body.sortOrder ?? 100)),
    });
    await recordAuditLog(db, {
      actorUserId: auth.user.id,
      actorEmail: auth.user.email,
      action: "pricing.upsert_feature",
      resourceType: "feature",
      resourceId: saved.slug,
      metadata: { price: saved.price, pricingModel: saved.pricingModel },
      ip: auth.ip,
    });
    return NextResponse.json({ feature: saved });
  }

  if (action === "upsert_maintenance") {
    const slug = sanitizeSlug(body.slug, 80);
    const name = sanitizePlainText(body.name, 120);
    if (!slug || !name) {
      return NextResponse.json(
        { error: "Maintenance slug and name are required." },
        { status: 400 }
      );
    }
    const saved = await upsertMaintenancePlan(db, {
      id: typeof body.id === "string" ? body.id : undefined,
      slug,
      name,
      description: sanitizePlainText(body.description, 500),
      billingCycle: (body.billingCycle as MaintenanceBillingCycle) || "monthly",
      price: Number(body.price ?? 0),
      includedSupportHours: Number(body.includedSupportHours ?? 0),
      updateFrequency:
        sanitizePlainText(body.updateFrequency, 120) || "Monthly",
      responseTimeSla:
        sanitizePlainText(body.responseTimeSla, 120) || "Within 24 business hours",
      includedServices: Array.isArray(body.includedServices)
        ? body.includedServices.map((s) => sanitizePlainText(s, 180)).filter(Boolean)
        : [],
      excludedServices: Array.isArray(body.excludedServices)
        ? body.excludedServices.map((s) => sanitizePlainText(s, 180)).filter(Boolean)
        : [],
      additionalServiceRate:
        sanitizePlainText(body.additionalServiceRate, 120) || "₹600 / hour",
      hostingDomainNote:
        sanitizePlainText(body.hostingDomainNote, 300) ||
        "Hosting & domain renewals billed directly by provider.",
      thirdPartyCostNote:
        sanitizePlainText(body.thirdPartyCostNote, 300) ||
        "Third-party paid APIs remain separate.",
      highlighted: Boolean(body.highlighted),
      isAvailable: body.isAvailable !== false,
      sortOrder: Math.round(Number(body.sortOrder ?? 50)),
    });
    await recordAuditLog(db, {
      actorUserId: auth.user.id,
      actorEmail: auth.user.email,
      action: "pricing.upsert_maintenance",
      resourceType: "maintenance_plan",
      resourceId: saved.slug,
      metadata: { price: saved.price, billingCycle: saved.billingCycle },
      ip: auth.ip,
    });
    return NextResponse.json({ maintenancePlan: saved });
  }

  if (action === "upsert_discount") {
    const code = sanitizePlainText(body.code, 40).toUpperCase();
    const name = sanitizePlainText(body.name, 120);
    if (!code || !name) {
      return NextResponse.json(
        { error: "Discount code and name are required." },
        { status: 400 }
      );
    }
    const saved = await upsertDiscount(db, {
      id: typeof body.id === "string" ? body.id : undefined,
      code,
      name,
      description: sanitizePlainText(body.description, 300),
      discountType:
        body.discountType === "fixed" ? "fixed" : ("percentage" as const),
      value: Number(body.value ?? 0),
      minSubtotal: Number(body.minSubtotal ?? 0),
      maxDiscount:
        body.maxDiscount !== undefined && body.maxDiscount !== null && body.maxDiscount !== ""
          ? Number(body.maxDiscount)
          : null,
      appliesTo:
        (body.appliesTo as DiscountRule["appliesTo"]) || "all",
      startsAt: typeof body.startsAt === "string" && body.startsAt ? body.startsAt : null,
      expiresAt: typeof body.expiresAt === "string" && body.expiresAt ? body.expiresAt : null,
      usageLimit:
        body.usageLimit !== undefined && body.usageLimit !== null && body.usageLimit !== ""
          ? Number(body.usageLimit)
          : null,
      isActive: body.isActive !== false,
    });
    await recordAuditLog(db, {
      actorUserId: auth.user.id,
      actorEmail: auth.user.email,
      action: "pricing.upsert_discount",
      resourceType: "discount",
      resourceId: saved.code,
      metadata: { value: saved.value, discountType: saved.discountType },
      ip: auth.ip,
    });
    return NextResponse.json({ discount: saved });
  }

  return NextResponse.json({ error: "Unsupported pricing action." }, { status: 400 });
}
