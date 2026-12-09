import {
  formatINR,
  getPricingTierForPrice,
  normalizeSearchText,
  tokenizeSearchQuery,
} from "@/lib/format";
import { WEBSITE_CATEGORIES } from "@/data/categories";
import { WEBSITES } from "@/data/websites";
import type { CategorySlug, PricingTier, Website } from "@/types/studio";

export { formatINR, getPricingTierForPrice };

export type CatalogSortOption = "featured" | "newest" | "price-asc" | "price-desc";

export type CatalogFilterState = {
  query: string;
  category: CategorySlug | "all";
  technology: string | "all";
  pricing: PricingTier | "all";
  sort: CatalogSortOption;
};

export function formatWebsitePrice(price: number | null): string {
  if (price === null) return "Contact for pricing";
  return formatINR(price);
}

export function getAllTechnologies(websites: Website[] = WEBSITES): string[] {
  const techSet = new Set<string>();
  for (const site of websites) {
    for (const tech of site.technologies) {
      techSet.add(tech);
    }
  }
  return Array.from(techSet).sort((a, b) => a.localeCompare(b));
}

export function getCategoryCounts(
  websites: Website[] = WEBSITES
): Record<CategorySlug, number> {
  const counts = {} as Record<CategorySlug, number>;
  for (const category of WEBSITE_CATEGORIES) {
    counts[category.slug] = 0;
  }
  for (const site of websites) {
    counts[site.category] = (counts[site.category] || 0) + 1;
  }
  return counts;
}

export function filterAndSortWebsites(
  websites: Website[],
  filters: CatalogFilterState
): Website[] {
  const queryTokens = tokenizeSearchQuery(filters.query);

  const filtered = websites.filter((site) => {
    if (site.isActive === false) return false;

    if (filters.category !== "all" && site.category !== filters.category) {
      return false;
    }

    if (
      filters.technology !== "all" &&
      !site.technologies.some(
        (tech) => tech.toLowerCase() === filters.technology.toLowerCase()
      )
    ) {
      return false;
    }

    if (filters.pricing !== "all" && site.pricingTier !== filters.pricing) {
      return false;
    }

    if (queryTokens.length > 0) {
      const haystack = normalizeSearchText(
        [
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
          ...site.technologies,
          ...(site.capabilityTags ?? []),
          ...site.features,
          ...(site.applicationModules?.map((mod) => `${mod.role} ${mod.title}`) ?? []),
        ].join(" ")
      );

      for (const token of queryTokens) {
        if (!haystack.includes(token)) {
          return false;
        }
      }
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (filters.sort) {
      case "newest":
        return b.releaseDate.localeCompare(a.releaseDate);
      case "price-asc": {
        const priceA = a.price ?? Number.POSITIVE_INFINITY;
        const priceB = b.price ?? Number.POSITIVE_INFINITY;
        return priceA - priceB;
      }
      case "price-desc": {
        const priceA = a.price ?? -1;
        const priceB = b.price ?? -1;
        return priceB - priceA;
      }
      case "featured":
      default: {
        const featA = a.featured ? 1 : 0;
        const featB = b.featured ? 1 : 0;
        if (featA !== featB) return featB - featA;
        return b.releaseDate.localeCompare(a.releaseDate);
      }
    }
  });
}

export function getWebsiteBySlug(
  slug: string,
  websites: Website[] = WEBSITES
): Website | undefined {
  return websites.find((site) => site.slug === slug);
}

export function getFeaturedWebsites(websites: Website[] = WEBSITES): Website[] {
  const active = websites.filter((site) => site.isActive !== false);
  const featured = active.filter((site) => site.featured);
  return featured.length > 0 ? featured : active;
}

export function getRelatedWebsites(
  current: Website,
  limit = 3,
  websites: Website[] = WEBSITES
): Website[] {
  const active = websites.filter(
    (site) => site.slug !== current.slug && site.isActive !== false
  );
  const sameCategory = active.filter((site) => site.category === current.category);
  const others = active.filter((site) => site.category !== current.category);
  return [...sameCategory, ...others].slice(0, limit);
}
