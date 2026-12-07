"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { getCategoryBySlug } from "@/data/categories";
import { WEBSITES } from "@/data/websites";
import {
  type CatalogFilterState,
  type CatalogSortOption,
  filterAndSortWebsites,
  getAllTechnologies,
  getCategoryCounts,
} from "@/lib/catalog";
import type { CategorySlug, PricingTier } from "@/types/studio";
import { WebsiteFilters } from "@/components/website/WebsiteFilters";
import { WebsiteGrid } from "@/components/website/WebsiteGrid";

const VALID_PRICING = new Set(["free", "under-500", "premium", "custom"]);
const VALID_SORT = new Set(["featured", "newest", "price-asc", "price-desc"]);

export function WebsiteCatalogClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filters: CatalogFilterState = useMemo(() => {
    const rawCategory = searchParams.get("category") || "all";
    const category: CategorySlug | "all" =
      rawCategory !== "all" && getCategoryBySlug(rawCategory)
        ? (rawCategory as CategorySlug)
        : "all";

    const rawPricing = searchParams.get("pricing") || "all";
    const pricing: PricingTier | "all" = VALID_PRICING.has(rawPricing)
      ? (rawPricing as PricingTier)
      : "all";

    const rawSort = searchParams.get("sort") || "featured";
    const sort: CatalogSortOption = VALID_SORT.has(rawSort)
      ? (rawSort as CatalogSortOption)
      : "featured";

    return {
      query: searchParams.get("q") || "",
      category,
      technology: searchParams.get("tech") || "all",
      pricing,
      sort,
    };
  }, [searchParams]);

  const technologies = useMemo(() => getAllTechnologies(), []);
  const categoryCounts = useMemo(() => getCategoryCounts(), []);

  const filteredWebsites = useMemo(
    () => filterAndSortWebsites(WEBSITES, filters),
    [filters]
  );

  const updateFilters = useCallback(
    (next: CatalogFilterState) => {
      const params = new URLSearchParams();
      if (next.query.trim()) params.set("q", next.query.trim());
      if (next.category !== "all") params.set("category", next.category);
      if (next.technology !== "all") params.set("tech", next.technology);
      if (next.pricing !== "all") params.set("pricing", next.pricing);
      if (next.sort !== "featured") params.set("sort", next.sort);

      const queryString = params.toString();
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router]
  );

  const resetFilters = useCallback(() => {
    router.replace(pathname, { scroll: false });
  }, [pathname, router]);

  const hasActiveFilters =
    filters.query.trim() !== "" ||
    filters.category !== "all" ||
    filters.technology !== "all" ||
    filters.pricing !== "all" ||
    filters.sort !== "featured";

  return (
    <div className="space-y-10">
      <WebsiteFilters
        filters={filters}
        technologies={technologies}
        categoryCounts={categoryCounts}
        totalResults={filteredWebsites.length}
        onChange={updateFilters}
        onReset={resetFilters}
      />

      <WebsiteGrid
        websites={filteredWebsites}
        onResetFilters={resetFilters}
        hasActiveFilters={hasActiveFilters}
      />
    </div>
  );
}
