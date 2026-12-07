"use client";

import { useState } from "react";
import { ChevronDown, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { WEBSITE_CATEGORIES } from "@/data/categories";
import type { CatalogFilterState, CatalogSortOption } from "@/lib/catalog";
import type { CategorySlug, PricingTier } from "@/types/studio";

type WebsiteFiltersProps = {
  filters: CatalogFilterState;
  technologies: string[];
  categoryCounts: Record<CategorySlug, number>;
  totalResults: number;
  onChange: (next: CatalogFilterState) => void;
  onReset: () => void;
};

const PRICING_OPTIONS: { value: PricingTier | "all"; label: string }[] = [
  { value: "all", label: "All Tiers" },
  { value: "free", label: "Free Showcase" },
  { value: "under-500", label: "Under $500" },
  { value: "premium", label: "Premium ($500+)" },
  { value: "custom", label: "Custom Quote" },
];

const SORT_OPTIONS: { value: CatalogSortOption; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

export function WebsiteFilters({
  filters,
  technologies,
  categoryCounts,
  totalResults,
  onChange,
  onReset,
}: WebsiteFiltersProps) {
  const [showAllCategories, setShowAllCategories] = useState(false);

  const hasActiveFilters =
    filters.query.trim() !== "" ||
    filters.category !== "all" ||
    filters.technology !== "all" ||
    filters.pricing !== "all" ||
    filters.sort !== "featured";

  const populatedCategories = WEBSITE_CATEGORIES.filter(
    (cat) => (categoryCounts[cat.slug] || 0) > 0 || filters.category === cat.slug
  );
  const visibleCategories = showAllCategories
    ? WEBSITE_CATEGORIES
    : populatedCategories;

  return (
    <div className="space-y-5 rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)] p-4 shadow-[var(--shadow-card)] sm:space-y-6 sm:rounded-[1.75rem] sm:p-6 lg:p-7">
      {/* Top Search & Controls Row */}
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-12 lg:items-center">
        {/* Search Input */}
        <div className="relative sm:col-span-2 lg:col-span-5">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
          <input
            type="search"
            value={filters.query}
            onChange={(e) => onChange({ ...filters, query: e.target.value })}
            placeholder="Search websites, industries, or stack..."
            aria-label="Search websites"
            className="h-12 w-full rounded-full border border-[var(--border)] bg-[var(--surface)] pl-11 pr-11 text-base text-[var(--foreground)] placeholder:text-[var(--muted)] transition-colors focus:border-[var(--accent)] focus:outline-none sm:text-sm"
          />
          {filters.query && (
            <button
              type="button"
              onClick={() => onChange({ ...filters, query: "" })}
              aria-label="Clear search query"
              className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[var(--muted)] hover:text-[var(--foreground)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Technology Select */}
        <div className="lg:col-span-3">
          <label htmlFor="tech-filter" className="sr-only">
            Filter by technology
          </label>
          <select
            id="tech-filter"
            value={filters.technology}
            onChange={(e) => onChange({ ...filters, technology: e.target.value })}
            className="h-12 w-full rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 text-base text-[var(--foreground)] transition-colors focus:border-[var(--accent)] focus:outline-none sm:text-sm"
          >
            <option value="all">All Technologies</option>
            {technologies.map((tech) => (
              <option key={tech} value={tech}>
                {tech}
              </option>
            ))}
          </select>
        </div>

        {/* Pricing Filter */}
        <div className="lg:col-span-2">
          <label htmlFor="pricing-filter" className="sr-only">
            Filter by pricing tier
          </label>
          <select
            id="pricing-filter"
            value={filters.pricing}
            onChange={(e) =>
              onChange({ ...filters, pricing: e.target.value as PricingTier | "all" })
            }
            className="h-12 w-full rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 text-base text-[var(--foreground)] transition-colors focus:border-[var(--accent)] focus:outline-none sm:text-sm"
          >
            {PRICING_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Sort */}
        <div className="sm:col-span-2 lg:col-span-2">
          <label htmlFor="sort-filter" className="sr-only">
            Sort websites
          </label>
          <select
            id="sort-filter"
            value={filters.sort}
            onChange={(e) =>
              onChange({ ...filters, sort: e.target.value as CatalogSortOption })
            }
            className="h-12 w-full rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 text-base text-[var(--foreground)] transition-colors focus:border-[var(--accent)] focus:outline-none sm:text-sm"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                Sort: {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="border-t border-[var(--border)] pt-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[var(--muted)]">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--accent-strong)]" />
            <span>Categories</span>
          </div>

          <button
            type="button"
            onClick={() => setShowAllCategories((prev) => !prev)}
            className="inline-flex min-h-10 items-center gap-1 rounded-full px-2 text-xs font-medium text-[var(--accent-strong)] transition-colors hover:underline"
          >
            <span>
              {showAllCategories
                ? "Show Active Categories"
                : `Show All ${WEBSITE_CATEGORIES.length} Categories`}
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${
                showAllCategories ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onChange({ ...filters, category: "all" })}
            className={`inline-flex min-h-10 items-center rounded-full border px-4 py-2 text-xs font-medium transition-all ${
              filters.category === "all"
                ? "border-[var(--border-accent)] bg-[var(--accent)] text-[var(--accent-foreground)] shadow-sm"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--foreground-secondary)] hover:border-[var(--border-strong)]"
            }`}
          >
            All Websites
          </button>

          {visibleCategories.map((category) => {
            const count = categoryCounts[category.slug] || 0;
            const isSelected = filters.category === category.slug;
            return (
              <button
                key={category.slug}
                type="button"
                onClick={() => onChange({ ...filters, category: category.slug })}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-all ${
                  isSelected
                    ? "border-[var(--border-accent)] bg-[var(--accent)] text-[var(--accent-foreground)] shadow-sm"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--foreground-secondary)] hover:border-[var(--border-strong)]"
                }`}
              >
                <span>{category.name}</span>
                <span
                  className={`font-mono text-[10px] ${
                    isSelected ? "opacity-80" : "text-[var(--muted)]"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results & Reset Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4 text-xs text-[var(--muted)]">
        <span>
          Showing{" "}
          <strong className="font-semibold text-[var(--foreground)]">
            {totalResults}
          </strong>{" "}
          {totalResults === 1 ? "website edition" : "website editions"}
        </span>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-2 font-medium text-[var(--accent-strong)] transition-colors hover:underline"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset filters</span>
          </button>
        )}
      </div>
    </div>
  );
}
