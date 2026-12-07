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
        yPercent: 22,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom top",
          scrub: 0.65,
        },
      });
      gsap.to(".catalog-hero-orb", {
        y: 36,
        scale: 1.12,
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

  const selectedCategory = useMemo(() => {
    if (urlFilters.category === "all") return undefined;
    if (initialCategories) {
      return initialCategories.find((c) => c.slug === urlFilters.category);
    }
    return getCategoryBySlug(urlFilters.category);
  }, [initialCategories, urlFilters.category]);

  return (
    <>
      {/* Compact Marketplace Hero with Integrated Search */}
      <section
        ref={heroRef}
        className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--surface)]/35"
      >
        <div
          aria-hidden="true"
          className="catalog-hero-grid studio-grid-bg pointer-events-none absolute inset-0 opacity-25"
        />
        <div
          aria-hidden="true"
          className="catalog-hero-orb pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[var(--glow-platinum)] opacity-45 blur-3xl"
        />

        <div className="studio-container relative py-8 sm:py-10 lg:py-12">
          <div className="mx-auto max-w-3xl text-center">
            <Reveal direction="scale" yOffset={12}>
              <Badge variant="accent">Digital Showroom Catalog</Badge>
            </Reveal>
            <TextReveal triggerOnScroll={false} delay={0.06}>
              <h1 className="studio-page-title mt-4 font-semibold text-[var(--foreground)]">
                Ready-made websites built for{" "}
                <span className="font-semibold metallic-accent-text">
                  immediate polish.
                </span>
              </h1>
            </TextReveal>
            <Reveal yOffset={16} delay={0.12}>
              <p className="studio-lead-text mx-auto mt-3 max-w-2xl text-[var(--muted)]">
                Explore curated editions by industry, stack, or package tier — ready for
                custom branding, additional features, or immediate launch.
              </p>
            </Reveal>

            {/* Hero Search Bar — Preserves Exact Pill Silhouette with Form Submit & Debounced Sync */}
            <Reveal yOffset={18} delay={0.16} className="mx-auto mt-6 max-w-2xl">
              <form
                id="catalog-search"
                role="search"
                onSubmit={handleSearchSubmit}
                className="relative flex items-center"
              >
                <button
                  type="submit"
                  aria-label="Run website search"
                  className="absolute left-3.5 flex h-8 w-8 items-center justify-center rounded-full text-[var(--muted)] transition-colors hover:text-[var(--accent-strong)]"
                >
                  <Search className="h-4 w-4" />
                </button>
                <input
                  ref={searchInputRef}
                  id="catalog-search-input"
                  type="search"
                  value={searchInput}
                  onChange={(e) => handleSearchInputChange(e.target.value)}
                  placeholder="Search websites, industries, or tech stack..."
                  aria-label="Search websites"
                  autoComplete="off"
                  className="h-12 w-full rounded-full border border-[var(--border-strong)] bg-[var(--background-elevated)] pl-12 pr-28 text-base text-[var(--foreground)] shadow-[var(--shadow-card)] placeholder:text-[var(--muted)] transition-all duration-300 focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none sm:h-13 sm:text-sm [&::-webkit-search-cancel-button]:hidden"
                />

                <div className="absolute right-2 flex items-center gap-1.5">
                  {searchInput && (
                    <button
                      type="button"
                      onClick={clearSearch}
                      aria-label="Clear search query"
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--muted)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--foreground)]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                  <span
                    aria-live="polite"
                    className="hidden rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-mono text-[11px] text-[var(--muted)] sm:inline-flex"
                  >
                    {filteredWebsites.length}{" "}
                    {filteredWebsites.length === 1 ? "result" : "results"}
                  </span>
                </div>
              </form>
            </Reveal>
          </div>
        </div>
        <GsapGlowLine className="relative z-10" />
      </section>

      {/* Marketplace Catalog Workspace */}
      <section className="studio-container py-7 sm:py-10 lg:py-12">
        <div className="space-y-8">
          <WebsiteFilters
            filters={urlFilters}
            technologies={technologies}
            categoryCounts={categoryCounts}
            totalResults={filteredWebsites.length}
            onChange={updateFilters}
            onSearchInputChange={handleSearchInputChange}
            onSearchSubmit={handleSearchSubmit}
            onReset={resetFilters}
          />

          {selectedCategory && (
            <Reveal>
              <section className="space-y-6 rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface)]/35 p-5 sm:rounded-[1.75rem] sm:p-7 lg:p-8">
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-soft)] text-[var(--accent-strong)]">
                        <CategoryIcon name={selectedCategory.iconName} className="h-4 w-4" />
                      </span>
                      <Badge variant="accent">{selectedCategory.name} Packages</Badge>
                    </div>
                    <h2 className="mt-4 text-2xl font-semibold tracking-tight text-[var(--foreground)]">
                      {selectedCategory.name} Website Development Packages
                    </h2>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
                      {selectedCategory.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 lg:max-w-md lg:justify-end">
                    {selectedCategory.services.map((service) => (
                      <span
                        key={service}
                        className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--background-elevated)] px-3 py-1 text-[11px] font-medium text-[var(--foreground-secondary)]"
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
