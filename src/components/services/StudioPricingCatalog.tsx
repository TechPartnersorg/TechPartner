"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Check, Minus, Plus, RotateCcw } from "lucide-react";
import { WEBSITE_CATEGORIES } from "@/data/categories";
import {
  ADDITIONAL_SERVICES,
  DEVELOPMENT_MODELS,
  MAINTENANCE_PLANS,
} from "@/data/services";
import { formatINR } from "@/lib/format";
import type { CategorySlug, PackageOption, PackageTier } from "@/types/studio";
import { AnimatedINR } from "@/components/animations/AnimatedINR";
import { GsapGlowLine } from "@/components/animations/GsapGlowLine";
import { GsapInteractiveCard } from "@/components/animations/GsapInteractiveCard";
import { GsapStaggerGrid } from "@/components/animations/GsapStaggerGrid";
import { Reveal } from "@/components/animations/Reveal";
import { TextReveal } from "@/components/animations/TextReveal";
import { Badge } from "@/components/ui/Badge";
import { StudioButton } from "@/components/ui/Button";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { PackageOptionCards } from "@/components/website/PackageOptionCards";

const TIER_INDEX: Record<PackageTier, number> = {
  basic: 0,
  professional: 1,
  premium: 2,
};

const TIER_FROM_INDEX: PackageTier[] = ["basic", "professional", "premium"];

export function StudioPricingCatalog() {
  const [selectedSlug, setSelectedSlug] = useState<CategorySlug>("business");
  const [selectedTier, setSelectedTier] = useState<PackageTier>("professional");
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [contentPages, setContentPages] = useState<number>(5);

  const selectedCategory = useMemo(
    () =>
      WEBSITE_CATEGORIES.find((cat) => cat.slug === selectedSlug) ??
      WEBSITE_CATEGORIES[0],
    [selectedSlug]
  );

  const selectedPackage =
    selectedCategory.packages[TIER_INDEX[selectedTier]] ??
    selectedCategory.packages[0];

  const addonsBreakdown = useMemo(() => {
    return ADDITIONAL_SERVICES.filter((addon) =>
      selectedAddonIds.includes(addon.id)
    ).map((addon) => {
      const price =
        addon.id === "content-writing"
          ? addon.startingPrice * contentPages
          : addon.startingPrice;
      const label =
        addon.id === "content-writing"
          ? `${addon.name} (${contentPages} ${contentPages === 1 ? "page" : "pages"})`
          : addon.name;
      return { id: addon.id, label, price };
    });
  }, [contentPages, selectedAddonIds]);

  const packagePrice = selectedPackage.price ?? 0;
  const addonsTotal = addonsBreakdown.reduce((sum, item) => sum + item.price, 0);
  const totalOneTimeEstimate = packagePrice + addonsTotal;

  const toggleAddon = (id: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectPackage = (pkg: PackageOption) => {
    const idx = selectedCategory.packages.findIndex((p) => p.id === pkg.id);
    if (idx !== -1 && TIER_FROM_INDEX[idx]) {
      setSelectedTier(TIER_FROM_INDEX[idx]);
    }
  };

  const buildEstimateContactHref = () => {
    const params = new URLSearchParams();
    params.set("category", selectedCategory.slug);
    params.set("package", selectedPackage.name);
    if (selectedAddonIds.length > 0) {
      params.set("addons", selectedAddonIds.join(","));
      if (selectedAddonIds.includes("content-writing")) {
        params.set("pages", String(contentPages));
      }
    }
    return `/contact?${params.toString()}`;
  };

  return (
    <>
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
                custom website architecture engineered from scratch.
              </p>
            </Reveal>
          </div>

          <GsapStaggerGrid className="mt-10 grid gap-6 md:grid-cols-2" stagger={0.08}>
            {DEVELOPMENT_MODELS.map((model) => (
              <GsapInteractiveCard
                key={model.id}
                tiltStrength={4}
                liftY={-5}
                className={`group flex flex-col justify-between rounded-[1.5rem] border p-6 transition-colors sm:rounded-[1.75rem] sm:p-8 ${
                  model.highlighted
                    ? "border-[var(--border-accent)] bg-gradient-to-b from-[var(--accent-soft)]/50 to-[var(--background-elevated)] shadow-[var(--shadow-card)]"
                    : "border-[var(--border)] bg-[var(--background-elevated)] hover:border-[var(--border-accent)]"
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
                    {model.priceLabel}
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

      {/* Category-Wise Packages, Add-ons & Interactive Estimate */}
      <section id="category-pricing" className="relative border-t border-[var(--border)]">
        <GsapGlowLine className="absolute left-0 right-0 top-0" />
        <div className="studio-container studio-section-y space-y-10">
          <div className="max-w-3xl">
            <Reveal direction="scale" yOffset={12}>
              <Badge variant="accent">Category-Wise Pricing</Badge>
            </Reveal>
            <TextReveal delay={0.04}>
              <h2 className="studio-section-title mt-4 font-semibold text-[var(--foreground)]">
                19 industries,{" "}
                <span className="font-semibold metallic-accent-text">
                  three tailored packages.
                </span>
              </h2>
            </TextReveal>
            <Reveal yOffset={14} delay={0.1}>
              <p className="studio-lead-text mt-3 text-[var(--muted)]">
                Select any website category below to inspect category-specific services,
                compare Basic, Professional, and Premium / Enterprise packages, or add
                optional features to estimate your one-time project cost.
              </p>
            </Reveal>
          </div>

          {/* 19 Category Selector Pills */}
          <div
            role="tablist"
            aria-label="Website categories"
            className="flex flex-wrap gap-2"
          >
            {WEBSITE_CATEGORIES.map((category) => {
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

          {/* Active Category Overview + 3 Package Cards */}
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
              selectedPackageId={selectedPackage.id}
              onSelectPackage={handleSelectPackage}
              buildInquiryHref={(pkg) =>
                `/contact?category=${selectedCategory.slug}&package=${encodeURIComponent(pkg.name)}`
              }
            />
          </div>

          {/* Add-on Services Selector */}
          <div id="addons" className="space-y-6 pt-2">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <Badge variant="outline">Additional Services</Badge>
                <h3 className="mt-3 text-2xl font-semibold tracking-tight text-[var(--foreground)]">
                  Optional Add-Ons &amp; Integrations
                </h3>
                <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">
                  Select optional capabilities to include in your one-time project
                  estimate. All starting prices are listed in INR.
                </p>
              </div>

              {selectedAddonIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAddonIds([]);
                    setContentPages(5);
                  }}
                  className="inline-flex min-h-10 items-center gap-1.5 self-start text-xs font-medium text-[var(--accent-strong)] hover:underline sm:self-auto"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Clear add-ons ({selectedAddonIds.length})</span>
                </button>
              )}
            </div>

            <GsapStaggerGrid
              className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3"
              stagger={0.04}
            >
              {ADDITIONAL_SERVICES.map((addon) => {
                const isSelected = selectedAddonIds.includes(addon.id);
                const priceDisplay = addon.unit
                  ? `${formatINR(addon.startingPrice)} ${addon.unit}`
                  : formatINR(addon.startingPrice);

                return (
                  <GsapInteractiveCard
                    key={addon.id}
                    tiltStrength={3.5}
                    liftY={-3}
                    glowRadius={220}
                    className={`flex flex-col justify-between rounded-2xl border p-4 transition-colors ${
                      isSelected
                        ? "border-[var(--border-accent)] bg-[var(--accent-soft)]/45"
                        : "border-[var(--border)] bg-[var(--background-elevated)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleAddon(addon.id)}
                      aria-pressed={isSelected}
                      className="relative z-20 flex w-full items-start justify-between gap-3 text-left"
                    >
                      <div className="min-w-0">
                        <span className="block text-sm font-semibold text-[var(--foreground)]">
                          {addon.name}
                        </span>
                        <span className="mt-1 block text-xs leading-relaxed text-[var(--muted)]">
                          {addon.description}
                        </span>
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        <span className="font-mono text-xs font-semibold text-[var(--accent-strong)]">
                          {priceDisplay}
                        </span>
                        <span
                          className={`inline-flex h-5 w-5 items-center justify-center rounded-full border text-[10px] ${
                            isSelected
                              ? "border-[var(--border-accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                              : "border-[var(--border-strong)] bg-[var(--surface)] text-transparent"
                          }`}
                        >
                          <Check className="h-3 w-3" strokeWidth={2.5} />
                        </span>
                      </div>
                    </button>

                    {addon.id === "content-writing" && isSelected && (
                      <div className="relative z-20 mt-3 flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs">
                        <span className="text-[var(--muted)]">Pages needed:</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            aria-label="Decrease content pages"
                            onClick={() =>
                              setContentPages((p) => Math.max(1, p - 1))
                            }
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-14 text-center font-mono font-semibold text-[var(--foreground)]">
                            {contentPages} ({formatINR(addon.startingPrice * contentPages)})
                          </span>
                          <button
                            type="button"
                            aria-label="Increase content pages"
                            onClick={() =>
                              setContentPages((p) => Math.min(50, p + 1))
                            }
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)]"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    )}
                  </GsapInteractiveCard>
                );
              })}
            </GsapStaggerGrid>
          </div>

          {/* Instant One-Time Project Estimate Summary */}
          <div className="flex flex-col justify-between gap-6 rounded-[1.5rem] border border-[var(--border-accent)] bg-[var(--background-elevated)] p-6 shadow-[var(--shadow-card)] sm:rounded-[1.75rem] sm:p-8 lg:flex-row lg:items-center">
            <div className="space-y-1.5">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent-strong)]">
                Estimated One-Time Development Total
              </span>
              <div className="flex flex-wrap items-baseline gap-3">
                <p className="text-3xl font-semibold tracking-tight text-[var(--foreground)]">
                  <AnimatedINR value={totalOneTimeEstimate} />
                </p>
                <span className="text-xs text-[var(--muted)]">
                  {selectedCategory.name} · {selectedPackage.name} (
                  {formatINR(packagePrice)})
                  {addonsTotal > 0 ? ` + Add-ons (${formatINR(addonsTotal)})` : ""}
                </span>
              </div>
              <p className="text-xs text-[var(--muted)]">
                One-time development estimate only. Ongoing monthly maintenance plans are
                billed separately below.
              </p>
            </div>

            <StudioButton
              href={buildEstimateContactHref()}
              variant="accent"
              size="lg"
              className="w-full shrink-0 lg:w-auto"
            >
              <span>Send Estimate Brief</span>
              <ArrowUpRight className="h-4 w-4" />
            </StudioButton>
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

            {/* Mobile stacked cards */}
            <div className="grid gap-3 md:hidden">
              {WEBSITE_CATEGORIES.map((category) => {
                const isSelected = category.slug === selectedCategory.slug;
                return (
                  <button
                    key={category.slug}
                    type="button"
                    onClick={() => setSelectedSlug(category.slug)}
                    className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                      isSelected
                        ? "border-[var(--border-accent)] bg-[var(--accent-soft)]/45"
                        : "border-[var(--border)] bg-[var(--background-elevated)]"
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

            {/* Tablet & Desktop structured table */}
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
                  {WEBSITE_CATEGORIES.map((category) => {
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

      {/* Monthly Maintenance Plans (Separate Recurring Plans) */}
      <section
        id="maintenance-plans"
        className="relative border-t border-[var(--border)]"
      >
        <GsapGlowLine className="absolute left-0 right-0 top-0" />
        <div className="studio-container studio-section-y">
          <div className="max-w-2xl">
            <Reveal direction="scale" yOffset={12}>
              <Badge variant="outline">Recurring Monthly Maintenance</Badge>
            </Reveal>
            <TextReveal delay={0.04}>
              <h2 className="studio-section-title mt-4 font-semibold text-[var(--foreground)]">
                Ongoing care plans,{" "}
                <span className="font-semibold metallic-accent-text">
                  billed monthly.
                </span>
              </h2>
            </TextReveal>
            <Reveal yOffset={14} delay={0.1}>
              <p className="studio-lead-text mt-3 text-[var(--muted)]">
                Keep your production website secure, fast, and continuously updated.
                Maintenance retainers are separate from one-time website development costs.
              </p>
            </Reveal>
          </div>

          <GsapStaggerGrid
            className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4"
            stagger={0.06}
          >
            {MAINTENANCE_PLANS.map((plan) => (
              <GsapInteractiveCard
                key={plan.id}
                as="article"
                tiltStrength={4}
                liftY={-5}
                className={`group flex h-full flex-col justify-between rounded-[1.5rem] border p-6 transition-colors sm:rounded-[1.75rem] ${
                  plan.highlighted
                    ? "border-[var(--border-accent)] bg-gradient-to-b from-[var(--accent-soft)]/50 to-[var(--background-elevated)] shadow-[var(--shadow-card)]"
                    : "border-[var(--border)] bg-[var(--background-elevated)] hover:border-[var(--border-accent)]"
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
                    <span className="font-mono text-xs text-[var(--muted)]">
                      / month
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
                    {plan.description}
                  </p>

                  <ul className="mt-5 space-y-2.5">
                    {plan.includes.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--foreground-secondary)]"
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-strong)]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <StudioButton
                  href={`/contact?projectType=${encodeURIComponent(
                    "Ongoing Maintenance & Support"
                  )}&package=${encodeURIComponent(plan.name)}`}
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
          </GsapStaggerGrid>
        </div>
      </section>
    </>
  );
}
