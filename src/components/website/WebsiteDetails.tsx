import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ExternalLink,
  Mail,
  MessageCircle,
} from "lucide-react";
import { buildMailtoHref, buildWhatsAppHref } from "@/config/studio";
import { formatWebsitePrice } from "@/lib/catalog";
import { buildBreadcrumbJsonLd, buildProductJsonLd } from "@/lib/seo-schema";
import type {
  ConfigurableFeature,
  MaintenancePlanConfig,
  PricingRulesConfig,
  Website,
} from "@/types/studio";
import { GsapGlowLine } from "@/components/animations/GsapGlowLine";
import { GsapInteractiveCard } from "@/components/animations/GsapInteractiveCard";
import { GsapStaggerGrid } from "@/components/animations/GsapStaggerGrid";
import { Reveal } from "@/components/animations/Reveal";
import { TextReveal } from "@/components/animations/TextReveal";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { Badge } from "@/components/ui/Badge";
import { StudioButton } from "@/components/ui/Button";
import { ApplicationGallery } from "@/components/website/ApplicationGallery";
import { PackageOptionCards } from "@/components/website/PackageOptionCards";
import { TechnologyBadge } from "@/components/website/TechnologyBadge";
import { WebsiteCard } from "@/components/website/WebsiteCard";
import { WebsitePreview } from "@/components/website/WebsitePreview";
import { WebsiteReadyMadeConfigurator } from "@/components/website/WebsiteReadyMadeConfigurator";

type WebsiteDetailsProps = {
  website: Website;
  relatedWebsites: Website[];
  features: ConfigurableFeature[];
  maintenancePlans: MaintenancePlanConfig[];
  rules: PricingRulesConfig;
};

export function WebsiteDetails({
  website,
  relatedWebsites,
  features,
  maintenancePlans,
  rules,
}: WebsiteDetailsProps) {
  const isSoldShowcase = website.saleStatus === "sold";
  const whatsappText = website.notForSale
    ? isSoldShowcase
      ? `Hello TechPartners, I viewed the delivered "${website.name}" client case study and would like to commission a similar custom build.`
      : `Hello TechPartners, I reviewed the "${website.name}" live progress showcase and would like to discuss commissioning a similar custom build.`
    : `Hello TechPartners, I'm interested in "${website.name}" (${website.categoryLabel}).`;
  const emailSubject = website.notForSale
    ? `Custom Project Inquiry (Inspired by ${website.name}) — TechPartners`
    : `Inquiry: ${website.name} — TechPartners`;
  const emailBody = website.notForSale
    ? isSoldShowcase
      ? `Hello TechPartners,\n\nI viewed the delivered "${website.name}" client case study and would like to discuss building a similar custom platform for my brand.\n\nProject notes:\n`
      : `Hello TechPartners,\n\nI reviewed the "${website.name}" live client progress showcase and would like to discuss building a similar custom platform for my brand.\n\nProject notes:\n`
    : `Hello TechPartners,\n\nI would like to learn more about "${website.name}" (${formatWebsitePrice(website.price)}).\n\nProject notes:\n`;

  const narrativeItems = [
    { label: "Purpose", content: website.purpose },
    { label: "Target Audience", content: website.targetAudience },
    { label: "Design Concept", content: website.designConcept },
    { label: "Main Functionality", content: website.mainFunctionality },
  ];

  const inv = website.technicalInventory;
  const isApplicationShowcase =
    (website.applicationModules?.length ?? 0) > 0 || website.gallery.length > 3;
  const hasFixedPricing = website.price !== null && website.packages.length > 0;
  const displayCapabilities =
    website.technologies.length > 0
      ? website.technologies
      : (website.capabilityTags ?? []);

  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Websites", href: "/websites" },
    { label: website.name, href: `/websites/${website.slug}` },
  ];

  return (
    <div className="pb-10 sm:pb-14">
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd data={buildProductJsonLd(website)} />
      {/* Top Hero Header */}
      <section className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--surface)]/35">
        <div
          aria-hidden="true"
          className="studio-grid-bg pointer-events-none absolute inset-0 opacity-20"
        />
        <div className="studio-container relative py-6 sm:py-8 lg:py-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Breadcrumbs items={breadcrumbs} />
            <Reveal direction="left" yOffset={0}>
              <Link
                href="/websites"
                className="inline-flex min-h-8 items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[var(--muted)] transition-colors hover:text-[var(--foreground)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Website Catalog</span>
              </Link>
            </Reveal>
          </div>

          <div className="mt-4 grid items-stretch gap-5 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <Reveal direction="scale" yOffset={10} className="flex flex-wrap items-center gap-2">
                <Badge variant="charcoal">{website.categoryLabel}</Badge>
                <Badge variant="accent">{website.availability}</Badge>
                {website.notForSale && (
                  <Badge variant="outline">
                    {isSoldShowcase
                      ? "Delivered Client Work · Already Sold"
                      : "Client Trust Showcase · Not For Sale"}
                  </Badge>
                )}
              </Reveal>

              <TextReveal triggerOnScroll={false} delay={0.05}>
                <h1 className="studio-page-title mt-3.5 font-semibold text-[var(--foreground)]">
                  {website.name}
                </h1>
              </TextReveal>

              <Reveal yOffset={14} delay={0.12}>
                <p className="studio-lead-text mt-2.5 max-w-2xl text-[var(--muted)]">
                  {website.description}
                </p>
              </Reveal>
            </div>

            <Reveal direction="right" delay={0.1} className="lg:col-span-4">
              <GsapInteractiveCard
                tiltStrength={2.5}
                liftY={-4}
                className="flex flex-col items-start gap-3.5 rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] p-4.5 shadow-[var(--shadow-card)] transition-colors duration-300 hover:border-[var(--border-accent)] hover:bg-[var(--surface-card-hover)] sm:p-5"
              >
                <div className="relative z-20 w-full">
                  <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--muted)]">
                    {website.notForSale
                      ? "Showcase Status"
                      : hasFixedPricing
                        ? "Starting From"
                        : "Pricing & Availability"}
                  </span>
                  <p className="mt-0.5 text-xl font-semibold text-[var(--foreground)] sm:text-2xl">
                    {website.notForSale
                      ? isSoldShowcase
                        ? "Sold · Delivered Client Work"
                        : "In Progress · Not for Sale"
                      : hasFixedPricing
                        ? formatWebsitePrice(website.price)
                        : "Contact for pricing"}
                  </p>
                  {website.notForSale && (
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
                      {isSoldShowcase
                        ? "Delivered bespoke client commission showcased strictly as proof of craft."
                        : "Active custom client build shared strictly to demonstrate real engineering progress and trust."}
                    </p>
                  )}
                </div>

                <div className="relative z-20 flex w-full flex-col gap-2.5 min-[400px]:flex-row min-[400px]:flex-wrap">
                  {website.demoUrl ? (
                    <StudioButton
                      href={website.demoUrl}
                      external
                      variant="accent"
                      size="md"
                      className="w-full flex-1 min-[400px]:w-auto"
                    >
                      <span>Live Preview</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </StudioButton>
                  ) : isApplicationShowcase ? (
                    <StudioButton
                      href="#showcase"
                      variant="secondary"
                      size="md"
                      className="w-full flex-1 min-[400px]:w-auto"
                    >
                      <span>
                        {isSoldShowcase
                          ? "Explore Case Study"
                          : website.notForSale
                            ? "Explore Progress"
                            : "Explore Screens"}
                      </span>
                    </StudioButton>
                  ) : null}

                  <StudioButton
                    href={`/contact?website=${website.slug}`}
                    variant={website.demoUrl ? "primary" : "accent"}
                    size="md"
                    className="w-full flex-1 min-[400px]:w-auto"
                  >
                    <span>
                      {website.notForSale
                        ? "Request Similar Build"
                        : isApplicationShowcase
                          ? "Enquire About App"
                          : "Contact Me"}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </StudioButton>
                </div>
              </GsapInteractiveCard>
            </Reveal>
          </div>
        </div>
        <GsapGlowLine className="relative z-10" />
      </section>

      {/* Visual Showcase */}
      <section className="studio-container py-6 sm:py-8">
        <Reveal>
          {isApplicationShowcase ? (
            <ApplicationGallery
              websiteName={website.name}
              gallery={website.gallery}
              modules={website.applicationModules}
              showcaseTone={
                isSoldShowcase
                  ? "sold"
                  : website.notForSale
                    ? "progress"
                    : "app"
              }
            />
          ) : (
            <WebsitePreview websiteName={website.name} gallery={website.gallery} />
          )}
        </Reveal>
      </section>

      {/* Verified Key Benefits (for full application showcases) */}
      {website.keyBenefits && website.keyBenefits.length > 0 && (
        <section className="studio-container py-6 sm:py-8">
          <div className="mb-4 sm:mb-5">
            <Reveal direction="scale" yOffset={12}>
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent-strong)]">
                {isSoldShowcase
                  ? "Delivered Proof Points"
                  : website.notForSale
                    ? "Why Show Live Progress"
                    : "Operational Advantages"}
              </span>
            </Reveal>
            <TextReveal delay={0.04}>
              <h2 className="studio-section-title mt-1.5 font-semibold text-[var(--foreground)]">
                {website.notForSale ? "Client Trust Highlights" : "Key Benefits"}
              </h2>
            </TextReveal>
          </div>

          <GsapStaggerGrid
            className="grid items-stretch gap-3.5 sm:grid-cols-2 lg:grid-cols-4"
            stagger={0.07}
          >
            {website.keyBenefits.map((benefit, idx) => (
              <GsapInteractiveCard
                key={benefit.title}
                tiltStrength={2.5}
                liftY={-4}
                className="group h-full rounded-[1.25rem] border border-[var(--border)] bg-[var(--background-elevated)] p-4 transition-colors hover:border-[var(--border-accent)] hover:shadow-[var(--shadow-card)] sm:p-4.5"
              >
                <div className="relative z-20">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-strong)]">
                    0{idx + 1} · {website.notForSale ? "Proof Point" : "Benefit"}
                  </span>
                  <h3 className="mt-2 text-sm font-semibold text-[var(--foreground)]">
                    {benefit.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--foreground-secondary)] sm:text-[13px]">
                    {benefit.description}
                  </p>
                </div>
              </GsapInteractiveCard>
            ))}
          </GsapStaggerGrid>
        </section>
      )}

      {/* About This Product */}
      <section className="studio-container py-6 sm:py-8">
        <div className="mb-4 sm:mb-5">
          <Reveal direction="scale" yOffset={12}>
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent-strong)]">
              Architectural Overview
            </span>
          </Reveal>
          <TextReveal delay={0.04}>
            <h2 className="studio-section-title mt-1.5 font-semibold text-[var(--foreground)]">
              {website.notForSale
                ? "About This Client Build"
                : isApplicationShowcase
                  ? "About This Application"
                  : "About This Website"}
            </h2>
          </TextReveal>
        </div>

        <GsapStaggerGrid
          className="grid items-stretch gap-3.5 sm:grid-cols-2 lg:grid-cols-4"
          stagger={0.07}
        >
          {narrativeItems.map((item) => (
            <GsapInteractiveCard
              key={item.label}
              tiltStrength={2.5}
              liftY={-4}
              className="group h-full rounded-[1.25rem] border border-[var(--border)] bg-[var(--background-elevated)] p-4 transition-colors hover:border-[var(--border-accent)] hover:shadow-[var(--shadow-card)] sm:p-4.5"
            >
              <div className="relative z-20">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-strong)]">
                  {item.label}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--foreground-secondary)] sm:text-[13px]">
                  {item.content}
                </p>
              </div>
            </GsapInteractiveCard>
          ))}
        </GsapStaggerGrid>
      </section>

      {/* Features, Technology Stack & Capability Inventory */}
      <section className="studio-container py-6 sm:py-8">
        <div className="grid items-stretch gap-5 lg:grid-cols-12 lg:gap-6">
          <Reveal direction="left" className="h-full lg:col-span-7">
            <GsapInteractiveCard
              tiltStrength={2.5}
              liftY={-4}
              className="flex h-full flex-col justify-between rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] p-5 transition-colors hover:border-[var(--border-accent)] sm:rounded-[1.5rem] sm:p-6"
            >
              <div className="relative z-20">
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent-strong)]">
                  Implemented Capability Inventory
                </span>
                <TextReveal>
                  <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-[var(--foreground)] sm:text-2xl">
                    Key Features &amp; Included Scope
                  </h2>
                </TextReveal>

                <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {website.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--foreground-secondary)] sm:text-[13px]"
                    >
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)]">
                        <Check className="h-3 w-3" strokeWidth={2.5} />
                      </span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {inv && (
                <dl className="relative z-20 mt-5 grid gap-2.5 border-t border-[var(--border)] pt-4 text-xs sm:grid-cols-2">
                  <div>
                    <dt className="text-[var(--muted)]">Included Pages</dt>
                    <dd className="font-semibold text-[var(--foreground)]">
                      {inv.includedPages} pages
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--muted)]">Database</dt>
                    <dd className="font-semibold text-[var(--foreground)]">
                      {inv.database}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--muted)]">Authentication / Admin</dt>
                    <dd className="font-semibold text-[var(--foreground)]">
                      {inv.authentication ? "Auth Included" : "Optional Upgrade"} ·{" "}
                      {inv.adminFunctionality ? "Admin Included" : "Optional Upgrade"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--muted)]">Payments / WhatsApp</dt>
                    <dd className="font-semibold text-[var(--foreground)]">
                      {inv.paymentIntegration ? "Payments Included" : "Optional Upgrade"} ·{" "}
                      {inv.whatsappIntegration ? "WhatsApp Included" : "Optional"}
                    </dd>
                  </div>
                </dl>
              )}
            </GsapInteractiveCard>
          </Reveal>

          <Reveal direction="right" delay={0.08} className="h-full lg:col-span-5">
            <GsapInteractiveCard
              tiltStrength={2.5}
              liftY={-4}
              className="flex h-full flex-col justify-between rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] p-5 transition-colors hover:border-[var(--border-accent)] sm:rounded-[1.5rem] sm:p-6"
            >
              <div className="relative z-20">
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent-strong)]">
                  {website.technologies.length > 0
                    ? "Engineering Stack"
                    : "Platform Capabilities"}
                </span>
                <TextReveal>
                  <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-[var(--foreground)] sm:text-2xl">
                    {website.technologies.length > 0
                      ? "Built With"
                      : "Included Highlights"}
                  </h2>
                </TextReveal>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {displayCapabilities.map((item) => (
                    <TechnologyBadge key={item} label={item} size="sm" />
                  ))}
                </div>
                {inv ? (
                  <p className="mt-3.5 text-xs leading-relaxed text-[var(--muted)]">
                    <strong>Deployment:</strong> {inv.deploymentRequirements}
                    <br />
                    Need this adapted to another backend or database stack? Specify your
                    preferences in the configurator below.
                  </p>
                ) : (
                  <p className="mt-3.5 text-xs leading-relaxed text-[var(--muted)]">
                    Customization, deployment environment, and tailored integrations are
                    scoped directly with you upon enquiry.
                  </p>
                )}
              </div>

              <dl className="relative z-20 mt-5 space-y-2.5 border-t border-[var(--border)] pt-4 text-xs">
                <div className="flex flex-col gap-1 min-[380px]:flex-row min-[380px]:items-center min-[380px]:justify-between min-[380px]:gap-4">
                  <dt className="text-[var(--muted)]">Architecture</dt>
                  <dd className="font-medium text-[var(--foreground)] min-[380px]:text-right">
                    {website.highlights.architecture}
                  </dd>
                </div>
                <div className="flex flex-col gap-1 min-[380px]:flex-row min-[380px]:items-center min-[380px]:justify-between min-[380px]:gap-4">
                  <dt className="text-[var(--muted)]">Responsiveness</dt>
                  <dd className="font-medium text-[var(--foreground)] min-[380px]:text-right">
                    {website.highlights.responsiveness}
                  </dd>
                </div>
                <div className="flex flex-col gap-1 min-[380px]:flex-row min-[380px]:items-center min-[380px]:justify-between min-[380px]:gap-4">
                  <dt className="text-[var(--muted)]">Delivery</dt>
                  <dd className="font-medium text-[var(--foreground)] min-[380px]:text-right">
                    {website.highlights.deliveryFormat}
                  </dd>
                </div>
              </dl>
            </GsapInteractiveCard>
          </Reveal>
        </div>
      </section>

      {/* Interactive Ready-Made Configurator (for fixed-price website editions) */}
      {hasFixedPricing && (
        <section id="configure-edition" className="studio-container py-6 sm:py-8">
          <div className="mb-5">
            <Reveal direction="scale" yOffset={12}>
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent-strong)]">
                Dynamic Ready-Made Pricing
              </span>
            </Reveal>
            <TextReveal delay={0.04}>
              <h2 className="studio-section-title mt-1.5 font-semibold text-[var(--foreground)]">
                Customize {website.name}
              </h2>
            </TextReveal>
            <p className="mt-1.5 max-w-2xl text-xs text-[var(--muted)] sm:text-sm">
              Add extra pages, integrations, or ongoing maintenance — built-in features are
              already included and never billed twice.
            </p>
          </div>

          <WebsiteReadyMadeConfigurator
            website={website}
            features={features}
            maintenancePlans={maintenancePlans}
            rules={rules}
          />
        </section>
      )}

      {/* Flexible Package Options */}
      {hasFixedPricing && (
        <section className="studio-container py-6 sm:py-8">
          <div className="mb-5">
            <Reveal direction="scale" yOffset={12}>
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent-strong)]">
                Licensing &amp; Delivery Options
              </span>
            </Reveal>
            <TextReveal delay={0.04}>
              <h2 className="studio-section-title mt-1.5 font-semibold text-[var(--foreground)]">
                Available Packages for {website.name}
              </h2>
            </TextReveal>
          </div>

          <PackageOptionCards
            compact
            packages={website.packages}
            buildInquiryHref={(pkg) =>
              `/contact?website=${website.slug}&category=${website.category}&package=${encodeURIComponent(pkg.name)}`
            }
          />
        </section>
      )}

      {/* Bottom Direct Inquiry Box */}
      <section className="studio-container py-6 sm:py-8">
        <Reveal>
          <div className="studio-cta-surface relative overflow-hidden rounded-[1.35rem] border px-5 py-6 text-[#F5F8FF] sm:rounded-[1.5rem] sm:px-8 sm:py-8">
            <GsapGlowLine className="absolute left-0 right-0 top-0" />
            <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <TextReveal>
                  <h2 className="studio-section-title font-semibold text-[#F5F8FF]">
                    {website.notForSale
                      ? "Want a custom project built like this?"
                      : isApplicationShowcase
                        ? "Interested in this application?"
                        : "Interested in this website?"}
                  </h2>
                </TextReveal>
                <p className="mt-2 text-xs leading-relaxed text-[#A6B4C8] sm:text-sm">
                  {website.notForSale ? (
                    <>
                      <strong className="text-[#F5F8FF]">{website.name}</strong> is{" "}
                      {isSoldShowcase
                        ? "a completed client commission already delivered and not available for resale"
                        : "an active bespoke client commission and is not available for sale"}{" "}
                      — message us on WhatsApp or email to build a tailored storefront or
                      application for your own business.
                    </>
                  ) : (
                    <>
                      Message me directly on WhatsApp or send an email to discuss licensing,
                      branding customization, deployment, or a live walkthrough of{" "}
                      <strong className="text-[#F5F8FF]">{website.name}</strong>.
                    </>
                  )}
                </p>
              </div>

              <div className="flex flex-col gap-2.5 min-[460px]:flex-row min-[460px]:flex-wrap">
                {isApplicationShowcase && (
                  <Link
                    href={`/contact?website=${website.slug}`}
                    className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full bg-[#00A8FF] px-5 text-xs font-semibold text-[#030712] shadow-[0_0_24px_-6px_rgba(0,168,255,0.45)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#00E5FF] active:scale-95 min-[460px]:w-auto sm:text-sm"
                  >
                    <span>
                      {website.notForSale
                        ? "Request Similar Custom Build"
                        : "Enquire About This Application"}
                    </span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                )}

                {website.notForSale && website.demoUrl && (
                  <a
                    href={website.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full border border-[rgba(0,168,255,0.35)] bg-[#101B30]/80 px-5 text-xs font-semibold text-[#F5F8FF] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#00E5FF] hover:bg-[#101B30] min-[460px]:w-auto sm:text-sm"
                  >
                    <ExternalLink className="h-4 w-4 text-[#00E5FF]" />
                    <span>Visit Live Site</span>
                  </a>
                )}

                <a
                  href={buildWhatsAppHref(whatsappText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={
                    isApplicationShowcase
                      ? "inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full border border-[rgba(0,168,255,0.35)] bg-[#101B30]/80 px-5 text-xs font-semibold text-[#F5F8FF] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#00E5FF] hover:bg-[#101B30] min-[460px]:w-auto sm:text-sm"
                      : "inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full bg-[#00A8FF] px-5 text-xs font-semibold text-[#030712] shadow-[0_0_24px_-6px_rgba(0,168,255,0.45)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#00E5FF] active:scale-95 min-[460px]:w-auto sm:text-sm"
                  }
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Contact Me on WhatsApp</span>
                </a>

                <a
                  href={buildMailtoHref({
                    subject: emailSubject,
                    body: emailBody,
                  })}
                  className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full border border-[rgba(0,168,255,0.35)] bg-[#101B30]/80 px-5 text-xs font-semibold text-[#F5F8FF] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#00E5FF] hover:bg-[#101B30] min-[460px]:w-auto sm:text-sm"
                >
                  <Mail className="h-4 w-4 text-[#00E5FF]" />
                  <span>Send an Email</span>
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Related Websites */}
      {relatedWebsites.length > 0 && (
        <section className="studio-container pt-6 sm:pt-8">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <Reveal direction="scale" yOffset={12}>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent-strong)]">
                  Continue Exploring
                </span>
              </Reveal>
              <TextReveal delay={0.04}>
                <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-[var(--foreground)] sm:text-2xl">
                  More Showroom Editions
                </h2>
              </TextReveal>
            </div>
            <Link
              href="/websites"
              className="inline-flex min-h-9 items-center text-xs font-semibold text-[var(--accent-strong)] hover:underline sm:text-sm"
            >
              View full catalog
            </Link>
          </div>

          <GsapStaggerGrid
            className="grid items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3"
            stagger={0.07}
          >
            {relatedWebsites.map((site) => (
              <WebsiteCard key={site.id} website={site} compact />
            ))}
          </GsapStaggerGrid>
        </section>
      )}
    </div>
  );
}
