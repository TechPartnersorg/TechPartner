import {
  DEFAULT_CONFIGURABLE_FEATURES,
  DEFAULT_DISCOUNTS,
  DEFAULT_MAINTENANCE_PLANS,
  DEFAULT_PRICING_RULES,
} from "@/data/catalog";
import { WEBSITE_CATEGORIES } from "@/data/categories";
import { WEBSITES } from "@/data/websites";
import { getFeaturedWebsites } from "@/lib/catalog";
import type { PricingCatalogContext } from "@/lib/pricing-engine";

export function getPricingCatalogContext(): PricingCatalogContext {
  const categoryPackages = WEBSITE_CATEGORIES.flatMap((c) => c.packages);
  return {
    rules: DEFAULT_PRICING_RULES,
    features: DEFAULT_CONFIGURABLE_FEATURES,
    maintenancePlans: DEFAULT_MAINTENANCE_PLANS,
    discounts: DEFAULT_DISCOUNTS,
    websites: WEBSITES,
    categoryPackages,
  };
}

export function getPublicCatalogBundle() {
  return {
    websites: WEBSITES.filter((site) => site.isActive !== false),
    categories: WEBSITE_CATEGORIES,
    features: DEFAULT_CONFIGURABLE_FEATURES.filter((feat) => feat.isActive),
    maintenancePlans: DEFAULT_MAINTENANCE_PLANS.filter((plan) => plan.isAvailable),
    rules: DEFAULT_PRICING_RULES,
    discounts: DEFAULT_DISCOUNTS.filter((discount) => discount.isActive),
  };
}

export async function loadPublicCatalogBundle() {
  return getPublicCatalogBundle();
}

export async function loadFeaturedWebsites() {
  return getFeaturedWebsites(WEBSITES);
}

export async function loadWebsiteDetails(slug: string) {
  const activeWebsites = WEBSITES.filter((site) => site.isActive !== false);
  const website = activeWebsites.find((w) => w.slug === slug) ?? null;

  return {
    website,
    allWebsites: activeWebsites,
    features: DEFAULT_CONFIGURABLE_FEATURES.filter((feat) => feat.isActive),
    maintenancePlans: DEFAULT_MAINTENANCE_PLANS.filter((plan) => plan.isAvailable),
    rules: DEFAULT_PRICING_RULES,
  };
}
