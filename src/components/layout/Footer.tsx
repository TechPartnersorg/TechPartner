import Link from "next/link";
import { ArrowUpRight, Mail, MessageCircle } from "lucide-react";
import { buildMailtoHref, buildWhatsAppHref, studioConfig } from "@/config/studio";
import { GsapGlowLine } from "@/components/animations/GsapGlowLine";
import { BrandLogo } from "@/components/branding/BrandLogo";

const FOOTER_NAV = [
  { label: "Home", href: "/" },
  { label: "Websites", href: "/websites" },
  { label: "Services", href: "/services" },
  { label: "Guides & Blog", href: "/blog" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const FOOTER_SERVICES = [
  { label: "Website Design", href: "/services/website-design" },
  { label: "Custom Development", href: "/services/website-development" },
  { label: "E-commerce Stores", href: "/services/ecommerce" },
  { label: "Web & Mobile Apps", href: "/services/web-applications" },
  { label: "API & AI Integrations", href: "/services/api-integration" },
  { label: "Maintenance Plans", href: "/services/maintenance" },
];

export function Footer() {
  const currentYear = 2026;

  return (
    <footer className="relative border-t border-[var(--border)] bg-[var(--background-secondary)]">
      <GsapGlowLine />
      <div className="studio-container pt-7 pb-[max(1.1rem,env(safe-area-inset-bottom))] sm:pt-8 sm:pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-12 lg:gap-6">
          {/* Brand Column */}
          <div className="sm:col-span-2 lg:col-span-5">
            <Link href="/" className="inline-flex items-center">
              <BrandLogo variant="lockup" size="sm" />
            </Link>

            <p className="mt-3 max-w-sm text-xs leading-relaxed text-[var(--muted)] sm:text-[13px]">
              A digital showroom of ready-made websites and custom web engineering.
              Every release is built for performance, futuristic clarity, and long-term
              reliability.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={buildWhatsAppHref(
                  "Hello TechPartners, I'd like to discuss a website."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[var(--border-accent)] bg-[var(--accent-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-strong)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp</span>
              </a>

              <a
                href={buildMailtoHref({
                  subject: "Studio Inquiry — TechPartners",
                })}
                className="inline-flex min-h-9 max-w-full items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--background-elevated)] px-3.5 py-1.5 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--border-accent)]"
              >
                <Mail className="h-3.5 w-3.5 shrink-0 text-[var(--accent-strong)]" />
                <span className="truncate">{studioConfig.contact.email}</span>
              </a>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="lg:col-span-2">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[var(--accent-strong)]">
              Studio
            </h2>
            <ul className="mt-2.5 space-y-0.5">
              {FOOTER_NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center py-1 text-xs text-[var(--muted)] transition-colors hover:text-[var(--foreground)] sm:text-[13px]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services Column */}
          <div className="lg:col-span-3">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[var(--accent-strong)]">
              Capabilities
            </h2>
            <ul className="mt-2.5 space-y-0.5">
              {FOOTER_SERVICES.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center py-1 text-xs text-[var(--muted)] transition-colors hover:text-[var(--foreground)] sm:text-[13px]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct CTA Column */}
          <div className="sm:col-span-2 lg:col-span-2">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[var(--accent-strong)]">
              Commission
            </h2>
            <p className="mt-2.5 text-xs leading-relaxed text-[var(--muted)] sm:text-[13px]">
              Ready to launch a showroom site or commission a custom build?
            </p>
            <Link
              href="/contact"
              className="group mt-2.5 inline-flex items-center gap-1.5 py-1 text-xs font-semibold text-[var(--foreground)] transition-colors hover:text-[var(--accent-strong)] sm:text-[13px]"
            >
              <span>Get Started</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[var(--accent-strong)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="mt-6 flex flex-col items-start justify-between gap-2.5 border-t border-[var(--border)] pt-4 text-[11px] text-[var(--muted)] sm:flex-row sm:items-center">
          <p>
            © {currentYear} {studioConfig.legal.ownerEntity}. All rights reserved. Built with
            Next.js &amp; TypeScript.
          </p>
          <div className="flex flex-wrap items-center gap-4 sm:gap-5">
            <Link
              href="/privacy"
              className="inline-flex items-center py-0.5 transition-colors hover:text-[var(--foreground)]"
            >
              Privacy Policy
            </Link>
            <Link
              href="/privacy#cookies"
              className="inline-flex items-center py-0.5 transition-colors hover:text-[var(--foreground)]"
            >
              Cookies &amp; Storage
            </Link>
            <Link
              href="/terms"
              className="inline-flex items-center py-0.5 transition-colors hover:text-[var(--foreground)]"
            >
              Terms &amp; Conditions
            </Link>
            <Link
              href="/terms#opensource"
              className="inline-flex items-center py-0.5 transition-colors hover:text-[var(--foreground)]"
            >
              IP &amp; Attributions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
