import { connection } from "next/server";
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

export async function loadPublicCatalogBundle() {
  await connection();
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
}

export async function loadFeaturedWebsitesFromDb() {
  await connection();
  const db = await ensureDatabaseReady();
  const websites = await listWebsites(db, { includeInactive: false });
  return websites.filter((w) => w.featured);
}

export async function loadWebsiteDetailsWithReviews(slug: string) {
  await connection();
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
}

export async function loadPublicReviewsBundle() {
  await connection();
  const db = await ensureDatabaseReady();
  const [reviews, summary, websites] = await Promise.all([
    listApprovedReviews(db, { limit: 50 }),
    getApprovedReviewSummary(db),
    listWebsites(db, { includeInactive: false }),
  ]);
  return { reviews, summary, websites };
}
