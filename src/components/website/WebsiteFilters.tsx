"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { WEBSITE_CATEGORIES } from "@/data/categories";
import type { CatalogFilterState, CatalogSortOption } from "@/lib/catalog";
import type { CategorySlug, PricingTier } from "@/types/studio";
import { CategoryIcon } from "@/components/ui/CategoryIcon";

type WebsiteFiltersProps = {
  filters: CatalogFilterState;
  technologies: string[];
  categoryCounts: Record<CategorySlug, number>;
  totalResults: number;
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
  technologies,
  categoryCounts,
  totalResults,
  onChange,
  onSearchInputChange,
  onSearchSubmit,
  onReset,
}: WebsiteFiltersProps) {
  const [expandAllCategories, setExpandAllCategories] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const scrollRailRef = useRef<HTMLDivElement>(null);

  const hasActiveFilters =
    filters.query.trim() !== "" ||
    filters.category !== "all" ||
    filters.technology !== "all" ||
    filters.pricing !== "all" ||
    filters.sort !== "featured";

  const activeToolbarFilterCount =
    (filters.technology !== "all" ? 1 : 0) +
    (filters.pricing !== "all" ? 1 : 0) +
    (filters.sort !== "featured" ? 1 : 0) +
    (filters.category !== "all" ? 1 : 0);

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

  const scrollCategoriesBy = (delta: number) => {
    scrollRailRef.current?.scrollBy({ left: delta, behavior: "smooth" });
  };

  return (
    <div className="space-y-4">
      {/* Horizontal Category Navigation Strip */}
      <div className="rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] p-3 shadow-[var(--shadow-card)] sm:rounded-[1.5rem] sm:p-4">
        <div className="flex items-center justify-between gap-2 pb-2.5">
          <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--muted)]">
            <Sparkles className="h-3.5 w-3.5 text-[var(--accent-strong)]" />
            <span>Categories</span>
          </div>

          <div className="flex items-center gap-1.5">
            {!expandAllCategories && (
              <div className="hidden items-center gap-1 sm:flex">
                <button
                  type="button"
                  onClick={() => scrollCategoriesBy(-260)}
                  aria-label="Scroll categories left"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] transition-colors hover:border-[var(--border-accent)] hover:text-[var(--foreground)]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollCategoriesBy(260)}
                  aria-label="Scroll categories right"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] transition-colors hover:border-[var(--border-accent)] hover:text-[var(--foreground)]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setExpandAllCategories((prev) => !prev)}
              aria-expanded={expandAllCategories}
              className="inline-flex min-h-8 items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-medium text-[var(--foreground-secondary)] transition-colors hover:border-[var(--border-accent)] hover:text-[var(--foreground)]"
            >
              <span>
                {expandAllCategories
                  ? "Compact Strip"
                  : `All ${WEBSITE_CATEGORIES.length} Categories`}
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  expandAllCategories ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>
        </div>

        <div
          ref={scrollRailRef}
          role="tablist"
          aria-label="Website categories"
          className={
            expandAllCategories
              ? "flex flex-wrap gap-2 pt-1"
              : "flex w-full items-center gap-2 overflow-x-auto pb-1 pt-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          }
        >
          <button
            type="button"
            role="tab"
            aria-selected={filters.category === "all"}
            onClick={() => onChange({ ...filters, category: "all" })}
            className={`inline-flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-full border px-4 py-2 text-xs font-medium transition-all duration-200 ${
              filters.category === "all"
                ? "border-[var(--border-accent)] bg-[var(--accent)] text-[var(--accent-foreground)] shadow-sm"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--foreground-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--foreground)]"
            }`}
          >
            All Websites
          </button>

          {WEBSITE_CATEGORIES.map((category) => {
            const count = categoryCounts[category.slug] || 0;
            const isSelected = filters.category === category.slug;
            return (
              <button
                key={category.slug}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onChange({ ...filters, category: category.slug })}
                className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-medium transition-all duration-200 ${
                  isSelected
                    ? "border-[var(--border-accent)] bg-[var(--accent)] text-[var(--accent-foreground)] shadow-sm"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--foreground-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--foreground)]"
                }`}
              >
                <CategoryIcon name={category.iconName} className="h-3.5 w-3.5 shrink-0" />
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

      {/* Compact Desktop / Tablet Filter Toolbar */}
      <div className="hidden items-center justify-between gap-3 rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] px-4 py-3 shadow-[var(--shadow-card)] md:flex">
        {/* Left: Featured / Latest + Count */}
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Quick view order"
            className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--surface)] p-1"
          >
            <button
              type="button"
              onClick={() => onChange({ ...filters, sort: "featured" })}
              className={`inline-flex min-h-8 items-center rounded-full px-3.5 text-xs font-medium transition-colors ${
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
              className={`inline-flex min-h-8 items-center rounded-full px-3.5 text-xs font-medium transition-colors ${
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
            {totalResults === 1 ? "edition" : "editions"}
          </span>
        </div>

        {/* Right: Technology, Price Tier, Sort & Reset */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div>
            <label htmlFor="tech-filter" className="sr-only">
              Filter by technology
            </label>
            <select
              id="tech-filter"
              value={filters.technology}
              onChange={(e) => onChange({ ...filters, technology: e.target.value })}
              className="h-10 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 text-xs font-medium text-[var(--foreground)] transition-colors focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none"
            >
              <option value="all">All Technologies</option>
              {technologies.map((tech) => (
                <option key={tech} value={tech}>
                  {tech}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="pricing-filter" className="sr-only">
              Filter by pricing tier
            </label>
            <select
              id="pricing-filter"
              value={filters.pricing}
              onChange={(e) =>
                onChange({ ...filters, pricing: e.target.value as PricingTier | "all" })
              }
              className="h-10 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 text-xs font-medium text-[var(--foreground)] transition-colors focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none"
            >
              {PRICING_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sort-filter" className="sr-only">
              Sort websites
            </label>
            <select
              id="sort-filter"
              value={filters.sort}
              onChange={(e) =>
                onChange({ ...filters, sort: e.target.value as CatalogSortOption })
              }
              className="h-10 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 text-xs font-medium text-[var(--foreground)] transition-colors focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Sort: {opt.label}
                </option>
              ))}
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 text-xs font-medium text-[var(--accent-strong)] transition-colors hover:border-[var(--border-accent)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Compact Toolbar + Slide-Over Trigger */}
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--border)] bg-[var(--background-elevated)] p-2.5 shadow-[var(--shadow-card)] md:hidden">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onChange({ ...filters, sort: "featured" })}
            className={`inline-flex min-h-9 items-center rounded-full px-3 text-xs font-medium transition-colors ${
              filters.sort === "featured"
                ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                : "bg-[var(--surface)] text-[var(--muted)]"
            }`}
          >
            Featured
          </button>
          <button
            type="button"
            onClick={() => onChange({ ...filters, sort: "newest" })}
            className={`inline-flex min-h-9 items-center rounded-full px-3 text-xs font-medium transition-colors ${
              filters.sort === "newest"
                ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                : "bg-[var(--surface)] text-[var(--muted)]"
            }`}
          >
            Latest
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] text-[var(--muted)]">
            {totalResults} {totalResults === 1 ? "site" : "sites"}
          </span>
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            aria-expanded={mobileDrawerOpen}
            aria-label="Open catalog filters"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--accent)]"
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
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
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
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)]"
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
                        onClick={() => onChange({ ...filters, query: "" })}
                        aria-label="Clear search"
                        className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[var(--muted)]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </form>

                {/* Technology */}
                <div>
                  <label
                    htmlFor="mobile-tech-filter"
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]"
                  >
                    Technology
                  </label>
                  <select
                    id="mobile-tech-filter"
                    value={filters.technology}
                    onChange={(e) =>
                      onChange({ ...filters, technology: e.target.value })
                    }
                    className="h-11 w-full rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 text-sm text-[var(--foreground)] focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none"
                  >
                    <option value="all">All Technologies</option>
                    {technologies.map((tech) => (
                      <option key={tech} value={tech}>
                        {tech}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Price Tier */}
                <div>
                  <label
                    htmlFor="mobile-pricing-filter"
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]"
                  >
                    Price Tier
                  </label>
                  <select
                    id="mobile-pricing-filter"
                    value={filters.pricing}
                    onChange={(e) =>
                      onChange({
                        ...filters,
                        pricing: e.target.value as PricingTier | "all",
                      })
                    }
                    className="h-11 w-full rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 text-sm text-[var(--foreground)] focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none"
                  >
                    {PRICING_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Sort */}
                <div>
                  <label
                    htmlFor="mobile-sort-filter"
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]"
                  >
                    Sort Order
                  </label>
                  <select
                    id="mobile-sort-filter"
                    value={filters.sort}
                    onChange={(e) =>
                      onChange({
                        ...filters,
                        sort: e.target.value as CatalogSortOption,
                      })
                    }
                    className="h-11 w-full rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 text-sm text-[var(--foreground)] focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none"
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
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
