import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { buildServiceMetadata } from "@/config/seo";
import { BLOG_POST_MAP } from "@/data/blog";
import { STUDIO_SERVICES } from "@/data/catalog";
import { getServiceSeoBySlug, SERVICE_SEO_DETAILS } from "@/data/service-seo";
import { WEBSITES } from "@/data/websites";
import {
  buildBreadcrumbJsonLd,
  buildServiceJsonLd,
} from "@/lib/seo-schema";
import { GsapGlowLine } from "@/components/animations/GsapGlowLine";
import { StudioCTA } from "@/components/sections/StudioCTA";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { FaqSection } from "@/components/seo/FaqSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { Badge } from "@/components/ui/Badge";
import { StudioButton } from "@/components/ui/Button";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { TechnologyBadge } from "@/components/website/TechnologyBadge";
import { WebsiteCard } from "@/components/website/WebsiteCard";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return SERVICE_SEO_DETAILS.map((service) => ({
    slug: service.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceSeoBySlug(slug);
  if (!service) {
    return {
      title: "Service Not Found",
    };
  }
  return buildServiceMetadata(service);
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const serviceSeo = getServiceSeoBySlug(slug);
  const baseService = STUDIO_SERVICES.find((item) => item.slug === slug);

  if (!serviceSeo || !baseService) {
    notFound();
  }

  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Services", href: "/services" },
    { label: baseService.title, href: `/services/${serviceSeo.slug}` },
  ];

  const relatedServices = serviceSeo.relatedServiceSlugs
    .map((s) => STUDIO_SERVICES.find((item) => item.slug === s))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const relatedPosts = serviceSeo.relatedBlogSlugs
    .map((s) => BLOG_POST_MAP[s])
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const exampleWebsites = WEBSITES.filter(
    (site) =>
      site.isActive !== false &&
      serviceSeo.relatedWebsiteCategorySlugs.includes(site.category)
  ).slice(0, 4);

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd data={buildServiceJsonLd(serviceSeo, baseService.title)} />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--surface)]/35">
        <div
          aria-hidden="true"
          className="studio-grid-bg pointer-events-none absolute inset-0 opacity-20"
        />
        <div className="studio-container relative py-8 sm:py-10 lg:py-12">
          <Breadcrumbs items={breadcrumbs} className="mb-4" />

          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-soft)] text-[var(--accent-strong)]">
              <CategoryIcon name={baseService.iconName} className="h-4 w-4" />
            </span>
            <Badge variant="accent">{serviceSeo.heroEyebrow}</Badge>
          </div>

          <h1 className="studio-page-title mt-4 max-w-4xl font-semibold text-[var(--foreground)]">
            {serviceSeo.h1}
          </h1>

          <p className="studio-lead-text mt-3 max-w-3xl text-[var(--muted)]">
            {serviceSeo.intro}
          </p>

          <div className="mt-5 inline-flex max-w-full rounded-2xl border border-[var(--border-accent)] bg-[var(--accent-soft)]/50 px-4 py-2.5 text-xs text-[var(--foreground-secondary)]">
            <span>
              <strong className="text-[var(--foreground)]">Transparent Pricing:</strong>{" "}
              {serviceSeo.startingPriceSummary}
            </span>
          </div>

          <div className="mt-6 flex flex-col gap-3 min-[440px]:flex-row min-[440px]:flex-wrap">
            <StudioButton
              href={`/contact?projectType=${encodeURIComponent(baseService.title)}`}
              variant="accent"
              size="md"
              className="w-full min-[440px]:w-auto"
            >
              <span>Request {baseService.title} Quote</span>
              <ArrowUpRight className="h-4 w-4" />
            </StudioButton>
            <StudioButton
              href="/services#custom-configurator"
              variant="outline"
              size="md"
              className="w-full min-[440px]:w-auto"
            >
              <span>Estimate Cost in Configurator</span>
            </StudioButton>
          </div>
        </div>
        <GsapGlowLine className="relative z-10" />
      </section>

      {/* Problems Solved & Benefits */}
      <section className="studio-container studio-section-y space-y-10">
        <div className="grid gap-5 md:grid-cols-2">
          <article className="rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] p-5 shadow-[var(--shadow-card)] sm:rounded-[1.5rem] sm:p-6">
            <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-lg">
              Problems This Solves
            </h2>
            <ul className="mt-3.5 space-y-2.5">
              {serviceSeo.problemsSolved.map((problem) => (
                <li
                  key={problem}
                  className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--muted)] sm:text-[13px]"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-strong)]" />
                  <span>{problem}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] p-5 shadow-[var(--shadow-card)] sm:rounded-[1.5rem] sm:p-6">
            <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-lg">
              Key Business Benefits
            </h2>
            <ul className="mt-3.5 space-y-2.5">
              {serviceSeo.benefits.map((benefit) => (
                <li
                  key={benefit}
                  className="flex items-start gap-2 text-xs leading-relaxed text-[var(--foreground-secondary)] sm:text-[13px]"
                >
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-strong)]" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>

        {/* Capabilities, Stack & Integrations */}
        <div className="grid gap-5 lg:grid-cols-12">
          <article className="rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] p-5 shadow-[var(--shadow-card)] sm:rounded-[1.5rem] sm:p-6 lg:col-span-7">
            <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-lg">
              Included Capabilities &amp; Scope
            </h2>
            <ul className="mt-3.5 space-y-2">
              {serviceSeo.capabilities.map((cap) => (
                <li
                  key={cap}
                  className="flex items-start gap-2 text-xs leading-relaxed text-[var(--foreground-secondary)] sm:text-[13px]"
                >
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-strong)]" />
                  <span>{cap}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] p-5 shadow-[var(--shadow-card)] sm:rounded-[1.5rem] sm:p-6 lg:col-span-5">
            <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-lg">
              Technologies &amp; Integrations
            </h2>
            <p className="mt-1.5 text-xs text-[var(--muted)]">
              Recommended around your requirements, team handoff, and scaling targets.
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {serviceSeo.technologies.map((tech) => (
                <TechnologyBadge key={tech} label={tech} size="sm" />
              ))}
            </div>
            <div className="mt-4 border-t border-[var(--border)] pt-3.5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent-strong)]">
                Supported Integrations
              </h3>
              <ul className="mt-2 space-y-1.5">
                {serviceSeo.integrations.map((intItem) => (
                  <li
                    key={intItem}
                    className="flex items-start gap-2 text-xs text-[var(--muted)]"
                  >
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-strong)]" />
                    <span>{intItem}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </div>

        {/* Workflow */}
        <div>
          <h2 className="studio-section-title font-semibold text-[var(--foreground)]">
            Delivery Workflow
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 sm:gap-5">
            {serviceSeo.workflow.map((step) => (
              <article
                key={step.step}
                className="rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] p-5 shadow-[var(--shadow-card)] sm:rounded-[1.5rem]"
              >
                <span className="font-mono text-xs font-semibold text-[var(--accent-strong)]">
                  {step.step}
                </span>
                <h3 className="mt-2 text-base font-semibold text-[var(--foreground)]">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)] sm:text-[13px]">
                  {step.detail}
                </p>
              </article>
            ))}
          </div>
        </div>

        {/* Related Website Examples */}
        {exampleWebsites.length > 0 && (
          <div>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="studio-section-title font-semibold text-[var(--foreground)]">
                  Related Showroom Projects
                </h2>
                <p className="mt-1.5 text-xs text-[var(--muted)] sm:text-sm">
                  Live engineering showcases and platforms tailored to your goals.
                </p>
              </div>
              <Link
                href="/websites"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-strong)] hover:underline sm:text-sm"
              >
                <span>Explore all editions</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {exampleWebsites.map((site) => (
                <WebsiteCard key={site.id} website={site} compact />
              ))}
            </div>
          </div>
        )}

        {/* FAQs */}
        <FaqSection
          heading={`${baseService.title} FAQs`}
          description="Clear answers on scope, pricing, technology choices, and support."
          faqs={serviceSeo.faqs}
        />

        {/* Internal Links to Related Services & Guides */}
        <div className="grid gap-5 md:grid-cols-2">
          {relatedServices.length > 0 && (
            <div className="rounded-[1.35rem] border border-[var(--border)] bg-[var(--surface)]/45 p-5 sm:rounded-[1.5rem]">
              <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--accent-strong)]">
                Related Services
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {relatedServices.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/services/${rel.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--background-elevated)] px-3.5 py-1.5 text-xs font-medium text-[var(--foreground)] transition-colors hover:border-[var(--border-accent)] hover:text-[var(--accent-strong)]"
                  >
                    <span>{rel.title}</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {relatedPosts.length > 0 && (
            <div className="rounded-[1.35rem] border border-[var(--border)] bg-[var(--surface)]/45 p-5 sm:rounded-[1.5rem]">
              <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--accent-strong)]">
                Recommended Guides
              </h2>
              <ul className="mt-3 space-y-2">
                {relatedPosts.map((post) => (
                  <li key={post.slug}>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--foreground-secondary)] transition-colors hover:text-[var(--accent-strong)] sm:text-[13px]"
                    >
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--accent-strong)]" />
                      <span>{post.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <StudioCTA />
    </>
  );
}
