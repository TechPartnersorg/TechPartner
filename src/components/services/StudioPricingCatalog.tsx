"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Check,
  Minus,
  Plus,
  RotateCcw,
  Tag,
} from "lucide-react";
import {
  DEFAULT_CONFIGURABLE_FEATURES,
  DEFAULT_DISCOUNTS,
  DEFAULT_MAINTENANCE_PLANS,
  DEFAULT_PRICING_RULES,
  DEVELOPMENT_MODELS,
} from "@/data/catalog";
import { WEBSITE_CATEGORIES } from "@/data/categories";
import {
  OPTIONAL_STACK_SUGGESTIONS,
  TECHNOLOGY_DOMAINS,
  TECHNOLOGY_SELECTION_PRINCIPLE,
} from "@/data/technologies";
import { calculateAuthoritativeQuote } from "@/lib/pricing-engine";
import { formatINR } from "@/lib/format";
import type {
  CategorySlug,
  ConfigurableFeature,
  FeatureCategory,
  MaintenanceBillingCycle,
  MaintenancePlanConfig,
  PackageOption,
  PackageTier,
  PageComplexity,
  PriceBreakdown,
  PricingRulesConfig,
  WebsiteCategory,
} from "@/types/studio";
import { GsapGlowLine } from "@/components/animations/GsapGlowLine";
import { GsapInteractiveCard } from "@/components/animations/GsapInteractiveCard";
import { GsapStaggerGrid } from "@/components/animations/GsapStaggerGrid";
import { Reveal } from "@/components/animations/Reveal";
import { TextReveal } from "@/components/animations/TextReveal";
import { DynamicQuoteBreakdown } from "@/components/pricing/DynamicQuoteBreakdown";
import { Badge } from "@/components/ui/Badge";
import { StudioButton } from "@/components/ui/Button";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { PackageOptionCards } from "@/components/website/PackageOptionCards";
import { TechnologyBadge } from "@/components/website/TechnologyBadge";

const TIER_INDEX: Record<PackageTier, number> = {
  basic: 0,
  professional: 1,
  premium: 2,
};
const TIER_FROM_INDEX: PackageTier[] = ["basic", "professional", "premium"];

type StudioPricingCatalogProps = {
  initialCategories?: WebsiteCategory[];
  initialFeatures?: ConfigurableFeature[];
  initialMaintenancePlans?: MaintenancePlanConfig[];
  initialRules?: PricingRulesConfig;
};

const FEATURE_GROUPS: Array<{ id: FeatureCategory; label: string }> = [
  { id: "business", label: "Business Features" },
  { id: "integration", label: "Integrations" },
  { id: "technical", label: "Technical Features" },
  { id: "content", label: "Content" },
];

export function StudioPricingCatalog({
  initialCategories = WEBSITE_CATEGORIES,
  initialFeatures = DEFAULT_CONFIGURABLE_FEATURES,
  initialMaintenancePlans = DEFAULT_MAINTENANCE_PLANS,
  initialRules = DEFAULT_PRICING_RULES,
}: StudioPricingCatalogProps) {
  const router = useRouter();

  const [selectedSlug, setSelectedSlug] = useState<CategorySlug>("business");
  const [selectedTier, setSelectedTier] = useState<PackageTier>("professional");
  const [useCustomBase, setUseCustomBase] = useState<boolean>(true);
  const [requestedPages, setRequestedPages] = useState<number>(
    initialRules.customIncludedPages
  );
  const [pageComplexity, setPageComplexity] = useState<PageComplexity>("standard");
  const [customSectionsCount, setCustomSectionsCount] = useState<number>(0);
  const [selectedFeatureSlugs, setSelectedFeatureSlugs] = useState<string[]>([]);
  const [activeFeatureGroup, setActiveFeatureGroup] =
    useState<FeatureCategory>("business");
  const [selectedMaintenanceId, setSelectedMaintenanceId] = useState<string>("");
  const [maintCycleTab, setMaintCycleTab] =
    useState<MaintenanceBillingCycle>("monthly");
  const [discountCode, setDiscountCode] = useState<string>("");
  const [techPreferences, setTechPreferences] = useState<string[]>([]);
  const [requirementsNote, setRequirementsNote] = useState<string>("");
  const [customerName, setCustomerName] = useState<string>("");
  const [customerEmail, setCustomerEmail] = useState<string>("");
  const [savingQuote, setSavingQuote] = useState<boolean>(false);

  const selectedCategory = useMemo(
    () =>
      initialCategories.find((cat) => cat.slug === selectedSlug) ??
      initialCategories[0],
    [initialCategories, selectedSlug]
  );

  const selectedPackage =
    selectedCategory.packages[TIER_INDEX[selectedTier]] ??
    selectedCategory.packages[0];

  const activePackageId = useCustomBase ? "custom-base" : selectedPackage.id;

  const fallbackBreakdown = useMemo(() => {
    try {
      return calculateAuthoritativeQuote(
        {
          projectMode: "custom",
          categorySlug: selectedCategory.slug,
          packageId: activePackageId,
          requestedPages,
          pageComplexity,
          customSectionsCount,
          selectedFeatureSlugs,
          maintenancePlanId: selectedMaintenanceId || null,
          discountCode: discountCode || null,
        },
        {
          rules: initialRules,
          features: initialFeatures,
          maintenancePlans: initialMaintenancePlans,
          discounts: DEFAULT_DISCOUNTS,
          websites: [],
          categoryPackages: initialCategories.flatMap((c) => c.packages),
        },
        { strict: false }
      );
    } catch {
      return null;
    }
  }, [
    activePackageId,
    customSectionsCount,
    discountCode,
    initialCategories,
    initialFeatures,
    initialMaintenancePlans,
    initialRules,
    pageComplexity,
    requestedPages,
    selectedCategory.slug,
    selectedFeatureSlugs,
    selectedMaintenanceId,
  ]);

  const [serverBreakdown, setServerBreakdown] = useState<PriceBreakdown | null>(
    fallbackBreakdown
  );
  const [calcLoading, setCalcLoading] = useState(false);
  const [calcError, setCalcError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const timer = window.setTimeout(async () => {
      setCalcLoading(true);
      setCalcError(null);
      try {
        const res = await fetch("/api/pricing/calculate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            projectMode: "custom",
            categorySlug: selectedCategory.slug,
            packageId: activePackageId,
            requestedPages,
            pageComplexity,
            customSectionsCount,
            selectedFeatureSlugs,
            maintenancePlanId: selectedMaintenanceId || null,
            discountCode: discountCode.trim() || null,
          }),
        });
        const data = (await res.json()) as {
          breakdown?: PriceBreakdown;
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok || !data.breakdown) {
          setCalcError(data.error || "Unable to verify quotation.");
        } else {
          setServerBreakdown(data.breakdown);
        }
      } catch (err) {
        if (
          !cancelled &&
          !(err instanceof DOMException && err.name === "AbortError")
        ) {
          setCalcError("Unable to reach server pricing engine.");
        }
      } finally {
        if (!cancelled) setCalcLoading(false);
      }
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [
    activePackageId,
    customSectionsCount,
    discountCode,
    pageComplexity,
    requestedPages,
    selectedCategory.slug,
    selectedFeatureSlugs,
    selectedMaintenanceId,
  ]);

  const toggleFeature = (slug: string) => {
    setSelectedFeatureSlugs((prev) =>
      prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug]
    );
  };

  const toggleTechPref = (label: string) => {
    setTechPreferences((prev) =>
      prev.includes(label) ? prev.filter((t) => t !== label) : [...prev, label]
    );
  };

  const handleSelectCategoryPackage = (pkg: PackageOption) => {
    const idx = selectedCategory.packages.findIndex((p) => p.id === pkg.id);
    if (idx !== -1 && TIER_FROM_INDEX[idx]) {
      setSelectedTier(TIER_FROM_INDEX[idx]);
      setUseCustomBase(false);
      if (pkg.includedPages) setRequestedPages(pkg.includedPages);
    }
  };

  const handleSaveAndSendQuote = async () => {
    const params = new URLSearchParams();
    params.set("mode", "custom");
    params.set("category", selectedCategory.slug);
    params.set("packageId", activePackageId);
    params.set(
      "package",
      useCustomBase ? "Custom Website Base" : selectedPackage.name
    );
    params.set("pages", String(requestedPages));
    if (pageComplexity !== "standard") {
      params.set("complexity", pageComplexity);
    }
    if (customSectionsCount > 0) {
      params.set("sections", String(customSectionsCount));
    }
    if (selectedFeatureSlugs.length > 0) {
      params.set("addons", selectedFeatureSlugs.join(","));
    }
    if (selectedMaintenanceId) {
      params.set("maintenance", selectedMaintenanceId);
    }
    if (discountCode.trim()) {
      params.set("discount", discountCode.trim());
    }
    if (techPreferences.length > 0) {
      params.set("tech", techPreferences.join(","));
    }

    if (customerName.trim() && customerEmail.includes("@")) {
      setSavingQuote(true);
      try {
        const res = await fetch("/api/quotes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customerName: customerName.trim(),
            customerEmail: customerEmail.trim(),
            projectMode: "custom",
            categorySlug: selectedCategory.slug,
            packageId: activePackageId,
            requestedPages,
            pageComplexity,
            customSectionsCount,
            selectedFeatureSlugs,
            maintenancePlanId: selectedMaintenanceId || null,
            discountCode: discountCode.trim() || null,
            technologyPreferences: techPreferences,
            requirementsSummary:
              requirementsNote.trim() ||
              `Custom ${selectedCategory.name} project (${requestedPages} pages)`,
          }),
        });
        const data = (await res.json()) as {
          quotation?: { id?: string; quoteNumber?: string };
        };
        const refId = data.quotation?.quoteNumber || data.quotation?.id;
        if (res.ok && refId) {
          params.set("quotationId", refId);
        }
      } finally {
        setSavingQuote(false);
      }
    }

    router.push(`/contact?${params.toString()}`);
  };

  const includedInSelectedTier = new Set(
    useCustomBase ? [] : selectedPackage.includedFeatureSlugs ?? []
  );

  const visibleFeatures = initialFeatures.filter(
    (f) => f.isActive && f.category === activeFeatureGroup
  );

  const maintenancePlansForTab = initialMaintenancePlans.filter(
    (p) => p.billingCycle === maintCycleTab && p.isAvailable
  );

  return (
    <>
      {/* Requirement-Driven Technology & Architecture Section (Phase 2) */}
      <section className="relative border-t border-[var(--border)] bg-[var(--surface)]/25">
        <GsapGlowLine className="absolute left-0 right-0 top-0" />
        <div className="studio-container studio-section-y space-y-8">
          <div className="max-w-3xl">
            <Reveal direction="scale" yOffset={12}>
              <Badge variant="accent">Flexible Technology &amp; Stacks</Badge>
            </Reveal>
            <TextReveal delay={0.04}>
              <h2 className="studio-section-title mt-4 font-semibold text-[var(--foreground)]">
                Technology chosen around{" "}
                <span className="font-semibold metallic-accent-text">
                  your requirements.
                </span>
              </h2>
            </TextReveal>
            <Reveal yOffset={14} delay={0.1}>
              <p className="studio-lead-text mt-3 text-[var(--muted)]">
                {TECHNOLOGY_SELECTION_PRINCIPLE} Tell us what your website or platform
                needs to accomplish — we recommend the right language, framework, mobile,
                and database stack without locking you into a single preset.
              </p>
            </Reveal>
          </div>

          <GsapStaggerGrid className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4" stagger={0.06}>
            {TECHNOLOGY_DOMAINS.map((domain) => (
              <GsapInteractiveCard
                key={domain.id}
                tiltStrength={2.5}
                liftY={-4}
                className="group flex h-full flex-col justify-between rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)] p-5 transition-colors duration-300 hover:border-[var(--border-accent)] hover:bg-[var(--surface-card-hover)] hover:shadow-[var(--shadow-card)] sm:p-6"
              >
                <div className="relative z-20">
                  <h3 className="text-base font-semibold text-[var(--foreground)]">
                    {domain.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">
                    {domain.summary}
                  </p>
                </div>
                <div className="relative z-20 mt-4 flex flex-wrap gap-1.5 border-t border-[var(--border)] pt-3">
                  {domain.examples.map((ex) => (
                    <TechnologyBadge key={ex} label={ex} />
                  ))}
                </div>
              </GsapInteractiveCard>
            ))}
          </GsapStaggerGrid>
        </div>
      </section>

      {/* Ready-Made vs Custom Development */}
      <section
        id="development-models"
        className="relative border-t border-[var(--border)] bg-[var(--surface)]/35"
      >
        <GsapGlowLine className="absolute left-0 right-0 top-0" />
        <div className="studio-container studio-section-y">
          <div className="max-w-2xl">
            <Reveal direction="scale" yOffset={12}>
              <Badge variant="outline">Engagement Models</Badge>
            </Reveal>
            <TextReveal delay={0.04}>
              <h2 className="studio-section-title mt-4 font-semibold text-[var(--foreground)]">
                Ready-made customization or{" "}
                <span className="font-semibold metallic-accent-text">
                  custom engineering.
                </span>
              </h2>
            </TextReveal>
            <Reveal yOffset={14} delay={0.1}>
              <p className="studio-lead-text mt-3 text-[var(--muted)]">
                Choose between rapid adaptation of an existing studio edition or fully
                custom architecture configured around your exact page count, features, and
                integrations.
              </p>
            </Reveal>
          </div>

          <GsapStaggerGrid className="mt-10 grid gap-6 md:grid-cols-2" stagger={0.08}>
            {DEVELOPMENT_MODELS.map((model) => (
              <GsapInteractiveCard
                key={model.id}
                tiltStrength={2.5}
                liftY={-4}
                className={`group flex flex-col justify-between rounded-[1.5rem] border p-6 transition-colors duration-300 hover:shadow-[var(--shadow-card)] sm:rounded-[1.75rem] sm:p-8 ${
                  model.highlighted
                    ? "border-[var(--border-accent)] bg-gradient-to-b from-[var(--accent-soft)]/50 to-[var(--background-elevated)] shadow-[var(--shadow-card)]"
                    : "border-[var(--border)] bg-[var(--background-elevated)] hover:border-[var(--border-accent)] hover:bg-[var(--surface-card-hover)]"
                }`}
              >
                <div className="relative z-20">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xl font-semibold tracking-tight text-[var(--foreground)] transition-colors group-hover:text-[var(--accent-strong)]">
                      {model.name}
                    </h3>
                    <Badge variant={model.highlighted ? "accent" : "default"}>
                      {model.badge}
                    </Badge>
                  </div>

                  <p className="mt-4 border-b border-[var(--border)] pb-4 text-2xl font-semibold text-[var(--foreground)]">
                    {model.id === "custom"
                      ? `Starting ${formatINR(initialRules.customBasePrice)}`
                      : model.priceLabel}
                  </p>

                  <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
                    {model.summary}
                  </p>

                  <ul className="mt-5 space-y-2.5">
                    {model.highlights.map((line) => (
                      <li
                        key={line}
                        className="flex items-start gap-2.5 text-sm text-[var(--foreground-secondary)]"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-strong)]" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="relative z-20 mt-7">
                  <StudioButton
                    href={model.ctaHref}
                    variant={model.highlighted ? "accent" : "outline"}
                    size="lg"
                    className="w-full sm:w-auto"
                  >
                    <span>{model.ctaLabel}</span>
                    <span data-gsap-arrow className="inline-flex">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </StudioButton>
                </div>
              </GsapInteractiveCard>
            ))}
          </GsapStaggerGrid>
        </div>
      </section>

      {/* Dynamic Custom Website Configurator & 19-Category Pricing */}
      <section
        id="custom-configurator"
        className="relative border-t border-[var(--border)]"
      >
        <GsapGlowLine className="absolute left-0 right-0 top-0" />
        <div id="category-pricing" className="studio-container studio-section-y space-y-10">
          <div className="max-w-3xl">
            <Reveal direction="scale" yOffset={12}>
              <Badge variant="accent">Dynamic Project Configurator</Badge>
            </Reveal>
            <TextReveal delay={0.04}>
              <h2 className="studio-section-title mt-4 font-semibold text-[var(--foreground)]">
                Configure pages, features, and{" "}
                <span className="font-semibold metallic-accent-text">
                  server-verified pricing.
                </span>
              </h2>
            </TextReveal>
            <Reveal yOffset={14} delay={0.1}>
              <p className="studio-lead-text mt-3 text-[var(--muted)]">
                Start from our modular Custom Base ({formatINR(initialRules.customBasePrice)}{" "}
                including {initialRules.customIncludedPages} pages,{" "}
                {formatINR(initialRules.additionalPagePrice)}/extra page) or pick an
                industry package below. Every estimate is verified server-side.
              </p>
            </Reveal>
          </div>

          {/* 19 Industry Category Selector */}
          <div
            role="tablist"
            aria-label="Website categories"
            className="flex flex-wrap gap-2"
          >
            {initialCategories.map((category) => {
              const isSelected = category.slug === selectedCategory.slug;
              return (
                <button
                  key={category.slug}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedSlug(category.slug)}
                  className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition-all ${
                    isSelected
                      ? "border-[var(--border-accent)] bg-[var(--accent)] text-[var(--accent-foreground)] shadow-sm"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--foreground-secondary)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <span>{category.name}</span>
                  <span
                    className={`font-mono text-[10px] ${
                      isSelected ? "opacity-85" : "text-[var(--muted)]"
                    }`}
                  >
                    {formatINR(category.pricing.basic)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Category Package Explorer */}
          <div className="space-y-6 rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface)]/35 p-5 sm:rounded-[1.75rem] sm:p-7 lg:p-8">
            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
              <div>
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--border-accent)] bg-[var(--accent-soft)] text-[var(--accent-strong)]">
                    <CategoryIcon
                      name={selectedCategory.iconName}
                      className="h-5 w-5"
                    />
                  </span>
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent-strong)]">
                      Selected Category
                    </span>
                    <h3 className="text-2xl font-semibold tracking-tight text-[var(--foreground)]">
                      {selectedCategory.name}
                    </h3>
                  </div>
                </div>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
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
              selectedPackageId={useCustomBase ? undefined : selectedPackage.id}
              onSelectPackage={handleSelectCategoryPackage}
              buildInquiryHref={(pkg) =>
                `/contact?category=${selectedCategory.slug}&package=${encodeURIComponent(pkg.name)}`
              }
            />
          </div>

          {/* Full Custom Configurator Workspace */}
          <div id="addons" className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              {/* Step 1: Base Package & Pages */}
              <div className="rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-lg font-semibold text-[var(--foreground)]">
                    1. Base Configuration &amp; Pages
                  </h3>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setUseCustomBase(true);
                        setRequestedPages(initialRules.customIncludedPages);
                      }}
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                        useCustomBase
                          ? "border-[var(--border-accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                          : "border-[var(--border)] bg-[var(--surface)] text-[var(--foreground-secondary)]"
                      }`}
                    >
                      Custom Base ({formatINR(initialRules.customBasePrice)})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setUseCustomBase(false);
                        setRequestedPages(selectedPackage.includedPages ?? 4);
                      }}
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                        !useCustomBase
                          ? "border-[var(--border-accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                          : "border-[var(--border)] bg-[var(--surface)] text-[var(--foreground-secondary)]"
                      }`}
                    >
                      {selectedCategory.name} {selectedPackage.name} (
                      {selectedPackage.priceLabel})
                    </button>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 border-t border-[var(--border)] pt-5 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
                      Number of Pages
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label="Decrease pages"
                        onClick={() =>
                          setRequestedPages((p) => Math.max(1, p - 1))
                        }
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-10 text-center font-mono text-sm font-semibold text-[var(--foreground)]">
                        {requestedPages}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase pages"
                        onClick={() =>
                          setRequestedPages((p) => Math.min(100, p + 1))
                        }
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="custom-complexity"
                      className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]"
                    >
                      Page Complexity
                    </label>
                    <select
                      id="custom-complexity"
                      value={pageComplexity}
                      onChange={(e) =>
                        setPageComplexity(e.target.value as PageComplexity)
                      }
                      className="h-9 w-full rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--foreground)]"
                    >
                      <option value="standard">
                        Standard ({initialRules.complexityMultipliers.standard}×)
                      </option>
                      <option value="interactive">
                        Interactive (
                        {initialRules.complexityMultipliers.interactive}×)
                      </option>
                      <option value="complex_webapp">
                        Complex Web App (
                        {initialRules.complexityMultipliers.complex_webapp}×)
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
                      Custom Sections
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label="Decrease custom sections"
                        onClick={() =>
                          setCustomSectionsCount((c) => Math.max(0, c - 1))
                        }
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-10 text-center font-mono text-sm font-semibold text-[var(--foreground)]">
                        {customSectionsCount}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase custom sections"
                        onClick={() =>
                          setCustomSectionsCount((c) => Math.min(30, c + 1))
                        }
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 2: Business Features, Integrations & Technical Options */}
              <div className="rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-semibold text-[var(--foreground)]">
                      2. Features &amp; Integrations
                    </h3>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      Select required capabilities. Third-party API/subscription costs are
                      noted separately.
                    </p>
                  </div>

                  {selectedFeatureSlugs.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedFeatureSlugs([])}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-strong)] hover:underline"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Clear ({selectedFeatureSlugs.length})</span>
                    </button>
                  )}
                </div>

                {/* Category Tabs */}
                <div className="mt-4 flex flex-wrap gap-2 border-b border-[var(--border)] pb-3">
                  {FEATURE_GROUPS.map((group) => (
                    <button
                      key={group.id}
                      type="button"
                      onClick={() => setActiveFeatureGroup(group.id)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                        activeFeatureGroup === group.id
                          ? "border-[var(--border-accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                          : "border-[var(--border)] bg-[var(--surface)] text-[var(--foreground-secondary)]"
                      }`}
                    >
                      {group.label}
                    </button>
                  ))}
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {visibleFeatures.map((feat) => {
                    const isIncluded = includedInSelectedTier.has(feat.slug);
                    const isSelected = selectedFeatureSlugs.includes(feat.slug);
                    const isUnavailable = feat.availability === "coming_soon";

                    return (
                      <button
                        key={feat.id}
                        type="button"
                        disabled={isUnavailable}
                        onClick={() => toggleFeature(feat.slug)}
                        className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card)] ${
                          isIncluded
                            ? "border-[var(--border-accent)] bg-[var(--accent-soft)]/25"
                            : isSelected
                              ? "border-[var(--border-accent)] bg-[var(--accent-soft)]/45"
                              : "border-[var(--border)] bg-[var(--surface)]/65 hover:border-[var(--border-accent)] hover:bg-[var(--surface-card-hover)]"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className="block text-sm font-semibold text-[var(--foreground)]">
                              {feat.name}
                            </span>
                            <span className="mt-1 block text-xs leading-relaxed text-[var(--muted)]">
                              {feat.description}
                            </span>
                          </div>

                          <span
                            className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              isIncluded || isSelected
                                ? "border-[var(--border-accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                                : "border-[var(--border-strong)] text-transparent"
                            }`}
                          >
                            <Check className="h-3 w-3" strokeWidth={2.5} />
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5 text-[11px]">
                          <span className="font-mono font-semibold text-[var(--accent-strong)]">
                            {isIncluded
                              ? "Included · ₹0"
                              : feat.pricingModel === "custom_quote"
                                ? "Custom Quote"
                                : feat.pricingModel === "per_page"
                                  ? `${formatINR(feat.price)} / page`
                                  : feat.pricingModel === "monthly"
                                    ? `${formatINR(feat.price)} / mo`
                                    : feat.pricingModel === "annual"
                                      ? `${formatINR(feat.price)} / yr`
                                      : formatINR(feat.price)}
                          </span>
                          <span className="text-[var(--muted)]">
                            {feat.estimatedEffort}
                          </span>
                        </div>

                        {(feat.dependencies.length > 0 || feat.thirdPartyRequired) && (
                          <div className="mt-2 space-y-1 text-[10px] text-[var(--muted)]">
                            {feat.dependencies.length > 0 && (
                              <span className="block">
                                Works with: {feat.dependencies.join(", ")}
                              </span>
                            )}
                            {feat.thirdPartyRequired && (
                              <span className="block text-[var(--accent-strong)]">
                                Separate third-party fees may apply
                              </span>
                            )}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Maintenance Plan, Optional Technology & Promo */}
              <div className="rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)] p-5 sm:p-6 space-y-4">
                <h3 className="text-lg font-semibold text-[var(--foreground)]">
                  3. Maintenance, Stack Preferences &amp; Requirements
                </h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="custom-maint-select"
                      className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]"
                    >
                      Optional Maintenance Plan
                    </label>
                    <select
                      id="custom-maint-select"
                      value={selectedMaintenanceId}
                      onChange={(e) => setSelectedMaintenanceId(e.target.value)}
                      className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--foreground)]"
                    >
                      <option value="">No maintenance plan selected</option>
                      {initialMaintenancePlans.map((plan) => (
                        <option key={plan.id} value={plan.id}>
                          {plan.name} (
                          {plan.billingCycle === "custom"
                            ? "Custom Quote"
                            : `${plan.priceLabel}/${plan.billingCycle === "annual" ? "yr" : "mo"}`}
                          )
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="custom-discount-code"
                      className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]"
                    >
                      Promo Code (Optional)
                    </label>
                    <div className="relative flex items-center">
                      <Tag className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[var(--muted)]" />
                      <input
                        id="custom-discount-code"
                        type="text"
                        value={discountCode}
                        onChange={(e) => setDiscountCode(e.target.value)}
                        placeholder="Try LAUNCH10"
                        className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-9 pr-3 text-xs text-[var(--foreground)] placeholder:text-[var(--muted)]"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
                    Technology Preferences (Optional — explain goals first if unsure)
                  </span>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {OPTIONAL_STACK_SUGGESTIONS.map((tech) => {
                      const active = techPreferences.includes(tech);
                      return (
                        <button
                          key={tech}
                          type="button"
                          onClick={() => toggleTechPref(tech)}
                          className={`rounded-full border px-2.5 py-1 text-[11px] transition-colors ${
                            active
                              ? "border-[var(--border-accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                              : "border-[var(--border)] bg-[var(--surface)] text-[var(--foreground-secondary)]"
                          }`}
                        >
                          {tech}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="custom-req-notes"
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]"
                  >
                    Project Requirements Summary (Optional)
                  </label>
                  <textarea
                    id="custom-req-notes"
                    rows={2}
                    value={requirementsNote}
                    onChange={(e) => setRequirementsNote(e.target.value)}
                    placeholder="Briefly describe your goals, workflows, or target audience..."
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-xs text-[var(--foreground)] placeholder:text-[var(--muted)]"
                  />
                </div>
              </div>
            </div>

            {/* Live Authoritative Breakdown Sticky Column */}
            <div className="space-y-4 lg:col-span-5">
              <div className="lg:sticky lg:top-24 space-y-4">
                <DynamicQuoteBreakdown
                  breakdown={serverBreakdown}
                  loading={calcLoading}
                  error={calcError}
                />

                <div className="rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)] p-5 space-y-3">
                  <span className="block text-xs font-semibold text-[var(--foreground)]">
                    Save Quotation &amp; Proceed to Inquiry
                  </span>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your Name (optional)"
                      aria-label="Your Name"
                      className="h-10 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs text-[var(--foreground)]"
                    />
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="Email (optional)"
                      aria-label="Your Email"
                      className="h-10 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs text-[var(--foreground)]"
                    />
                  </div>
                  <StudioButton
                    type="button"
                    onClick={handleSaveAndSendQuote}
                    disabled={savingQuote}
                    variant="accent"
                    size="lg"
                    className="w-full"
                  >
                    <span>
                      {savingQuote
                        ? "Saving Quote Snapshot..."
                        : "Send Configured Estimate"}
                    </span>
                    <ArrowUpRight className="h-4 w-4" />
                  </StudioButton>
                </div>
              </div>
            </div>
          </div>

          {/* Complete 19-Category Pricing Matrix */}
          <div id="rate-matrix" className="space-y-4 pt-4">
            <div>
              <h3 className="text-xl font-semibold tracking-tight text-[var(--foreground)]">
                All 19 Website Categories — Complete Rate Card
              </h3>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Click any category row to inspect its tailored deliverables above.
              </p>
            </div>

            <div className="grid gap-3 md:hidden">
              {initialCategories.map((category) => {
                const isSelected = category.slug === selectedCategory.slug;
                return (
                  <button
                    key={category.slug}
                    type="button"
                    onClick={() => setSelectedSlug(category.slug)}
                    className={`w-full rounded-2xl border p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card)] ${
                      isSelected
                        ? "border-[var(--border-accent)] bg-[var(--accent-soft)]/45"
                        : "border-[var(--border)] bg-[var(--background-elevated)] hover:border-[var(--border-accent)] hover:bg-[var(--surface-card-hover)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--foreground)]">
                        {category.name}
                      </span>
                      <span className="font-mono text-[11px] text-[var(--accent-strong)]">
                        {isSelected ? "Selected" : "Inspect"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      {category.services.join(" · ")}
                    </p>
                    <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-[var(--border)] pt-3 text-xs">
                      <div>
                        <dt className="text-[10px] uppercase text-[var(--muted)]">
                          Basic
                        </dt>
                        <dd className="font-mono font-semibold text-[var(--foreground)]">
                          {formatINR(category.pricing.basic)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10px] uppercase text-[var(--muted)]">
                          Pro
                        </dt>
                        <dd className="font-mono font-semibold text-[var(--foreground)]">
                          {formatINR(category.pricing.professional)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10px] uppercase text-[var(--muted)]">
                          Premium
                        </dt>
                        <dd className="font-mono font-semibold text-[var(--foreground)]">
                          {formatINR(category.pricing.premium)}
                        </dd>
                      </div>
                    </dl>
                  </button>
                );
              })}
            </div>

            <div className="hidden overflow-hidden rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)] md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border)] bg-[var(--surface)]/65 text-xs uppercase tracking-[0.12em] text-[var(--muted)]">
                    <th className="px-5 py-4 font-semibold">Category</th>
                    <th className="px-5 py-4 font-semibold">Included Services</th>
                    <th className="px-5 py-4 text-right font-semibold">Basic</th>
                    <th className="px-5 py-4 text-right font-semibold">
                      Professional
                    </th>
                    <th className="px-5 py-4 text-right font-semibold">
                      Premium / Enterprise
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {initialCategories.map((category) => {
                    const isSelected = category.slug === selectedCategory.slug;
                    return (
                      <tr
                        key={category.slug}
                        onClick={() => setSelectedSlug(category.slug)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? "bg-[var(--accent-soft)]/45"
                            : "hover:bg-[var(--surface)]/55"
                        }`}
                      >
                        <td className="px-5 py-3.5 font-semibold text-[var(--foreground)]">
                          {category.name}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-[var(--muted)]">
                          {category.services.join(" · ")}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono font-medium text-[var(--foreground)]">
                          {formatINR(category.pricing.basic)}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono font-medium text-[var(--foreground)]">
                          {formatINR(category.pricing.professional)}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono font-semibold text-[var(--accent-strong)]">
                          {formatINR(category.pricing.premium)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Maintenance & Support Plans (Monthly, Annual & Custom — Phase 4) */}
      <section
        id="maintenance-plans"
        className="relative border-t border-[var(--border)]"
      >
        <GsapGlowLine className="absolute left-0 right-0 top-0" />
        <div className="studio-container studio-section-y">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <Reveal direction="scale" yOffset={12}>
                <Badge variant="outline">Project Maintenance &amp; Support</Badge>
              </Reveal>
              <TextReveal delay={0.04}>
                <h2 className="studio-section-title mt-4 font-semibold text-[var(--foreground)]">
                  Ongoing care plans,{" "}
                  <span className="font-semibold metallic-accent-text">
                    monthly, annual &amp; custom.
                  </span>
                </h2>
              </TextReveal>
              <Reveal yOffset={14} delay={0.1}>
                <p className="studio-lead-text mt-3 text-[var(--muted)]">
                  Maintenance plans are separate from one-time development costs, hosting,
                  domain renewals, and third-party API fees.
                </p>
              </Reveal>
            </div>

            <div className="inline-flex rounded-full border border-[var(--border)] bg-[var(--surface)] p-1">
              {(["monthly", "annual", "custom"] as MaintenanceBillingCycle[]).map(
                (cycle) => (
                  <button
                    key={cycle}
                    type="button"
                    onClick={() => setMaintCycleTab(cycle)}
                    className={`rounded-full px-4 py-2 text-xs font-medium capitalize transition-colors ${
                      maintCycleTab === cycle
                        ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                        : "text-[var(--muted)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    {cycle}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {maintenancePlansForTab.map((plan) => (
              <GsapInteractiveCard
                key={plan.id}
                as="article"
                tiltStrength={2.5}
                liftY={-4}
                className={`group flex h-full flex-col justify-between rounded-[1.5rem] border p-6 transition-colors duration-300 hover:shadow-[var(--shadow-card)] sm:rounded-[1.75rem] ${
                  plan.highlighted
                    ? "border-[var(--border-accent)] bg-gradient-to-b from-[var(--accent-soft)]/50 to-[var(--background-elevated)] shadow-[var(--shadow-card)]"
                    : "border-[var(--border)] bg-[var(--background-elevated)] hover:border-[var(--border-accent)] hover:bg-[var(--surface-card-hover)]"
                }`}
              >
                <div className="relative z-20">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-semibold text-[var(--foreground)] transition-colors group-hover:text-[var(--accent-strong)]">
                      {plan.name}
                    </h3>
                    {plan.highlighted && <Badge variant="accent">Recommended</Badge>}
                  </div>

                  <div className="mt-4 flex items-baseline gap-1.5 border-b border-[var(--border)] pb-4">
                    <span className="text-2xl font-semibold text-[var(--foreground)]">
                      {plan.priceLabel}
                    </span>
                    {plan.billingCycle !== "custom" && (
                      <span className="font-mono text-xs text-[var(--muted)]">
                        / {plan.billingCycle === "annual" ? "year" : "month"}
                      </span>
                    )}
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
                    {plan.description}
                  </p>

                  <dl className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)]/70 p-3 text-[11px]">
                    <div>
                      <dt className="text-[var(--muted)]">Support Hours</dt>
                      <dd className="font-semibold text-[var(--foreground)]">
                        {plan.includedSupportHours > 0
                          ? `${plan.includedSupportHours} hrs included`
                          : "Custom scope"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--muted)]">Response SLA</dt>
                      <dd className="font-semibold text-[var(--foreground)]">
                        {plan.responseTimeSla}
                      </dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-[var(--muted)]">Update Frequency</dt>
                      <dd className="font-semibold text-[var(--foreground)]">
                        {plan.updateFrequency}
                      </dd>
                    </div>
                  </dl>

                  <ul className="mt-4 space-y-2">
                    {plan.includedServices.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-xs text-[var(--foreground-secondary)]"
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-strong)]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 space-y-1 border-t border-[var(--border)] pt-3 text-[11px] text-[var(--muted)]">
                    <p>
                      <strong>Excluded:</strong> {plan.excludedServices.join("; ")}
                    </p>
                    <p>
                      <strong>Extra hours:</strong> {plan.additionalServiceRate}
                    </p>
                    <p>{plan.hostingDomainNote}</p>
                  </div>
                </div>

                <StudioButton
                  href={`/contact?projectType=${encodeURIComponent(
                    "Ongoing Maintenance & Support"
                  )}&package=${encodeURIComponent(plan.name)}&maintenance=${encodeURIComponent(plan.id)}`}
                  variant={plan.highlighted ? "accent" : "outline"}
                  size="md"
                  className="relative z-20 mt-6 w-full"
                >
                  <span>Choose {plan.name}</span>
                  <span data-gsap-arrow className="inline-flex">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </StudioButton>
              </GsapInteractiveCard>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
