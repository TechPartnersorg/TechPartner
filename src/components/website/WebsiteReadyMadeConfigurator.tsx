"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Minus,
  Plus,
  RotateCcw,
  Tag,
  X,
} from "lucide-react";
import { DEFAULT_DISCOUNTS, DEFAULT_PRICING_RULES } from "@/data/catalog";
import { OPTIONAL_STACK_SUGGESTIONS } from "@/data/technologies";
import { formatINR } from "@/lib/format";
import { calculateAuthoritativeQuote } from "@/lib/pricing-engine";
import type {
  ConfigurableFeature,
  FeatureCategory,
  MaintenancePlanConfig,
  PageComplexity,
  PriceBreakdown,
  PricingRulesConfig,
  Website,
} from "@/types/studio";
import { DynamicQuoteBreakdown } from "@/components/pricing/DynamicQuoteBreakdown";
import { Badge } from "@/components/ui/Badge";
import { StudioButton } from "@/components/ui/Button";

const FEATURE_GROUPS: { id: FeatureCategory; label: string }[] = [
  { id: "business", label: "Business" },
  { id: "integration", label: "Integrations" },
  { id: "technical", label: "Technical" },
  { id: "content", label: "Content" },
];

type WebsiteReadyMadeConfiguratorProps = {
  website: Website;
  features: ConfigurableFeature[];
  maintenancePlans: MaintenancePlanConfig[];
  rules?: PricingRulesConfig;
};

export function WebsiteReadyMadeConfigurator({
  website,
  features,
  maintenancePlans,
  rules = DEFAULT_PRICING_RULES,
}: WebsiteReadyMadeConfiguratorProps) {
  const router = useRouter();
  const baseIncludedPages = website.technicalInventory?.includedPages ?? 4;

  const [selectedPackageId, setSelectedPackageId] = useState<string>("");
  const [requestedPages, setRequestedPages] = useState<number>(baseIncludedPages);
  const [pageComplexity, setPageComplexity] = useState<PageComplexity>("standard");
  const [customSectionsCount, setCustomSectionsCount] = useState<number>(0);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [activeFeatureGroup, setActiveFeatureGroup] =
    useState<FeatureCategory>("business");
  const [maintenancePlanId, setMaintenancePlanId] = useState<string>("");
  const [discountCode, setDiscountCode] = useState<string>("");
  const [techPrefs, setTechPrefs] = useState<string[]>([]);
  const [showOptionalPrefs, setShowOptionalPrefs] = useState<boolean>(false);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [savingQuote, setSavingQuote] = useState(false);

  const includedSlugs = useMemo(() => {
    const set = new Set<string>();
    for (const inv of website.featureInventory ?? []) {
      if (inv.status === "included") set.add(inv.featureSlug);
    }
    const pkg = website.packages.find((p) => p.id === selectedPackageId);
    for (const slug of pkg?.includedFeatureSlugs ?? []) {
      set.add(slug);
    }
    return set;
  }, [selectedPackageId, website.featureInventory, website.packages]);

  const notApplicableSlugs = useMemo(() => {
    const set = new Set<string>();
    for (const inv of website.featureInventory ?? []) {
      if (inv.status === "not_applicable") set.add(inv.featureSlug);
    }
    return set;
  }, [website.featureInventory]);

  const overridePrices = useMemo(() => {
    const map = new Map<string, number>();
    for (const inv of website.featureInventory ?? []) {
      if (inv.status === "optional_upgrade" && inv.overridePrice != null) {
        map.set(inv.featureSlug, inv.overridePrice);
      }
    }
    return map;
  }, [website.featureInventory]);

  // Initial local breakdown fallback replaced immediately by authoritative API response
  const fallbackBreakdown = useMemo(() => {
    try {
      return calculateAuthoritativeQuote(
        {
          projectMode: "ready_made",
          websiteSlug: website.slug,
          packageId: selectedPackageId || null,
          requestedPages,
          pageComplexity,
          customSectionsCount,
          selectedFeatureSlugs: selectedFeatures,
          maintenancePlanId: maintenancePlanId || null,
          discountCode: discountCode || null,
        },
        {
          rules,
          features,
          maintenancePlans,
          discounts: DEFAULT_DISCOUNTS,
          websites: [website],
          categoryPackages: website.packages,
        },
        { strict: false }
      );
    } catch {
      return null;
    }
  }, [
    customSectionsCount,
    discountCode,
    features,
    maintenancePlanId,
    maintenancePlans,
    pageComplexity,
    requestedPages,
    rules,
    selectedFeatures,
    selectedPackageId,
    website,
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
            projectMode: "ready_made",
            websiteSlug: website.slug,
            packageId: selectedPackageId || null,
            requestedPages,
            pageComplexity,
            customSectionsCount,
            selectedFeatureSlugs: selectedFeatures,
            maintenancePlanId: maintenancePlanId || null,
            discountCode: discountCode.trim() || null,
          }),
        });
        const data = (await res.json()) as {
          breakdown?: PriceBreakdown;
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok || !data.breakdown) {
          setCalcError(data.error || "Unable to verify pricing configuration.");
        } else {
          setServerBreakdown(data.breakdown);
        }
      } catch (err) {
        if (!cancelled && !(err instanceof DOMException && err.name === "AbortError")) {
          setCalcError("Unable to reach server pricing calculator.");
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
    customSectionsCount,
    discountCode,
    maintenancePlanId,
    pageComplexity,
    requestedPages,
    selectedFeatures,
    selectedPackageId,
    website.slug,
  ]);

  const toggleFeature = (slug: string) => {
    if (includedSlugs.has(slug)) return;
    setSelectedFeatures((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const toggleTechPref = (label: string) => {
    setTechPrefs((prev) =>
      prev.includes(label) ? prev.filter((t) => t !== label) : [...prev, label]
    );
  };

  const handleSaveAndContinue = async () => {
    const params = new URLSearchParams();
    params.set("mode", "ready_made");
    params.set("website", website.slug);
    if (selectedPackageId) {
      params.set("packageId", selectedPackageId);
      const matchedPkg = website.packages.find((p) => p.id === selectedPackageId);
      if (matchedPkg) params.set("package", matchedPkg.name);
    }
    params.set("pages", String(requestedPages));
    if (pageComplexity !== "standard") {
      params.set("complexity", pageComplexity);
    }
    if (customSectionsCount > 0) {
      params.set("sections", String(customSectionsCount));
    }
    if (selectedFeatures.length > 0) {
      params.set("addons", selectedFeatures.join(","));
    }
    if (maintenancePlanId) params.set("maintenance", maintenancePlanId);
    if (discountCode.trim()) params.set("discount", discountCode.trim());
    if (techPrefs.length > 0) params.set("tech", techPrefs.join(","));

    if (customerName.trim() && customerEmail.includes("@")) {
      setSavingQuote(true);
      try {
        const res = await fetch("/api/quotes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customerName: customerName.trim(),
            customerEmail: customerEmail.trim(),
            projectMode: "ready_made",
            websiteSlug: website.slug,
            packageId: selectedPackageId || null,
            requestedPages,
            pageComplexity,
            customSectionsCount,
            selectedFeatureSlugs: selectedFeatures,
            maintenancePlanId: maintenancePlanId || null,
            discountCode: discountCode.trim() || null,
            technologyPreferences: techPrefs,
            requirementsSummary: `Configured ready-made edition: ${website.name}`,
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

  const availableFeatures = features.filter(
    (f) => f.isActive && !notApplicableSlugs.has(f.slug)
  );
  const selectedFeatureSet = new Set(selectedFeatures);
  const selectedFeatureObjects = availableFeatures.filter(
    (f) => selectedFeatureSet.has(f.slug) && !includedSlugs.has(f.slug)
  );
  const addableFeatures = availableFeatures.filter(
    (f) =>
      !includedSlugs.has(f.slug) &&
      !selectedFeatureSet.has(f.slug) &&
      f.availability !== "coming_soon"
  );
  const groupedFeatures = availableFeatures.filter(
    (f) => f.category === activeFeatureGroup
  );

  const formatFeatureRate = (feat: ConfigurableFeature, effectivePrice: number) =>
    feat.pricingModel === "custom_quote"
      ? "Quote"
      : feat.pricingModel === "per_page"
        ? `${formatINR(effectivePrice)}/pg`
        : feat.pricingModel === "monthly"
          ? `${formatINR(effectivePrice)}/mo`
          : feat.pricingModel === "annual"
            ? `${formatINR(effectivePrice)}/yr`
            : formatINR(effectivePrice);

  return (
    <div className="grid items-stretch gap-4 lg:grid-cols-12 lg:gap-5">
      <div className="flex flex-col gap-3.5 lg:col-span-7">
        {/* Edition Tier + Pages + Complexity */}
        <div className="rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[var(--foreground)] sm:text-base">
              1. Edition Package &amp; Page Scope
            </h3>
            <span className="font-mono text-[11px] text-[var(--muted)]">
              {baseIncludedPages} base pages included
            </span>
          </div>

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setSelectedPackageId("")}
              className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${
                selectedPackageId === ""
                  ? "border-[var(--border-accent)] bg-[var(--accent-soft)]/45"
                  : "border-[var(--border)] bg-[var(--surface)]/70 hover:border-[var(--border-strong)]"
              }`}
            >
              <span className="line-clamp-1 text-xs font-semibold text-[var(--foreground)]">
                Base Ready-Made Edition
              </span>
              <span className="mt-0.5 block font-mono text-[11px] text-[var(--accent-strong)]">
                {website.price !== null ? formatINR(website.price) : "Custom"}
              </span>
            </button>

            {website.packages.map((pkg) => (
              <button
                key={pkg.id}
                type="button"
                onClick={() => setSelectedPackageId(pkg.id)}
                className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${
                  selectedPackageId === pkg.id
                    ? "border-[var(--border-accent)] bg-[var(--accent-soft)]/45"
                    : "border-[var(--border)] bg-[var(--surface)]/70 hover:border-[var(--border-strong)]"
                }`}
              >
                <span className="line-clamp-1 text-xs font-semibold text-[var(--foreground)]">
                  {pkg.name}
                </span>
                <span className="mt-0.5 block font-mono text-[11px] text-[var(--accent-strong)]">
                  {pkg.priceLabel} · {pkg.includedPages ?? 4} pages
                </span>
              </button>
            ))}
          </div>

          <div className="mt-3.5 grid gap-3 border-t border-[var(--border)] pt-3.5 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
                Total Pages
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Decrease pages"
                  onClick={() => setRequestedPages((p) => Math.max(1, p - 1))}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] transition-colors hover:border-[var(--border-accent)]"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="min-w-8 text-center font-mono text-xs font-semibold text-[var(--foreground)]">
                  {requestedPages}
                </span>
                <button
                  type="button"
                  aria-label="Increase pages"
                  onClick={() => setRequestedPages((p) => Math.min(100, p + 1))}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] transition-colors hover:border-[var(--border-accent)]"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="rm-complexity"
                className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]"
              >
                Page Complexity
              </label>
              <select
                id="rm-complexity"
                value={pageComplexity}
                onChange={(e) => setPageComplexity(e.target.value as PageComplexity)}
                className="h-8 w-full rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--foreground)]"
              >
                <option value="standard">Standard (1.0×)</option>
                <option value="interactive">Interactive (1.35×)</option>
                <option value="complex_webapp">Complex Web App (1.75×)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
                Custom Sections
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Decrease custom sections"
                  onClick={() =>
                    setCustomSectionsCount((c) => Math.max(0, c - 1))
                  }
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] transition-colors hover:border-[var(--border-accent)]"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="min-w-8 text-center font-mono text-xs font-semibold text-[var(--foreground)]">
                  {customSectionsCount}
                </span>
                <button
                  type="button"
                  aria-label="Increase custom sections"
                  onClick={() =>
                    setCustomSectionsCount((c) => Math.min(30, c + 1))
                  }
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] transition-colors hover:border-[var(--border-accent)]"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Optional Upgrades & Already-Included Features */}
        <div className="flex flex-1 flex-col rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] p-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[var(--foreground)] sm:text-base">
                2. Features &amp; Integrations
              </h3>
              <p className="mt-0.5 text-[11px] text-[var(--muted)]">
                Built-in capabilities in {website.name} show{" "}
                <strong className="text-[var(--accent-strong)]">Included</strong>{" "}
                at ₹0 and are never billed twice.
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <select
                aria-label="Quick add feature or integration"
                value=""
                onChange={(e) => {
                  if (e.target.value) {
                    toggleFeature(e.target.value);
                  }
                }}
                className="h-8 max-w-[14rem] rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-[11px] font-medium text-[var(--foreground)]"
              >
                <option value="">+ Quick add feature...</option>
                {FEATURE_GROUPS.map((group) => {
                  const groupOptions = addableFeatures.filter(
                    (f) => f.category === group.id
                  );
                  if (groupOptions.length === 0) return null;
                  return (
                    <optgroup key={group.id} label={group.label}>
                      {groupOptions.map((feat) => {
                        const effectivePrice =
                          overridePrices.get(feat.slug) ?? feat.price;
                        return (
                          <option key={feat.id} value={feat.slug}>
                            {feat.name} ({formatFeatureRate(feat, effectivePrice)})
                          </option>
                        );
                      })}
                    </optgroup>
                  );
                })}
              </select>

              {selectedFeatureObjects.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedFeatures([])}
                  className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-medium text-[var(--muted)] transition-colors hover:border-[var(--border-accent)] hover:text-[var(--foreground)]"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {FEATURE_GROUPS.map((group) => {
              const groupItems = availableFeatures.filter(
                (f) => f.category === group.id
              );
              const selectedCount = groupItems.filter(
                (f) => selectedFeatureSet.has(f.slug) && !includedSlugs.has(f.slug)
              ).length;
              const isActive = activeFeatureGroup === group.id;

              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => setActiveFeatureGroup(group.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    isActive
                      ? "border-[var(--border-accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--foreground-secondary)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <span>{group.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none ${
                      isActive
                        ? "bg-white/20 text-[var(--accent-foreground)]"
                        : "bg-[var(--background-elevated)] text-[var(--muted)]"
                    }`}
                  >
                    {selectedCount > 0
                      ? `${selectedCount}/${groupItems.length}`
                      : groupItems.length}
                  </span>
                </button>
              );
            })}
          </div>

          {selectedFeatureObjects.length > 0 && (
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)]/55 px-2.5 py-2">
              <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--muted)]">
                Selected ({selectedFeatureObjects.length}):
              </span>
              {selectedFeatureObjects.map((feat) => (
                <button
                  key={feat.id}
                  type="button"
                  onClick={() => toggleFeature(feat.slug)}
                  title="Remove feature"
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border-accent)] bg-[var(--accent-soft)]/50 px-2 py-0.5 text-[11px] font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--accent-soft)]"
                >
                  <span>{feat.name}</span>
                  <X className="h-3 w-3 text-[var(--muted)]" />
                </button>
              ))}
            </div>
          )}

          <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {groupedFeatures.map((feat) => {
              const isIncluded = includedSlugs.has(feat.slug);
              const isSelected = selectedFeatureSet.has(feat.slug);
              const isDisabled = feat.availability === "coming_soon";
              const effectivePrice = overridePrices.get(feat.slug) ?? feat.price;

              return (
                <button
                  key={feat.id}
                  type="button"
                  disabled={isDisabled}
                  title={`${feat.name} — ${feat.description} (${feat.estimatedEffort})`}
                  onClick={() => toggleFeature(feat.slug)}
                  className={`flex flex-col justify-between rounded-xl border p-2.5 text-left transition-colors ${
                    isIncluded
                      ? "border-[var(--border-accent)] bg-[var(--accent-soft)]/25"
                      : isSelected
                        ? "border-[var(--border-accent)] bg-[var(--accent-soft)]/45 shadow-sm"
                        : "border-[var(--border)] bg-[var(--surface)]/65 hover:border-[var(--border-strong)]"
                  } ${isDisabled ? "opacity-50" : ""}`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="line-clamp-1 text-xs font-semibold text-[var(--foreground)]">
                        {feat.name}
                      </span>
                      {!isIncluded && (
                        <span
                          className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                            isSelected
                              ? "border-[var(--border-accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                              : "border-[var(--border-strong)] text-transparent"
                          }`}
                        >
                          <Check className="h-2.5 w-2.5" strokeWidth={3} />
                        </span>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-1 text-[11px] text-[var(--muted)]">
                      {feat.description}
                    </p>
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-2 border-t border-[var(--border)]/60 pt-1.5">
                    {isIncluded ? (
                      <Badge variant="accent">Included · ₹0</Badge>
                    ) : (
                      <span className="font-mono text-[11px] font-semibold text-[var(--accent-strong)]">
                        {formatFeatureRate(feat, effectivePrice)}
                      </span>
                    )}
                    <span className="truncate text-[10px] text-[var(--muted)]">
                      {feat.estimatedEffort}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right Column: Maintenance, Breakdown & Save/Quote Action */}
      <div className="flex flex-col gap-3.5 lg:col-span-5">
        <div className="rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] p-4">
          <h3 className="text-sm font-semibold text-[var(--foreground)] sm:text-base">
            3. Maintenance, Promo &amp; Preferences
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="rm-maint"
                className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]"
              >
                Maintenance Plan
              </label>
              <select
                id="rm-maint"
                value={maintenancePlanId}
                onChange={(e) => setMaintenancePlanId(e.target.value)}
                className="h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--foreground)]"
              >
                <option value="">No ongoing plan</option>
                {maintenancePlans.map((plan) => (
                  <option key={plan.id} value={plan.id}>
                    {plan.name} —{" "}
                    {plan.billingCycle === "custom"
                      ? "Custom Quote"
                      : `${plan.priceLabel}/${plan.billingCycle === "annual" ? "yr" : "mo"}`}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="rm-discount"
                className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]"
              >
                Promo Code (Optional)
              </label>
              <div className="relative flex items-center">
                <Tag className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--muted)]" />
                <input
                  id="rm-discount"
                  type="text"
                  value={discountCode}
                  onChange={(e) => setDiscountCode(e.target.value)}
                  placeholder="e.g. LAUNCH10"
                  className="h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-8 pr-3 text-xs text-[var(--foreground)] placeholder:text-[var(--muted)]"
                />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowOptionalPrefs((prev) => !prev)}
            className="mt-3 flex w-full items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)]/70 px-3 py-2 text-left text-[11px] font-medium text-[var(--foreground-secondary)] transition-colors hover:border-[var(--border-accent)]"
          >
            <span>
              Optional Tech Stack Preferences
              {techPrefs.length > 0 && (
                <span className="ml-1.5 font-mono text-[var(--accent-strong)]">
                  ({techPrefs.length} selected)
                </span>
              )}
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-[var(--muted)] transition-transform ${
                showOptionalPrefs ? "rotate-180" : ""
              }`}
            />
          </button>

          {showOptionalPrefs && (
            <div className="mt-2.5 border-t border-[var(--border)] pt-2.5">
              <div className="flex flex-wrap gap-1.5">
                {OPTIONAL_STACK_SUGGESTIONS.slice(0, 12).map((tech) => {
                  const active = techPrefs.includes(tech);
                  return (
                    <button
                      key={tech}
                      type="button"
                      onClick={() => toggleTechPref(tech)}
                      className={`rounded-full border px-2 py-0.5 text-[11px] transition-colors ${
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
          )}
        </div>

        <DynamicQuoteBreakdown
          breakdown={serverBreakdown}
          loading={calcLoading}
          error={calcError}
          compact
        />

        <div className="mt-auto space-y-2.5 rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--foreground)]">
              Lock Quotation &amp; Proceed
            </span>
            <span className="text-[10px] text-[var(--muted)]">
              Optional reference
            </span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Your Name (optional)"
              aria-label="Your Name"
              className="h-9 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs text-[var(--foreground)]"
            />
            <input
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="Email (optional)"
              aria-label="Your Email"
              className="h-9 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs text-[var(--foreground)]"
            />
          </div>

          <StudioButton
            type="button"
            onClick={handleSaveAndContinue}
            disabled={savingQuote}
            variant="accent"
            size="md"
            className="w-full"
          >
            <span>
              {savingQuote ? "Saving Quotation..." : "Request Quote & Configure Inquiry"}
            </span>
            <ArrowUpRight className="h-4 w-4" />
          </StudioButton>
        </div>
      </div>
    </div>
  );
}
