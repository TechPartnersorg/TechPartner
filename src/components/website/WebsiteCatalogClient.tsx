"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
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
import type { CategorySlug, PricingTier } from "@/types/studio";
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

export function WebsiteCatalogClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const heroRef = useRef<HTMLElement>(null);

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

  const selectedCategory = useMemo(
    () => (filters.category !== "all" ? getCategoryBySlug(filters.category) : undefined),
    [filters.category]
  );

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
                Explore curated Next.js editions by industry, stack, or package tier —
                ready for custom branding or immediate launch.
              </p>
            </Reveal>

            {/* Hero Search Bar */}
            <Reveal yOffset={18} delay={0.16} className="mx-auto mt-6 max-w-2xl">
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-4 h-4 w-4 text-[var(--muted)]" />
                <input
                  type="search"
                  value={filters.query}
                  onChange={(e) =>
                    updateFilters({ ...filters, query: e.target.value })
                  }
                  placeholder="Search websites, industries, or tech stack..."
                  aria-label="Search websites"
                  className="h-12 w-full rounded-full border border-[var(--border-strong)] bg-[var(--background-elevated)] pl-11 pr-28 text-base text-[var(--foreground)] shadow-[var(--shadow-card)] placeholder:text-[var(--muted)] transition-all duration-300 focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none sm:h-13 sm:text-sm"
                />

                <div className="absolute right-2 flex items-center gap-1.5">
                  {filters.query && (
                    <button
                      type="button"
                      onClick={() => updateFilters({ ...filters, query: "" })}
                      aria-label="Clear search query"
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--muted)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--foreground)]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                  <span className="hidden rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-mono text-[11px] text-[var(--muted)] sm:inline-flex">
                    {filteredWebsites.length}{" "}
                    {filteredWebsites.length === 1 ? "result" : "results"}
                  </span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
        <GsapGlowLine className="relative z-10" />
      </section>

      {/* Marketplace Catalog Workspace */}
      <section className="studio-container py-7 sm:py-10 lg:py-12">
        <div className="space-y-8">
          <WebsiteFilters
            filters={filters}
            technologies={technologies}
            categoryCounts={categoryCounts}
            totalResults={filteredWebsites.length}
            onChange={updateFilters}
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
