"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { getCategoryBySlug } from "@/data/categories";
import { WEBSITES } from "@/data/websites";
import {
  type CatalogFilterState,
  type CatalogSortOption,
  filterAndSortWebsites,
  getAllTechnologies,
  getCategoryCounts,
} from "@/lib/catalog";
import { getGsap, prefersReducedMotion } from "@/lib/gsap";
import type { CategorySlug, PricingTier, Website, WebsiteCategory } from "@/types/studio";
import { GsapGlowLine } from "@/components/animations/GsapGlowLine";
import { Reveal } from "@/components/animations/Reveal";
import { TextReveal } from "@/components/animations/TextReveal";
import { Badge } from "@/components/ui/Badge";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { WEBSITE_CATEGORIES } from "@/data/categories";
import { PackageOptionCards } from "@/components/website/PackageOptionCards";
import { WebsiteFilters } from "@/components/website/WebsiteFilters";
import { WebsiteGrid } from "@/components/website/WebsiteGrid";

const VALID_PRICING = new Set(["under-15k", "15k-25k", "above-25k", "custom"]);
const VALID_SORT = new Set(["featured", "newest", "price-asc", "price-desc"]);
const SEARCH_DEBOUNCE_MS = 220;

type WebsiteCatalogClientProps = {
  initialWebsites?: Website[];
  initialCategories?: WebsiteCategory[];
};

export function WebsiteCatalogClient({
  initialWebsites = WEBSITES,
  initialCategories,
}: WebsiteCatalogClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const heroRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const urlQuery = searchParams.get("q") || "";
  const [searchInput, setSearchInput] = useState(urlQuery);
  const lastCommittedQueryRef = useRef(urlQuery);

  // Synchronize external URL query changes (Reset button, browser back/forward)
  useEffect(() => {
    if (urlQuery !== lastCommittedQueryRef.current) {
      lastCommittedQueryRef.current = urlQuery;
      setSearchInput(urlQuery);
    }
  }, [urlQuery]);

  // Focus search input cleanly when requested without jarring scroll jumps
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      (window.location.hash === "#catalog-search" ||
        searchParams.get("search") === "1")
    ) {
      searchInputRef.current?.focus({ preventScroll: true });
    }
  }, [searchParams]);

  useEffect(() => {
    const el = heroRef.current;
    if (!el || prefersReducedMotion()) return;

    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      gsap.to(".catalog-hero-grid", {
        yPercent: 18,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom top",
          scrub: 0.65,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  const urlFilters: CatalogFilterState = useMemo(() => {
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
      query: searchInput,
      category,
      technology: searchParams.get("tech") || "all",
      pricing,
      sort,
    };
  }, [searchInput, searchParams]);

  const technologies = useMemo(
    () => getAllTechnologies(initialWebsites),
    [initialWebsites]
  );
  const categoryCounts = useMemo(
    () => getCategoryCounts(initialWebsites),
    [initialWebsites]
  );

  const filteredWebsites = useMemo(
    () => filterAndSortWebsites(initialWebsites, urlFilters),
    [initialWebsites, urlFilters]
  );

  const commitFiltersToUrl = useCallback(
    (next: CatalogFilterState) => {
      const trimmedQuery = next.query.trim();
      lastCommittedQueryRef.current = trimmedQuery;

      const params = new URLSearchParams();
      if (trimmedQuery) params.set("q", trimmedQuery);
      if (next.category !== "all") params.set("category", next.category);
      if (next.technology !== "all") params.set("tech", next.technology);
      if (next.pricing !== "all") params.set("pricing", next.pricing);
      if (next.sort !== "featured") params.set("sort", next.sort);

      const queryString = params.toString();
      const target = queryString ? `${pathname}?${queryString}` : pathname;
      const current = searchParams.toString()
        ? `${pathname}?${searchParams.toString()}`
        : pathname;

      if (target !== current) {
        router.replace(target, { scroll: false });
      }
    },
    [pathname, router, searchParams]
  );

  // Debounce URL updates while keeping immediate local input & instant filtering
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === lastCommittedQueryRef.current) return;

    const timer = window.setTimeout(() => {
      commitFiltersToUrl({ ...urlFilters, query: searchInput });
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [commitFiltersToUrl, searchInput, urlFilters]);

  const updateFilters = useCallback(
    (next: CatalogFilterState) => {
      if (next.query !== searchInput) {
        setSearchInput(next.query);
      }
      commitFiltersToUrl(next);
    },
    [commitFiltersToUrl, searchInput]
  );

  const handleSearchInputChange = useCallback((nextQuery: string) => {
    setSearchInput(nextQuery);
  }, []);

  const handleSearchSubmit = useCallback(
    (event?: React.FormEvent<HTMLFormElement>) => {
      event?.preventDefault();
      commitFiltersToUrl({ ...urlFilters, query: searchInput });
    },
    [commitFiltersToUrl, searchInput, urlFilters]
  );

  const clearSearch = useCallback(() => {
    setSearchInput("");
    commitFiltersToUrl({ ...urlFilters, query: "" });
    searchInputRef.current?.focus();
  }, [commitFiltersToUrl, urlFilters]);

  const resetFilters = useCallback(() => {
    lastCommittedQueryRef.current = "";
    setSearchInput("");
    router.replace(pathname, { scroll: false });
  }, [pathname, router]);

  const hasActiveFilters =
    searchInput.trim() !== "" ||
    urlFilters.category !== "all" ||
    urlFilters.technology !== "all" ||
    urlFilters.pricing !== "all" ||
    urlFilters.sort !== "featured";

  const categories = initialCategories ?? WEBSITE_CATEGORIES;
  const activeWebsiteCount = useMemo(
    () => initialWebsites.filter((site) => site.isActive !== false).length,
    [initialWebsites]
  );

  const selectedCategory = useMemo(() => {
    if (urlFilters.category === "all") return undefined;
    return (
      categories.find((c) => c.slug === urlFilters.category) ??
      getCategoryBySlug(urlFilters.category)
    );
  }, [categories, urlFilters.category]);

  return (
    <>
      {/* Compact Asymmetric Showroom Header with Integrated Search */}
      <section
        ref={heroRef}
        className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--surface)]/35"
      >
        <div
          aria-hidden="true"
          className="catalog-hero-grid studio-grid-bg pointer-events-none absolute inset-0 opacity-20"
        />

        <div className="studio-container relative py-5 sm:py-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
            <div className="max-w-2xl">
              <Reveal direction="scale" yOffset={10}>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="accent">Digital Showroom Catalog</Badge>
                  <span className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--background-elevated)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--muted)]">
                    {activeWebsiteCount} Live{" "}
                    {activeWebsiteCount === 1 ? "Project" : "Projects"} ·{" "}
                    {categories.length} Industries
                  </span>
                </div>
              </Reveal>
              <TextReveal triggerOnScroll={false} delay={0.04}>
                <h1 className="mt-2.5 text-2xl font-semibold tracking-tight text-[var(--foreground)] sm:text-[1.8rem] lg:text-[2.1rem] lg:leading-[1.14]">
                  Ready-made websites built for{" "}
                  <span className="font-semibold metallic-accent-text">
                    immediate polish.
                  </span>
                </h1>
              </TextReveal>
              <Reveal yOffset={10} delay={0.08}>
                <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-[var(--muted)] sm:text-sm">
                  Explore curated editions by industry, stack, or package tier — ready for
                  custom branding, additional features, or immediate launch.
                </p>
              </Reveal>
            </div>

            {/* Inline Compact Search Bar */}
            <Reveal
              yOffset={12}
              delay={0.1}
              className="w-full shrink-0 lg:max-w-[26rem] xl:max-w-[28rem]"
            >
              <form
                id="catalog-search"
                role="search"
                onSubmit={handleSearchSubmit}
                className="relative flex items-center"
              >
                <button
                  type="submit"
                  aria-label="Run website search"
                  className="absolute left-3 flex h-8 w-8 items-center justify-center rounded-full text-[var(--muted)] transition-colors hover:text-[var(--accent-strong)]"
                >
                  <Search className="h-4 w-4" />
                </button>
                <input
                  ref={searchInputRef}
                  id="catalog-search-input"
                  type="search"
                  value={searchInput}
                  onChange={(e) => handleSearchInputChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape" && searchInput) {
                      e.preventDefault();
                      clearSearch();
                    }
                  }}
                  placeholder="Search sites, industries, or tech stack..."
                  aria-label="Search websites"
                  autoComplete="off"
                  className="h-11 w-full rounded-full border border-[var(--border-strong)] bg-[var(--background-elevated)] pl-10 pr-28 text-sm text-[var(--foreground)] shadow-[var(--shadow-card)] placeholder:text-[var(--muted)] transition-all duration-200 focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
                />

                <div className="absolute right-1.5 flex items-center gap-1">
                  {searchInput && (
                    <button
                      type="button"
                      onClick={clearSearch}
                      aria-label="Clear search query"
                      className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--muted)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--foreground)]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <span
                    aria-live="polite"
                    className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[11px] ${
                      hasActiveFilters
                        ? "border-[var(--border-accent)] bg-[var(--accent-soft)] text-[var(--accent-strong)]"
                        : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]"
                    }`}
                  >
                    {filteredWebsites.length}{" "}
                    {filteredWebsites.length === 1 ? "site" : "sites"}
                  </span>
                </div>
              </form>
            </Reveal>
          </div>
        </div>
        <GsapGlowLine className="relative z-10" />
      </section>

      {/* Marketplace Catalog Workspace */}
      <section className="studio-container pb-10 pt-5 sm:pb-12 sm:pt-6 lg:pb-14">
        <div className="space-y-5">
          <WebsiteFilters
            filters={urlFilters}
            categories={categories}
            technologies={technologies}
            categoryCounts={categoryCounts}
            totalResults={filteredWebsites.length}
            totalCatalogCount={activeWebsiteCount}
            onChange={updateFilters}
            onSearchInputChange={handleSearchInputChange}
            onSearchSubmit={handleSearchSubmit}
            onReset={resetFilters}
          />

          {selectedCategory && (
            <Reveal>
              <section className="space-y-4 rounded-[1.35rem] border border-[var(--border)] bg-[var(--surface)]/35 p-4 sm:rounded-[1.5rem] sm:p-6">
                <div className="flex flex-col justify-between gap-3.5 lg:flex-row lg:items-end">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-soft)] text-[var(--accent-strong)]">
                        <CategoryIcon name={selectedCategory.iconName} className="h-4 w-4" />
                      </span>
                      <Badge variant="accent">{selectedCategory.name} Packages</Badge>
                    </div>
                    <h2 className="mt-3 text-xl font-semibold tracking-tight text-[var(--foreground)] sm:text-2xl">
                      {selectedCategory.name} Website Development Packages
                    </h2>
                    <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-[var(--muted)] sm:text-sm">
                      {selectedCategory.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 lg:max-w-md lg:justify-end">
                    {selectedCategory.services.map((service) => (
                      <span
                        key={service}
                        className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--background-elevated)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--foreground-secondary)]"
                      >
                        {service}
                      </span>
                    ))}
                  </div>
                </div>

                <PackageOptionCards
                  packages={selectedCategory.packages}
                  buildInquiryHref={(pkg) =>
                    `/contact?category=${selectedCategory.slug}&package=${encodeURIComponent(pkg.name)}`
                  }
                />
              </section>
            </Reveal>
          )}

          <WebsiteGrid
            websites={filteredWebsites}
            onResetFilters={resetFilters}
            hasActiveFilters={hasActiveFilters}
          />
        </div>
      </section>
    </>
  );
}
