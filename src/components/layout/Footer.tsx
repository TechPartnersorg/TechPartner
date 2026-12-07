import Link from "next/link";
import { ArrowUpRight, Mail, MessageCircle } from "lucide-react";
import { buildMailtoHref, buildWhatsAppHref, studioConfig } from "@/config/studio";

const FOOTER_NAV = [
  { label: "Home", href: "/" },
  { label: "Websites", href: "/websites" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const FOOTER_SERVICES = [
  { label: "Ready-Made Websites", href: "/websites" },
  { label: "Custom Development", href: "/services#website-development" },
  { label: "E-commerce Architecture", href: "/services#ecommerce" },
  { label: "Interactive & Motion Sites", href: "/services#3d-interactive-websites" },
  { label: "Ongoing Maintenance", href: "/services#maintenance" },
];

export function Footer() {
  const currentYear = 2026;

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--background-elevated)]">
      <div className="studio-container safe-pb py-14 sm:py-16 lg:py-20">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand Column */}
          <div className="sm:col-span-2 lg:col-span-5">
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--surface)] font-serif text-lg font-semibold text-[var(--accent-strong)]">
                W
              </span>
              <span className="text-base font-semibold tracking-tight text-[var(--foreground)]">
                {studioConfig.name}
              </span>
            </Link>

            <p className="mt-5 max-w-md text-sm leading-relaxed text-[var(--muted)]">
              A digital showroom of ready-made websites and bespoke web development.
              Every release is engineered for architectural clarity, motion craft, and
              long-term reliability.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={buildWhatsAppHref(
                  "Hello Website Design Studio, I'd like to discuss a website."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--border-accent)] bg-[var(--accent-soft)] px-4 py-2 text-xs font-semibold text-[var(--accent-strong)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp</span>
              </a>

              <a
                href={buildMailtoHref({
                  subject: "Studio Inquiry — Website Design Studio",
                })}
                className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--accent)]"
              >
                <Mail className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{studioConfig.contact.email}</span>
              </a>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="lg:col-span-2">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-strong)]">
              Studio
            </h2>
            <ul className="mt-4 space-y-1.5">
              {FOOTER_NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-10 items-center text-sm text-[var(--muted)] transition-colors hover:text-[var(--foreground)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services Column */}
          <div className="lg:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-strong)]">
              Capabilities
            </h2>
            <ul className="mt-4 space-y-1.5">
              {FOOTER_SERVICES.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-10 items-center text-sm text-[var(--muted)] transition-colors hover:text-[var(--foreground)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct CTA Column */}
          <div className="sm:col-span-2 lg:col-span-2">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-strong)]">
              Commission
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
              Ready to launch a showroom site or commission a custom build?
            </p>
            <Link
              href="/contact"
              className="group mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--foreground)] transition-colors hover:text-[var(--accent-strong)]"
            >
              <span>Start a Project</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[var(--border)] pt-7 text-xs text-[var(--muted)] sm:flex-row sm:items-center">
          <p>
            © {currentYear} {studioConfig.name}. Crafted with Next.js &amp; TypeScript.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <Link
              href="/privacy"
              className="inline-flex min-h-10 items-center transition-colors hover:text-[var(--foreground)]"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="inline-flex min-h-10 items-center transition-colors hover:text-[var(--foreground)]"
            >
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
