import { WEBSITE_CATEGORIES } from "@/data/categories";
import { WEBSITES } from "@/data/websites";
import { formatINR, getPricingTierForPrice } from "@/lib/format";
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

export function getAllTechnologies(): string[] {
  const techSet = new Set<string>();
  for (const site of WEBSITES) {
    for (const tech of site.technologies) {
      techSet.add(tech);
    }
  }
  return Array.from(techSet).sort((a, b) => a.localeCompare(b));
}

export function getCategoryCounts(): Record<CategorySlug, number> {
  const counts = {} as Record<CategorySlug, number>;
  for (const category of WEBSITE_CATEGORIES) {
    counts[category.slug] = 0;
  }
  for (const site of WEBSITES) {
    counts[site.category] = (counts[site.category] || 0) + 1;
  }
  return counts;
}

export function filterAndSortWebsites(
  websites: Website[],
  filters: CatalogFilterState
): Website[] {
  const normalizedQuery = filters.query.trim().toLowerCase();

  const filtered = websites.filter((site) => {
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

    if (normalizedQuery) {
      const haystack = [
        site.name,
        site.tagline,
        site.categoryLabel,
        site.shortDescription,
        site.description,
        ...site.technologies,
        ...site.features,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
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

export function getWebsiteBySlug(slug: string): Website | undefined {
  return WEBSITES.find((site) => site.slug === slug);
}

export function getFeaturedWebsites(): Website[] {
  return WEBSITES.filter((site) => site.featured);
}

export function getRelatedWebsites(current: Website, limit = 3): Website[] {
  const sameCategory = WEBSITES.filter(
    (site) => site.slug !== current.slug && site.category === current.category
  );
  const others = WEBSITES.filter(
    (site) => site.slug !== current.slug && site.category !== current.category
  );
  return [...sameCategory, ...others].slice(0, limit);
}
