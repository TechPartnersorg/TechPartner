import type { Metadata } from "next";
import Link from "next/link";
import { studioConfig } from "@/config/studio";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy notice and data handling practices for ${studioConfig.name}.`,
  alternates: {
    canonical: "/privacy",
  },
};

export default function PrivacyPage() {
  return (
    <article className="studio-container studio-section-y">
      <div className="mx-auto max-w-4xl">
        <Badge variant="outline">Legal</Badge>
        <h1 className="studio-page-title mt-4 font-semibold text-[var(--foreground)]">
          Privacy Policy
        </h1>
        <p className="mt-3 font-mono text-xs text-[var(--muted)]">
          Last updated: {studioConfig.legal.lastUpdated} · {studioConfig.legal.ownerEntity}
        </p>

        <div className="mt-10 space-y-8 text-sm leading-relaxed text-[var(--foreground-secondary)] sm:text-base">
          <section>
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              1. Overview &amp; No User Accounts
            </h2>
            <p className="mt-2.5 text-[var(--muted)]">
              {studioConfig.name} operates as a public digital showroom and studio inquiry
              platform. This website does not require user registration, user logins,
              customer accounts, or online payment processing.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              2. Local Preferences
            </h2>
            <p className="mt-2.5 text-[var(--muted)]">
              Your visual appearance selection (System, Light, or Dark theme) is stored
              locally in your browser&apos;s <code>localStorage</code> solely to preserve
              your preference between visits. It is not used for cross-site tracking or
              advertising.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              3. Voluntary Contact Inquiries
            </h2>
            <p className="mt-2.5 text-[var(--muted)]">
              When you contact the studio via email, WhatsApp, or the optional inquiry
              brief, the information you provide (such as your name, email address, and
              project details) is used strictly to evaluate and respond to your website
              request.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              4. External Previews &amp; Third-Party Links
            </h2>
            <p className="mt-2.5 text-[var(--muted)]">
              Clicking external links such as WhatsApp, your email application, or deployed
              live website demos navigates away from this showroom to services governed by
              their own privacy policies.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              5. Contact Regarding Privacy
            </h2>
            <p className="mt-2.5 text-[var(--muted)]">
              For questions regarding your inquiry data or removal requests, contact{" "}
              <a
                href={`mailto:${studioConfig.contact.email}`}
                className="break-all text-[var(--accent-strong)] underline"
              >
                {studioConfig.contact.email}
              </a>{" "}
              or visit the{" "}
              <Link href="/contact" className="text-[var(--accent-strong)] underline">
                Contact page
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </article>
  );
}
