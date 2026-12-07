import { connection } from "next/server";
import {
  DEFAULT_CONFIGURABLE_FEATURES,
  DEFAULT_DISCOUNTS,
  DEFAULT_MAINTENANCE_PLANS,
  DEFAULT_PRICING_RULES,
  WEBSITE_CATEGORIES,
  WEBSITES,
  type ReviewSummary,
} from "@wds/shared";
import {
  ensureDatabaseReady,
  getApprovedReviewSummary,
  getPricingCatalogContext,
  getWebsiteBySlugFromDb,
  listApprovedReviews,
  listCategoriesWithLivePricing,
  listDiscounts,
  listFeatures,
  listMaintenancePlans,
  listWebsites,
} from "@wds/shared/server";

const EMPTY_REVIEW_SUMMARY: ReviewSummary = {
  averageRating: 0,
  totalApproved: 0,
  verifiedCount: 0,
  ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
};

function shouldFallbackWhenUnconfigured(): boolean {
  return !process.env.DATABASE_URL?.trim();
}

export async function loadPublicCatalogBundle() {
  await connection();
  try {
    const db = await ensureDatabaseReady();
    const [websites, categories, features, maintenancePlans, pricingCtx, discounts] =
      await Promise.all([
        listWebsites(db, { includeInactive: false }),
        listCategoriesWithLivePricing(db),
        listFeatures(db, { includeInactive: false }),
        listMaintenancePlans(db, { includeUnavailable: false }),
        getPricingCatalogContext(db),
        listDiscounts(db, { includeInactive: false }),
      ]);

    return {
      websites,
      categories,
      features,
      maintenancePlans,
      rules: pricingCtx.rules,
      discounts,
    };
  } catch (error) {
    if (!shouldFallbackWhenUnconfigured()) throw error;
    console.warn("[wds/public-website] Falling back to static showroom catalog:", error);
    return {
      websites: WEBSITES,
      categories: WEBSITE_CATEGORIES,
      features: DEFAULT_CONFIGURABLE_FEATURES,
      maintenancePlans: DEFAULT_MAINTENANCE_PLANS,
      rules: DEFAULT_PRICING_RULES,
      discounts: DEFAULT_DISCOUNTS,
    };
  }
}

export async function loadFeaturedWebsitesFromDb() {
  await connection();
  try {
    const db = await ensureDatabaseReady();
    const websites = await listWebsites(db, { includeInactive: false });
    return websites.filter((w) => w.featured);
  } catch (error) {
    if (!shouldFallbackWhenUnconfigured()) throw error;
    return WEBSITES.filter((w) => w.featured);
  }
}

export async function loadWebsiteDetailsWithReviews(slug: string) {
  await connection();
  try {
    const db = await ensureDatabaseReady();
    const [website, allWebsites, features, maintenancePlans, pricingCtx, reviews, reviewSummary] =
      await Promise.all([
        getWebsiteBySlugFromDb(db, slug, { includeInactive: false }),
        listWebsites(db, { includeInactive: false }),
        listFeatures(db, { includeInactive: false }),
        listMaintenancePlans(db, { includeUnavailable: false }),
        getPricingCatalogContext(db),
        listApprovedReviews(db, { websiteSlug: slug, limit: 20 }),
        getApprovedReviewSummary(db, slug),
      ]);

    return {
      website,
      allWebsites,
      features,
      maintenancePlans,
      rules: pricingCtx.rules,
      reviews,
      reviewSummary,
    };
  } catch (error) {
    if (!shouldFallbackWhenUnconfigured()) throw error;
    return {
      website: WEBSITES.find((w) => w.slug === slug) ?? null,
      allWebsites: WEBSITES,
      features: DEFAULT_CONFIGURABLE_FEATURES,
      maintenancePlans: DEFAULT_MAINTENANCE_PLANS,
      rules: DEFAULT_PRICING_RULES,
      reviews: [],
      reviewSummary: EMPTY_REVIEW_SUMMARY,
    };
  }
}

export async function loadPublicReviewsBundle() {
  await connection();
  try {
    const db = await ensureDatabaseReady();
    const [reviews, summary, websites] = await Promise.all([
      listApprovedReviews(db, { limit: 50 }),
      getApprovedReviewSummary(db),
      listWebsites(db, { includeInactive: false }),
    ]);
    return { reviews, summary, websites };
  } catch (error) {
    if (!shouldFallbackWhenUnconfigured()) throw error;
    return {
      reviews: [],
      summary: EMPTY_REVIEW_SUMMARY,
      websites: WEBSITES,
    };
  }
}
