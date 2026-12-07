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
import type { Website } from "@/types/studio";
import { Reveal } from "@/components/animations/Reveal";
import { Badge } from "@/components/ui/Badge";
import { StudioButton } from "@/components/ui/Button";
import { TechnologyBadge } from "@/components/website/TechnologyBadge";
import { WebsiteCard } from "@/components/website/WebsiteCard";
import { WebsitePreview } from "@/components/website/WebsitePreview";

type WebsiteDetailsProps = {
  website: Website;
  relatedWebsites: Website[];
};

export function WebsiteDetails({ website, relatedWebsites }: WebsiteDetailsProps) {
  const whatsappText = `Hello Website Design Studio, I'm interested in "${website.name}" (${website.categoryLabel}).`;
  const emailSubject = `Inquiry: ${website.name} — Website Design Studio`;
  const emailBody = `Hello Website Design Studio,\n\nI would like to learn more about "${website.name}" (${formatWebsitePrice(website.price)}).\n\nProject notes:\n`;

  const narrativeItems = [
    { label: "Purpose", content: website.purpose },
    { label: "Target Audience", content: website.targetAudience },
    { label: "Design Concept", content: website.designConcept },
    { label: "Main Functionality", content: website.mainFunctionality },
  ];

  return (
    <div className="pb-16 sm:pb-20">
      {/* Top Hero Header */}
      <section className="border-b border-[var(--border)] bg-[var(--surface)]/35">
        <div className="studio-container py-10 sm:py-14 lg:py-16">
          <Link
            href="/websites"
            className="inline-flex min-h-10 items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[var(--muted)] transition-colors hover:text-[var(--foreground)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Website Catalog</span>
          </Link>

          <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2.5">
                <Badge variant="charcoal">{website.categoryLabel}</Badge>
                <Badge variant="accent">{website.availability}</Badge>
              </div>

              <h1 className="studio-page-title mt-5 font-semibold text-[var(--foreground)]">
                {website.name}
              </h1>

              <p className="studio-lead-text mt-4 max-w-2xl text-[var(--muted)]">
                {website.description}
              </p>
            </div>

            <div className="flex flex-col items-start gap-4 rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)] p-5 sm:p-6 lg:col-span-4">
              <div className="w-full">
                <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--muted)]">
                  Starting From
                </span>
                <p className="mt-1 text-2xl font-semibold text-[var(--foreground)]">
                  {formatWebsitePrice(website.price)}
                </p>
              </div>

              <div className="flex w-full flex-col gap-3 min-[400px]:flex-row min-[400px]:flex-wrap">
                {website.demoUrl && (
                  <StudioButton
                    href={website.demoUrl}
                    external
                    variant="accent"
                    size="lg"
                    className="w-full flex-1 min-[400px]:w-auto"
                  >
                    <span>Live Preview</span>
                    <ExternalLink className="h-4 w-4" />
                  </StudioButton>
                )}

                <StudioButton
                  href={`/contact?website=${website.slug}`}
                  variant={website.demoUrl ? "primary" : "accent"}
                  size="lg"
                  className="w-full flex-1 min-[400px]:w-auto"
                >
                  <span>Contact Me</span>
                  <ArrowUpRight className="h-4 w-4" />
                </StudioButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visual Multi-Viewport Showcase */}
      <section className="studio-container py-12 sm:py-16 lg:py-20">
        <Reveal>
          <WebsitePreview websiteName={website.name} gallery={website.gallery} />
        </Reveal>
      </section>

      {/* About This Website */}
      <section className="studio-container py-8 sm:py-10">
        <Reveal>
          <div className="mb-7 sm:mb-8">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent-strong)]">
              Architectural Overview
            </span>
            <h2 className="studio-section-title mt-2 font-semibold text-[var(--foreground)]">
              About This Website
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {narrativeItems.map((item) => (
              <div
                key={item.label}
                className="rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)] p-5 sm:p-7"
              >
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent-strong)]">
                  {item.label}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--foreground-secondary)] sm:text-[15px]">
                  {item.content}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Features & Technology Stack */}
      <section className="studio-container py-10 sm:py-14">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          <Reveal className="lg:col-span-7">
            <div className="h-full rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)] p-6 sm:rounded-[1.75rem] sm:p-8 lg:p-9">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent-strong)]">
                Included Capabilities
              </span>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--foreground)]">
                Key Features
              </h2>

              <ul className="mt-6 grid gap-3.5 sm:grid-cols-2">
                {website.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-3 text-sm leading-relaxed text-[var(--foreground-secondary)]"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)]">
                      <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-5">
            <div className="flex h-full flex-col justify-between rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)] p-6 sm:rounded-[1.75rem] sm:p-8 lg:p-9">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent-strong)]">
                  Engineering Stack
                </span>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--foreground)]">
                  Built With
                </h2>
                <div className="mt-5 flex flex-wrap gap-2">
                  {website.technologies.map((tech) => (
                    <TechnologyBadge key={tech} label={tech} size="md" />
                  ))}
                </div>
              </div>

              <dl className="mt-8 space-y-3 border-t border-[var(--border)] pt-6 text-xs">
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
            </div>
          </Reveal>
        </div>
      </section>

      {/* Flexible Package Options */}
      <section className="studio-container py-10 sm:py-12">
        <Reveal>
          <div className="mb-8">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent-strong)]">
              Licensing &amp; Delivery Options
            </span>
            <h2 className="studio-section-title mt-2 font-semibold text-[var(--foreground)]">
              Available Packages for {website.name}
            </h2>
          </div>

          <div
            className={`grid gap-6 ${
              website.packages.length === 1
                ? "max-w-2xl"
                : website.packages.length === 2
                  ? "md:grid-cols-2"
                  : "md:grid-cols-2 xl:grid-cols-3"
            }`}
          >
            {website.packages.map((pkg) => (
              <div
                key={pkg.id}
                className={`flex flex-col justify-between rounded-[1.5rem] border p-6 transition-shadow sm:rounded-[1.75rem] sm:p-7 ${
                  pkg.highlighted
                    ? "border-[var(--border-accent)] bg-gradient-to-b from-[var(--accent-soft)]/50 to-[var(--background-elevated)] shadow-[var(--shadow-card)]"
                    : "border-[var(--border)] bg-[var(--background-elevated)]"
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-semibold text-[var(--foreground)]">
                      {pkg.name}
                    </h3>
                    {pkg.badge && <Badge variant="accent">{pkg.badge}</Badge>}
                  </div>

                  <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border)] pb-4">
                    <span className="text-2xl font-semibold text-[var(--foreground)]">
                      {pkg.priceLabel}
                    </span>
                    <span className="font-mono text-xs text-[var(--muted)]">
                      {pkg.deliveryEstimate}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
                    {pkg.description}
                  </p>

                  <ul className="mt-5 space-y-2.5">
                    {pkg.includes.map((line) => (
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

                <div className="mt-7">
                  <StudioButton
                    href={`/contact?website=${website.slug}&package=${encodeURIComponent(pkg.name)}`}
                    variant={pkg.highlighted ? "accent" : "outline"}
                    size="lg"
                    className="w-full"
                  >
                    <span>Select &amp; Inquire</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </StudioButton>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Bottom Direct Inquiry Box */}
      <section className="studio-container py-10 sm:py-12">
        <Reveal>
          <div className="rounded-[1.75rem] border border-[#474B4F] bg-gradient-to-br from-[#242424] to-[#474B4F] px-5 py-10 text-[#FFFFFF] sm:rounded-[2rem] sm:px-10 sm:py-12 lg:px-12">
            <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <h2 className="studio-section-title font-semibold text-[#FFFFFF]">
                  Interested in this website?
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#D9D9D9] sm:text-base">
                  Message me directly on WhatsApp or send an email to discuss licensing,
                  branding customization, deployment, or a live walkthrough of{" "}
                  <strong className="text-[#FFFFFF]">{website.name}</strong>.
                </p>
              </div>

              <div className="flex flex-col gap-3 min-[460px]:flex-row min-[460px]:flex-wrap">
                <a
                  href={buildWhatsAppHref(whatsappText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#FFFFFF] px-6 text-sm font-semibold text-[#242424] transition-colors hover:bg-[#D9D9D9] active:scale-95 min-[460px]:w-auto"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Contact Me on WhatsApp</span>
                </a>

                <a
                  href={buildMailtoHref({
                    subject: emailSubject,
                    body: emailBody,
                  })}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[#9FA3A7]/45 bg-white/10 px-6 text-sm font-semibold text-[#FFFFFF] transition-colors hover:border-[#FFFFFF] hover:bg-white/20 min-[460px]:w-auto"
                >
                  <Mail className="h-4 w-4 text-[#D9D9D9]" />
                  <span>Send an Email</span>
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Related Websites */}
      {relatedWebsites.length > 0 && (
        <section className="studio-container pt-10 sm:pt-12">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent-strong)]">
                Continue Exploring
              </span>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--foreground)]">
                More Showroom Editions
              </h2>
            </div>
            <Link
              href="/websites"
              className="inline-flex min-h-10 items-center text-sm font-semibold text-[var(--accent-strong)] hover:underline"
            >
              View full catalog
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
            {relatedWebsites.map((site) => (
              <WebsiteCard key={site.id} website={site} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
