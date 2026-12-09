"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { WEBSITE_CATEGORIES } from "@/data/categories";
import type { CatalogFilterState, CatalogSortOption } from "@/lib/catalog";
import type { CategorySlug, PricingTier, WebsiteCategory } from "@/types/studio";
import { CategoryIcon } from "@/components/ui/CategoryIcon";

type WebsiteFiltersProps = {
  filters: CatalogFilterState;
  categories?: WebsiteCategory[];
  technologies: string[];
  categoryCounts: Record<CategorySlug, number>;
  totalResults: number;
  totalCatalogCount?: number;
  onChange: (next: CatalogFilterState) => void;
  onSearchInputChange?: (nextQuery: string) => void;
  onSearchSubmit?: (event?: React.FormEvent<HTMLFormElement>) => void;
  onReset: () => void;
};

const PRICING_OPTIONS: { value: PricingTier | "all"; label: string }[] = [
  { value: "all", label: "All Price Tiers" },
  { value: "under-15k", label: "Under ₹15,000" },
  { value: "15k-25k", label: "₹15,000 – ₹25,000" },
  { value: "above-25k", label: "Above ₹25,000" },
  { value: "custom", label: "Custom Quote" },
];

const SORT_OPTIONS: { value: CatalogSortOption; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Latest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

export function WebsiteFilters({
  filters,
  categories = WEBSITE_CATEGORIES,
  technologies,
  categoryCounts,
  totalResults,
  totalCatalogCount,
  onChange,
  onSearchInputChange,
  onSearchSubmit,
  onReset,
}: WebsiteFiltersProps) {
  const [showCustomIndustries, setShowCustomIndustries] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const { populatedCategories, packageOnlyCategories } = useMemo(() => {
    const populated: WebsiteCategory[] = [];
    const packageOnly: WebsiteCategory[] = [];
    for (const cat of categories) {
      if ((categoryCounts[cat.slug] || 0) > 0) {
        populated.push(cat);
      } else {
        packageOnly.push(cat);
      }
    }
    return {
      populatedCategories: populated,
      packageOnlyCategories: packageOnly,
    };
  }, [categories, categoryCounts]);

  const totalLiveCount = useMemo(
    () =>
      totalCatalogCount ??
      Object.values(categoryCounts).reduce((sum, count) => sum + count, 0),
    [categoryCounts, totalCatalogCount]
  );

  const selectedCategoryObj = useMemo(
    () =>
      filters.category !== "all"
        ? categories.find((c) => c.slug === filters.category)
        : undefined,
    [categories, filters.category]
  );

  const selectedPricingLabel = useMemo(
    () =>
      PRICING_OPTIONS.find((opt) => opt.value === filters.pricing)?.label ??
      filters.pricing,
    [filters.pricing]
  );

  const hasActiveFilters =
    filters.query.trim() !== "" ||
    filters.category !== "all" ||
    filters.technology !== "all" ||
    filters.pricing !== "all" ||
    filters.sort !== "featured";

  const hasActiveFilterChips =
    filters.query.trim() !== "" ||
    filters.category !== "all" ||
    filters.technology !== "all" ||
    filters.pricing !== "all";

  const activeToolbarFilterCount =
    (filters.technology !== "all" ? 1 : 0) +
    (filters.pricing !== "all" ? 1 : 0) +
    (filters.sort !== "featured" ? 1 : 0) +
    (filters.category !== "all" ? 1 : 0);

  // Visible category quick-pills on desktop: populated categories, plus selected package category if chosen, or all 19 when toggled
  const visibleCategoryPills = useMemo(() => {
    if (showCustomIndustries) {
      return [...populatedCategories, ...packageOnlyCategories];
    }
    if (
      selectedCategoryObj &&
      (categoryCounts[selectedCategoryObj.slug] || 0) === 0
    ) {
      return [...populatedCategories, selectedCategoryObj];
    }
    return populatedCategories;
  }, [
    categoryCounts,
    packageOnlyCategories,
    populatedCategories,
    selectedCategoryObj,
    showCustomIndustries,
  ]);

  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileDrawerOpen(false);
    };
    const tabletQuery = window.matchMedia("(min-width: 768px)");
    const handleBreakpoint = (event: MediaQueryListEvent) => {
      if (event.matches) setMobileDrawerOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    tabletQuery.addEventListener("change", handleBreakpoint);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      tabletQuery.removeEventListener("change", handleBreakpoint);
    };
  }, [mobileDrawerOpen]);

  return (
    <div>
      {/* Unified Compact Desktop / Tablet Filter Bar */}
      <div className="hidden rounded-[1.25rem] border border-[var(--border)] bg-[var(--background-elevated)] p-3 shadow-[var(--shadow-card)] sm:px-4 sm:py-3 md:block">
        {/* Row 1: Quick Order, Count, Select Controls & Reset */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <div
              role="group"
              aria-label="Quick view order"
              className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--surface)] p-0.5"
            >
              <button
                type="button"
                onClick={() => onChange({ ...filters, sort: "featured" })}
                className={`inline-flex h-8 items-center rounded-full px-3 text-xs font-medium transition-colors ${
                  filters.sort === "featured"
                    ? "bg-[var(--background-elevated)] text-[var(--foreground)] shadow-sm"
                    : "text-[var(--muted)] hover:text-[var(--foreground)]"
                }`}
              >
                Featured
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...filters, sort: "newest" })}
                className={`inline-flex h-8 items-center rounded-full px-3 text-xs font-medium transition-colors ${
                  filters.sort === "newest"
                    ? "bg-[var(--background-elevated)] text-[var(--foreground)] shadow-sm"
                    : "text-[var(--muted)] hover:text-[var(--foreground)]"
                }`}
              >
                Latest
              </button>
            </div>

            <span className="text-xs text-[var(--muted)]">
              Showing{" "}
              <strong className="font-semibold text-[var(--foreground)]">
                {totalResults}
              </strong>{" "}
              {totalResults === 1 ? "project" : "projects"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Industry / Category Dropdown */}
            <div className="relative">
              <label htmlFor="category-filter" className="sr-only">
                Filter by category
              </label>
              <select
                id="category-filter"
                value={filters.category}
                onChange={(e) =>
                  onChange({
                    ...filters,
                    category: e.target.value as CategorySlug | "all",
                  })
                }
                className="h-9 appearance-none rounded-full border border-[var(--border)] bg-[var(--surface)] pl-3.5 pr-8 text-xs font-medium text-[var(--foreground)] transition-colors hover:border-[var(--border-strong)] focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none"
              >
                <option value="all">All Categories ({totalLiveCount})</option>
                {populatedCategories.length > 0 && (
                  <optgroup label="Active Showcases">
                    {populatedCategories.map((cat) => (
                      <option key={cat.slug} value={cat.slug}>
                        {cat.name} ({categoryCounts[cat.slug] || 0})
                      </option>
                    ))}
                  </optgroup>
                )}
                {packageOnlyCategories.length > 0 && (
                  <optgroup label="Custom Industry Packages">
                    {packageOnlyCategories.map((cat) => (
                      <option key={cat.slug} value={cat.slug}>
                        {cat.name} (Packages)
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)]"
              />
            </div>

            {/* Technology Dropdown */}
            {technologies.length > 0 && (
              <div className="relative">
                <label htmlFor="tech-filter" className="sr-only">
                  Filter by technology
                </label>
                <select
                  id="tech-filter"
                  value={filters.technology}
                  onChange={(e) =>
                    onChange({ ...filters, technology: e.target.value })
                  }
                  className="h-9 appearance-none rounded-full border border-[var(--border)] bg-[var(--surface)] pl-3.5 pr-8 text-xs font-medium text-[var(--foreground)] transition-colors hover:border-[var(--border-strong)] focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none"
                >
                  <option value="all">All Technologies</option>
                  {technologies.map((tech) => (
                    <option key={tech} value={tech}>
                      {tech}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)]"
                />
              </div>
            )}

            {/* Price Tier Dropdown */}
            <div className="relative">
              <label htmlFor="pricing-filter" className="sr-only">
                Filter by pricing tier
              </label>
              <select
                id="pricing-filter"
                value={filters.pricing}
                onChange={(e) =>
                  onChange({
                    ...filters,
                    pricing: e.target.value as PricingTier | "all",
                  })
                }
                className="h-9 appearance-none rounded-full border border-[var(--border)] bg-[var(--surface)] pl-3.5 pr-8 text-xs font-medium text-[var(--foreground)] transition-colors hover:border-[var(--border-strong)] focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none"
              >
                {PRICING_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)]"
              />
            </div>

            {/* Sort Dropdown */}
            <div className="relative">
              <label htmlFor="sort-filter" className="sr-only">
                Sort websites
              </label>
              <select
                id="sort-filter"
                value={filters.sort}
                onChange={(e) =>
                  onChange({
                    ...filters,
                    sort: e.target.value as CatalogSortOption,
                  })
                }
                className="h-9 appearance-none rounded-full border border-[var(--border)] bg-[var(--surface)] pl-3.5 pr-8 text-xs font-medium text-[var(--foreground)] transition-colors hover:border-[var(--border-strong)] focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    Sort: {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)]"
              />
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-accent)] bg-[var(--accent-soft)] px-3 text-xs font-medium text-[var(--accent-strong)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Row 2: Clean Wrapping Industry Quick-Filter Chips (No Clipping, No 0-Clutter) */}
        <div
          role="tablist"
          aria-label="Website categories"
          className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-[var(--border)] pt-2.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={filters.category === "all"}
            onClick={() => onChange({ ...filters, category: "all" })}
            className={`inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-xs font-medium transition-colors ${
              filters.category === "all"
                ? "border-[var(--border-accent)] bg-[var(--accent)] text-[var(--accent-foreground)] shadow-sm"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--foreground-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--foreground)]"
            }`}
          >
            <span>All Websites</span>
            <span
              className={`font-mono text-[10px] ${
                filters.category === "all" ? "opacity-85" : "text-[var(--muted)]"
              }`}
            >
              {totalLiveCount}
            </span>
          </button>

          {visibleCategoryPills.map((category) => {
            const count = categoryCounts[category.slug] || 0;
            const isSelected = filters.category === category.slug;
            const isPackageOnly = count === 0;
            return (
              <button
                key={category.slug}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onChange({ ...filters, category: category.slug })}
                className={`inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 text-xs font-medium transition-colors ${
                  isSelected
                    ? "border-[var(--border-accent)] bg-[var(--accent)] text-[var(--accent-foreground)] shadow-sm"
                    : isPackageOnly
                      ? "border-dashed border-[var(--border)] bg-[var(--surface)]/70 text-[var(--muted)] hover:border-[var(--border-strong)] hover:text-[var(--foreground)]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--foreground-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--foreground)]"
                }`}
              >
                <CategoryIcon name={category.iconName} className="h-3.5 w-3.5 shrink-0" />
                <span>{category.name}</span>
                {count > 0 ? (
                  <span
                    className={`font-mono text-[10px] ${
                      isSelected ? "opacity-85" : "text-[var(--muted)]"
                    }`}
                  >
                    {count}
                  </span>
                ) : (
                  <span
                    className={`rounded-full px-1.5 py-px font-mono text-[9px] uppercase ${
                      isSelected
                        ? "bg-[var(--accent-foreground)]/15 text-[var(--accent-foreground)]"
                        : "bg-[var(--background-elevated)] text-[var(--muted)]"
                    }`}
                  >
                    Pkg
                  </span>
                )}
              </button>
            );
          })}

          {packageOnlyCategories.length > 0 && (
            <button
              type="button"
              onClick={() => setShowCustomIndustries((prev) => !prev)}
              aria-expanded={showCustomIndustries}
              className="ml-auto inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-[var(--border)] bg-transparent px-2.5 text-[11px] font-medium text-[var(--muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--foreground)]"
            >
              <span>
                {showCustomIndustries
                  ? "Less Industries"
                  : `+${packageOnlyCategories.length} Custom Packages`}
              </span>
              <ChevronDown
                aria-hidden="true"
                className={`h-3 w-3 transition-transform duration-200 ${
                  showCustomIndustries ? "rotate-180" : ""
                }`}
              />
            </button>
          )}
        </div>

        {/* Row 3: Active Filter Chips (Visible Only While Filtered) */}
        {hasActiveFilterChips && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-[var(--border)] pt-2">
            <span className="mr-1 text-[11px] font-medium text-[var(--muted)]">
              Active filters:
            </span>
            {filters.query.trim() && (
              <button
                type="button"
                onClick={() => {
                  onSearchInputChange?.("");
                  onChange({ ...filters, query: "" });
                }}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border-accent)] bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent-strong)] hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)]"
              >
                <span>&ldquo;{filters.query.trim()}&rdquo;</span>
                <X className="h-3 w-3" />
              </button>
            )}
            {selectedCategoryObj && (
              <button
                type="button"
                onClick={() => onChange({ ...filters, category: "all" })}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border-accent)] bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent-strong)] hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)]"
              >
                <span>Category: {selectedCategoryObj.name}</span>
                <X className="h-3 w-3" />
              </button>
            )}
            {filters.technology !== "all" && (
              <button
                type="button"
                onClick={() => onChange({ ...filters, technology: "all" })}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border-accent)] bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent-strong)] hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)]"
              >
                <span>Stack: {filters.technology}</span>
                <X className="h-3 w-3" />
              </button>
            )}
            {filters.pricing !== "all" && (
              <button
                type="button"
                onClick={() => onChange({ ...filters, pricing: "all" })}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border-accent)] bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent-strong)] hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)]"
              >
                <span>{selectedPricingLabel}</span>
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Mobile Ultra-Compact Bar + Slide-Over Trigger */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border)] bg-[var(--background-elevated)] p-2.5 shadow-[var(--shadow-card)] md:hidden">
        <div
          role="group"
          aria-label="Quick view order"
          className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--surface)] p-0.5"
        >
          <button
            type="button"
            onClick={() => onChange({ ...filters, sort: "featured" })}
            className={`inline-flex h-8 items-center rounded-full px-2.5 text-xs font-medium transition-colors ${
              filters.sort === "featured"
                ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                : "text-[var(--muted)]"
            }`}
          >
            Featured
          </button>
          <button
            type="button"
            onClick={() => onChange({ ...filters, sort: "newest" })}
            className={`inline-flex h-8 items-center rounded-full px-2.5 text-xs font-medium transition-colors ${
              filters.sort === "newest"
                ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                : "text-[var(--muted)]"
            }`}
          >
            Latest
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="relative">
            <label htmlFor="mobile-quick-category" className="sr-only">
              Category
            </label>
            <select
              id="mobile-quick-category"
              value={filters.category}
              onChange={(e) =>
                onChange({
                  ...filters,
                  category: e.target.value as CategorySlug | "all",
                })
              }
              className="h-9 max-w-[9.5rem] appearance-none truncate rounded-full border border-[var(--border)] bg-[var(--surface)] pl-3 pr-7 text-xs font-medium text-[var(--foreground)] focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="all">All ({totalLiveCount})</option>
              {populatedCategories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name} ({categoryCounts[cat.slug] || 0})
                </option>
              ))}
              {packageOnlyCategories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name} (Pkg)
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)]"
            />
          </div>

          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            aria-expanded={mobileDrawerOpen}
            aria-label="Open catalog filters"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--accent)]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--accent-strong)]" />
            <span>Filters</span>
            {activeToolbarFilterCount > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--accent)] px-1 font-mono text-[10px] text-[var(--accent-foreground)]">
                {activeToolbarFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Slide-Over Filter Panel */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Filter websites"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 md:hidden"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileDrawerOpen(false)}
              className="absolute inset-0 bg-[var(--backdrop)] backdrop-blur-md"
            />

            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 280, damping: 32 }}
              className="safe-pb relative ml-auto flex h-full w-full max-w-sm flex-col justify-between overflow-y-auto border-l border-[var(--border-strong)] bg-[var(--background)] px-5 pt-[max(1.25rem,env(safe-area-inset-top))] shadow-[0_0_48px_-12px_var(--glow-neon)]"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[var(--border)] pb-3.5">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="h-4 w-4 text-[var(--accent-strong)]" />
                    <span className="text-base font-semibold text-[var(--foreground)]">
                      Filter Catalog
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileDrawerOpen(false)}
                    aria-label="Close filters"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Search inside mobile panel */}
                <form
                  role="search"
                  onSubmit={(e) => {
                    onSearchSubmit?.(e);
                    setMobileDrawerOpen(false);
                  }}
                >
                  <label
                    htmlFor="mobile-filter-search"
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]"
                  >
                    Search
                  </label>
                  <div className="relative">
                    <button
                      type="submit"
                      aria-label="Run search"
                      className="absolute left-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[var(--muted)]"
                    >
                      <Search className="h-4 w-4" />
                    </button>
                    <input
                      id="mobile-filter-search"
                      type="search"
                      value={filters.query}
                      onChange={(e) =>
                        onSearchInputChange
                          ? onSearchInputChange(e.target.value)
                          : onChange({ ...filters, query: e.target.value })
                      }
                      placeholder="Keywords, industry, stack..."
                      className="h-11 w-full rounded-full border border-[var(--border)] bg-[var(--surface)] pl-10 pr-9 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
                    />
                    {filters.query && (
                      <button
                        type="button"
                        onClick={() => {
                          onSearchInputChange?.("");
                          onChange({ ...filters, query: "" });
                        }}
                        aria-label="Clear search"
                        className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[var(--muted)]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </form>

                {/* Category */}
                <div>
                  <label
                    htmlFor="mobile-category-filter"
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]"
                  >
                    Category
                  </label>
                  <div className="relative">
                    <select
                      id="mobile-category-filter"
                      value={filters.category}
                      onChange={(e) =>
                        onChange({
                          ...filters,
                          category: e.target.value as CategorySlug | "all",
                        })
                      }
                      className="h-11 w-full appearance-none rounded-full border border-[var(--border)] bg-[var(--surface)] pl-4 pr-9 text-sm text-[var(--foreground)] focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none"
                    >
                      <option value="all">All Categories ({totalLiveCount})</option>
                      {populatedCategories.length > 0 && (
                        <optgroup label="Active Showcases">
                          {populatedCategories.map((cat) => (
                            <option key={cat.slug} value={cat.slug}>
                              {cat.name} ({categoryCounts[cat.slug] || 0})
                            </option>
                          ))}
                        </optgroup>
                      )}
                      {packageOnlyCategories.length > 0 && (
                        <optgroup label="Custom Industry Packages">
                          {packageOnlyCategories.map((cat) => (
                            <option key={cat.slug} value={cat.slug}>
                              {cat.name} (Packages)
                            </option>
                          ))}
                        </optgroup>
                      )}
                    </select>
                    <ChevronDown
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]"
                    />
                  </div>
                </div>

                {/* Technology */}
                {technologies.length > 0 && (
                  <div>
                    <label
                      htmlFor="mobile-tech-filter"
                      className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]"
                    >
                      Technology
                    </label>
                    <div className="relative">
                      <select
                        id="mobile-tech-filter"
                        value={filters.technology}
                        onChange={(e) =>
                          onChange({ ...filters, technology: e.target.value })
                        }
                        className="h-11 w-full appearance-none rounded-full border border-[var(--border)] bg-[var(--surface)] pl-4 pr-9 text-sm text-[var(--foreground)] focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none"
                      >
                        <option value="all">All Technologies</option>
                        {technologies.map((tech) => (
                          <option key={tech} value={tech}>
                            {tech}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        aria-hidden="true"
                        className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]"
                      />
                    </div>
                  </div>
                )}

                {/* Price Tier */}
                <div>
                  <label
                    htmlFor="mobile-pricing-filter"
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]"
                  >
                    Price Tier
                  </label>
                  <div className="relative">
                    <select
                      id="mobile-pricing-filter"
                      value={filters.pricing}
                      onChange={(e) =>
                        onChange({
                          ...filters,
                          pricing: e.target.value as PricingTier | "all",
                        })
                      }
                      className="h-11 w-full appearance-none rounded-full border border-[var(--border)] bg-[var(--surface)] pl-4 pr-9 text-sm text-[var(--foreground)] focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none"
                    >
                      {PRICING_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]"
                    />
                  </div>
                </div>

                {/* Sort */}
                <div>
                  <label
                    htmlFor="mobile-sort-filter"
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]"
                  >
                    Sort Order
                  </label>
                  <div className="relative">
                    <select
                      id="mobile-sort-filter"
                      value={filters.sort}
                      onChange={(e) =>
                        onChange({
                          ...filters,
                          sort: e.target.value as CatalogSortOption,
                        })
                      }
                      className="h-11 w-full appearance-none rounded-full border border-[var(--border)] bg-[var(--surface)] pl-4 pr-9 text-sm text-[var(--foreground)] focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none"
                    >
                      {SORT_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]"
                    />
                  </div>
                </div>
              </div>

              {/* Drawer Footer */}
              <div className="mt-6 flex items-center gap-3 border-t border-[var(--border)] pt-4">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      onReset();
                      setMobileDrawerOpen(false);
                    }}
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-xs font-semibold text-[var(--foreground)]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-[var(--accent)] px-5 text-xs font-semibold text-[var(--accent-foreground)]"
                >
                  Show {totalResults} {totalResults === 1 ? "Result" : "Results"}
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
