import type {
  ConfigurableFeature,
  DiscountRule,
  MaintenancePlanConfig,
  PackageOption,
  PageComplexity,
  PriceBreakdown,
  PriceQuoteRequest,
  PricingRulesConfig,
  QuoteLineItem,
  Website,
} from "@/types/studio";

export type PricingCatalogContext = {
  rules: PricingRulesConfig;
  features: ConfigurableFeature[];
  maintenancePlans: MaintenancePlanConfig[];
  discounts: DiscountRule[];
  websites: Website[];
  categoryPackages: PackageOption[];
};

export class PricingValidationError extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = "PricingValidationError";
    this.code = code;
  }
}

function isDiscountCurrentlyActive(
  discount: DiscountRule,
  now?: Date
): boolean {
  if (!discount.isActive) return false;
  if (
    discount.usageLimit !== null &&
    discount.usageLimit !== undefined &&
    discount.usageCount >= discount.usageLimit
  ) {
    return false;
  }
  if (discount.startsAt || discount.expiresAt) {
    const checkTime = now ?? new Date();
    if (discount.startsAt) {
      const start = new Date(discount.startsAt);
      if (!Number.isNaN(start.getTime()) && checkTime < start) return false;
    }
    if (discount.expiresAt) {
      const end = new Date(discount.expiresAt);
      if (!Number.isNaN(end.getTime()) && checkTime > end) return false;
    }
  }
  return true;
}

export function calculateAuthoritativeQuote(
  request: PriceQuoteRequest,
  ctx: PricingCatalogContext,
  options?: { now?: Date; strict?: boolean }
): PriceBreakdown {
  const strict = options?.strict ?? true;

  const featuresBySlug = new Map<string, ConfigurableFeature>();
  for (const f of ctx.features) {
    featuresBySlug.set(f.slug, f);
  }

  let baseLabel = "Custom Website Development (Base Package)";
  let basePrice = ctx.rules.customBasePrice;
  let includedPages = ctx.rules.customIncludedPages;
  let additionalPageUnitPrice = ctx.rules.additionalPagePrice;
  const includedFeatureSet = new Set<string>();
  const notApplicableFeatureSet = new Set<string>();
  const overridePrices = new Map<string, number>();

  let matchedWebsite: Website | undefined;
  let matchedPackage: PackageOption | undefined;

  if (request.projectMode === "maintenance_only") {
    baseLabel = "Ongoing Maintenance & Support Only";
    basePrice = 0;
    includedPages = 0;
    additionalPageUnitPrice = 0;
  } else if (request.projectMode === "ready_made") {
    if (!request.websiteSlug) {
      throw new PricingValidationError(
        "MISSING_WEBSITE",
        "A ready-made website slug is required for ready-made pricing."
      );
    }
    matchedWebsite = ctx.websites.find(
      (site) => site.slug === request.websiteSlug && site.isActive !== false
    );
    if (!matchedWebsite) {
      throw new PricingValidationError(
        "INVALID_WEBSITE",
        "Selected website does not exist or is unavailable."
      );
    }

    if (request.packageId) {
      matchedPackage = matchedWebsite.packages.find(
        (pkg) => pkg.id === request.packageId || pkg.name === request.packageId
      );
      if (!matchedPackage && strict) {
        throw new PricingValidationError(
          "INVALID_PACKAGE",
          "Selected package is not valid for this website."
        );
      }
    }

    basePrice =
      matchedPackage?.price ??
      matchedWebsite.price ??
      ctx.rules.customBasePrice;
    baseLabel = matchedPackage
      ? `${matchedWebsite.name} (${matchedPackage.name})`
      : `${matchedWebsite.name} (Base Edition)`;

    includedPages =
      matchedPackage?.includedPages ??
      matchedWebsite.technicalInventory?.includedPages ??
      ctx.rules.customIncludedPages;
    additionalPageUnitPrice =
      matchedPackage?.additionalPagePrice ??
      ctx.rules.readyMadeAdditionalPagePrice;

    for (const inv of matchedWebsite.featureInventory ?? []) {
      if (inv.status === "included") {
        includedFeatureSet.add(inv.featureSlug);
      } else if (inv.status === "not_applicable") {
        notApplicableFeatureSet.add(inv.featureSlug);
      } else if (
        inv.status === "optional_upgrade" &&
        inv.overridePrice !== null &&
        inv.overridePrice !== undefined
      ) {
        overridePrices.set(inv.featureSlug, inv.overridePrice);
      }
    }
    for (const slug of matchedPackage?.includedFeatureSlugs ?? []) {
      includedFeatureSet.add(slug);
    }
  } else {
    // Custom website development
    if (request.packageId && request.packageId !== "custom-base") {
      matchedPackage = ctx.categoryPackages.find(
        (pkg) => pkg.id === request.packageId
      );
      if (!matchedPackage && strict) {
        throw new PricingValidationError(
          "INVALID_PACKAGE",
          "Selected custom development package does not exist."
        );
      }
      if (matchedPackage) {
        basePrice = matchedPackage.price ?? ctx.rules.customBasePrice;
        baseLabel = `${matchedPackage.name} Package`;
        includedPages =
          matchedPackage.includedPages ?? ctx.rules.customIncludedPages;
        additionalPageUnitPrice =
          matchedPackage.additionalPagePrice ?? ctx.rules.additionalPagePrice;
        for (const slug of matchedPackage.includedFeatureSlugs ?? []) {
          includedFeatureSet.add(slug);
        }
      }
    }
  }

  const requestedPages =
    request.projectMode === "maintenance_only"
      ? 0
      : Math.min(
          200,
          Math.max(1, Math.round(request.requestedPages ?? includedPages))
        );
  const extraPages = Math.max(0, requestedPages - includedPages);
  const additionalPagesTotal = extraPages * additionalPageUnitPrice;

  const pageComplexity: PageComplexity =
    request.pageComplexity &&
    request.pageComplexity in ctx.rules.complexityMultipliers
      ? request.pageComplexity
      : "standard";
  const complexityMultiplier =
    request.projectMode === "maintenance_only"
      ? 1
      : (ctx.rules.complexityMultipliers[pageComplexity] ?? 1);

  const pageScopeBase = basePrice + additionalPagesTotal;
  const complexityAdjustment =
    request.projectMode === "maintenance_only"
      ? 0
      : Math.max(0, Math.round(pageScopeBase * (complexityMultiplier - 1)));

  const customSectionsCount =
    request.projectMode === "maintenance_only"
      ? 0
      : Math.min(50, Math.max(0, Math.round(request.customSectionsCount ?? 0)));
  const customSectionsTotal =
    customSectionsCount * ctx.rules.customSectionPrice;

  const lineItems: QuoteLineItem[] = [];

  if (request.projectMode !== "maintenance_only") {
    lineItems.push({
      itemType: "base_package",
      referenceId: matchedPackage?.id ?? matchedWebsite?.slug ?? "custom-base",
      label: baseLabel,
      billingCycle: "one_time",
      quantity: 1,
      unitPrice: basePrice,
      totalPrice: basePrice,
      includedInBase: false,
      notes: `Includes up to ${includedPages} ${includedPages === 1 ? "page" : "pages"}`,
    });

    if (extraPages > 0) {
      lineItems.push({
        itemType: "additional_pages",
        referenceId: "extra-pages",
        label: `Additional Pages (${extraPages} beyond ${includedPages} included)`,
        billingCycle: "one_time",
        quantity: extraPages,
        unitPrice: additionalPageUnitPrice,
        totalPrice: additionalPagesTotal,
        includedInBase: false,
      });
    }

    if (complexityAdjustment > 0) {
      lineItems.push({
        itemType: "base_package",
        referenceId: `complexity-${pageComplexity}`,
        label: `Page Complexity Tier (${pageComplexity.replace("_", " ")} × ${complexityMultiplier})`,
        billingCycle: "one_time",
        quantity: 1,
        unitPrice: complexityAdjustment,
        totalPrice: complexityAdjustment,
        includedInBase: false,
      });
    }

    if (customSectionsTotal > 0) {
      lineItems.push({
        itemType: "custom_sections",
        referenceId: "custom-sections",
        label: `Optional Custom Sections (${customSectionsCount})`,
        billingCycle: "one_time",
        quantity: customSectionsCount,
        unitPrice: ctx.rules.customSectionPrice,
        totalPrice: customSectionsTotal,
        includedInBase: false,
      });
    }
  }

  // Deduplicate selected feature slugs & prevent double charging
  const uniqueSelectedSlugs = Array.from(
    new Set(
      (request.selectedFeatureSlugs ?? [])
        .map((s) => s.trim())
        .filter(Boolean)
    )
  );

  let oneTimeFeaturesTotal = 0;
  let integrationsTotal = 0;
  let recurringMonthlyTotal = 0;
  let recurringAnnualTotal = 0;
  let customQuoteRequired = false;
  const customQuoteItems: string[] = [];
  const thirdPartyCostNotes: string[] = [];

  for (const slug of uniqueSelectedSlugs) {
    const feature = featuresBySlug.get(slug);
    if (!feature || !feature.isActive) {
      if (strict) {
        throw new PricingValidationError(
          "INVALID_FEATURE",
          `Feature "${slug}" does not exist or is inactive.`
        );
      }
      continue;
    }

    if (feature.availability === "coming_soon") {
      throw new PricingValidationError(
        "UNAVAILABLE_FEATURE",
        `Feature "${feature.name}" is marked coming soon and cannot be selected yet.`
      );
    }

    if (notApplicableFeatureSet.has(slug)) {
      throw new PricingValidationError(
        "INAPPLICABLE_FEATURE",
        `Feature "${feature.name}" is not applicable to the selected website.`
      );
    }

    const isIncluded = includedFeatureSet.has(slug);
    const itemType =
      feature.category === "integration" ? "integration" : "feature";

    if (isIncluded) {
      // Never charge twice for already-included capabilities
      lineItems.push({
        itemType,
        referenceId: feature.slug,
        label: feature.name,
        billingCycle: feature.pricingModel,
        quantity: 1,
        unitPrice: 0,
        totalPrice: 0,
        includedInBase: true,
        notes: "Included in base website/package — ₹0 additional charge",
      });
      if (feature.thirdPartyRequired && feature.thirdPartyCostNote) {
        thirdPartyCostNotes.push(
          `${feature.name}: ${feature.thirdPartyCostNote}`
        );
      }
      continue;
    }

    const effectivePrice = overridePrices.get(slug) ?? feature.price;

    if (
      feature.pricingModel === "custom_quote" ||
      feature.availability === "custom_only"
    ) {
      customQuoteRequired = true;
      customQuoteItems.push(feature.name);
      lineItems.push({
        itemType,
        referenceId: feature.slug,
        label: feature.name,
        billingCycle: "custom_quote",
        quantity: 1,
        unitPrice: 0,
        totalPrice: 0,
        includedInBase: false,
        notes: "Custom quotation confirmed after scope review",
      });
    } else if (feature.pricingModel === "per_page") {
      const qty = Math.max(1, requestedPages);
      const total = effectivePrice * qty;
      oneTimeFeaturesTotal += total;
      lineItems.push({
        itemType,
        referenceId: feature.slug,
        label: `${feature.name} (${qty} ${qty === 1 ? "page" : "pages"})`,
        billingCycle: "per_page",
        quantity: qty,
        unitPrice: effectivePrice,
        totalPrice: total,
        includedInBase: false,
      });
    } else if (feature.pricingModel === "monthly") {
      recurringMonthlyTotal += effectivePrice;
      lineItems.push({
        itemType,
        referenceId: feature.slug,
        label: `${feature.name} (Monthly)`,
        billingCycle: "monthly",
        quantity: 1,
        unitPrice: effectivePrice,
        totalPrice: effectivePrice,
        includedInBase: false,
      });
    } else if (feature.pricingModel === "annual") {
      recurringAnnualTotal += effectivePrice;
      lineItems.push({
        itemType,
        referenceId: feature.slug,
        label: `${feature.name} (Annual)`,
        billingCycle: "annual",
        quantity: 1,
        unitPrice: effectivePrice,
        totalPrice: effectivePrice,
        includedInBase: false,
      });
    } else {
      if (itemType === "integration") {
        integrationsTotal += effectivePrice;
      } else {
        oneTimeFeaturesTotal += effectivePrice;
      }
      lineItems.push({
        itemType,
        referenceId: feature.slug,
        label: feature.name,
        billingCycle: "one_time",
        quantity: 1,
        unitPrice: effectivePrice,
        totalPrice: effectivePrice,
        includedInBase: false,
      });
    }

    if (feature.thirdPartyRequired && feature.thirdPartyCostNote) {
      thirdPartyCostNotes.push(
        `${feature.name}: ${feature.thirdPartyCostNote}`
      );
    }
  }

  // Maintenance plan (recurring or custom, strictly separate from one-time dev total)
  let selectedMaintenance: PriceBreakdown["maintenancePlan"] = null;
  if (request.maintenancePlanId) {
    const plan = ctx.maintenancePlans.find(
      (p) =>
        (p.id === request.maintenancePlanId ||
          p.slug === request.maintenancePlanId) &&
        p.isAvailable
    );
    if (!plan) {
      throw new PricingValidationError(
        "INVALID_MAINTENANCE_PLAN",
        "Selected maintenance plan is invalid or currently unavailable."
      );
    }

    if (plan.billingCycle === "monthly") {
      recurringMonthlyTotal += plan.price;
    } else if (plan.billingCycle === "annual") {
      recurringAnnualTotal += plan.price;
    } else {
      customQuoteRequired = true;
      customQuoteItems.push(`${plan.name} Maintenance`);
    }

    selectedMaintenance = {
      id: plan.id,
      name: plan.name,
      billingCycle: plan.billingCycle,
      price: plan.price,
      hostingDomainNote: plan.hostingDomainNote,
      thirdPartyCostNote: plan.thirdPartyCostNote,
    };

    lineItems.push({
      itemType: "maintenance",
      referenceId: plan.id,
      label: `Maintenance: ${plan.name} (${plan.billingCycle})`,
      billingCycle:
        plan.billingCycle === "custom" ? "custom_quote" : plan.billingCycle,
      quantity: 1,
      unitPrice: plan.price,
      totalPrice: plan.price,
      includedInBase: false,
      notes: `${plan.includedSupportHours} hrs support · ${plan.responseTimeSla}`,
    });

    if (plan.hostingDomainNote) {
      thirdPartyCostNotes.push(`Hosting & Domain: ${plan.hostingDomainNote}`);
    }
    if (plan.thirdPartyCostNote) {
      thirdPartyCostNotes.push(`Third-Party Services: ${plan.thirdPartyCostNote}`);
    }
  }

  const oneTimeSubtotal =
    basePrice +
    additionalPagesTotal +
    complexityAdjustment +
    customSectionsTotal +
    oneTimeFeaturesTotal +
    integrationsTotal;

  // Discount validation & application (one-time subtotal only)
  let oneTimeDiscount = 0;
  let appliedDiscountCode: string | null = null;
  let appliedDiscountLabel: string | null = null;

  const candidateCode = request.discountCode?.trim().toUpperCase();
  if (candidateCode) {
    const discount = ctx.discounts.find(
      (d) => d.code.toUpperCase() === candidateCode
    );
    if (!discount || !isDiscountCurrentlyActive(discount, options?.now)) {
      if (strict) {
        throw new PricingValidationError(
          "INVALID_DISCOUNT",
          `Discount code "${candidateCode}" is invalid, inactive, or expired.`
        );
      }
    } else {
      const modeMatches =
        discount.appliesTo === "all" ||
        (discount.appliesTo === "custom" && request.projectMode === "custom") ||
        (discount.appliesTo === "ready_made" &&
          request.projectMode === "ready_made") ||
        (discount.appliesTo === "maintenance" &&
          request.projectMode === "maintenance_only");

      if (!modeMatches) {
        if (strict) {
          throw new PricingValidationError(
            "DISCOUNT_NOT_APPLICABLE",
            `Discount code "${candidateCode}" does not apply to this project type.`
          );
        }
      } else if (oneTimeSubtotal < discount.minSubtotal) {
        if (strict) {
          throw new PricingValidationError(
            "DISCOUNT_MIN_SUBTOTAL",
            `Discount code "${candidateCode}" requires a minimum one-time subtotal of ₹${discount.minSubtotal.toLocaleString("en-IN")}.`
          );
        }
      } else {
        const rawDiscount =
          discount.discountType === "percentage"
            ? Math.round((oneTimeSubtotal * discount.value) / 100)
            : discount.value;
        const capped =
          discount.maxDiscount !== null && discount.maxDiscount !== undefined
            ? Math.min(rawDiscount, discount.maxDiscount)
            : rawDiscount;
        oneTimeDiscount = Math.min(oneTimeSubtotal, Math.max(0, capped));
        appliedDiscountCode = discount.code;
        appliedDiscountLabel = discount.name;

        lineItems.push({
          itemType: "discount",
          referenceId: discount.id,
          label: `Discount: ${discount.name} (${discount.code})`,
          billingCycle: "discount",
          quantity: 1,
          unitPrice: -oneTimeDiscount,
          totalPrice: -oneTimeDiscount,
          includedInBase: false,
        });
      }
    }
  }

  const oneTimeTotal = Math.max(0, oneTimeSubtotal - oneTimeDiscount);

  return {
    currency: "INR",
    projectMode: request.projectMode,
    baseLabel,
    basePrice,
    includedPages,
    requestedPages,
    extraPages,
    additionalPageUnitPrice,
    additionalPagesTotal,
    pageComplexity,
    complexityMultiplier,
    complexityAdjustment,
    customSectionsCount,
    customSectionsTotal,
    includedFeatureSlugs: Array.from(includedFeatureSet),
    lineItems,
    oneTimeFeaturesTotal,
    integrationsTotal,
    oneTimeSubtotal,
    oneTimeDiscount,
    appliedDiscountCode,
    appliedDiscountLabel,
    oneTimeTotal,
    recurringMonthlyTotal,
    recurringAnnualTotal,
    maintenancePlan: selectedMaintenance,
    customQuoteRequired,
    customQuoteItems,
    thirdPartyCostNotes: Array.from(new Set(thirdPartyCostNotes)),
  };
}
