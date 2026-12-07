import { Suspense } from "react";
import type { Metadata } from "next";
import { studioConfig } from "@/config/studio";
import { CustomerAccountClient } from "@/components/reviews/CustomerAccountClient";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "Customer Portal & Verified Reviews",
  description: `Sign in to your ${studioConfig.name} customer account to track projects and submit verified client reviews.`,
  alternates: {
    canonical: "/account",
  },
};

export default function AccountPage() {
  return (
    <>
      <section className="border-b border-[var(--border)] bg-[var(--surface)]/35">
        <div className="studio-container py-10 sm:py-14">
          <Badge variant="accent">Customer Portal</Badge>
          <h1 className="studio-page-title mt-4 font-semibold text-[var(--foreground)]">
            Client Account &amp; Verified Reviews
          </h1>
          <p className="studio-lead-text mt-3 max-w-2xl text-[var(--muted)]">
            Sign in with your customer account to view completed studio projects and
            submit moderated feedback.
          </p>
        </div>
      </section>

      <section className="studio-container studio-section-y">
        <Suspense
          fallback={
            <div className="h-64 animate-pulse rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface)]" />
          }
        >
          <CustomerAccountClient />
        </Suspense>
      </section>
    </>
  );
}
