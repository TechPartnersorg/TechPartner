import { Suspense } from "react";
import type { Metadata } from "next";
import { studioConfig } from "@/config/studio";
import { loadPublicReviewsBundle } from "@/lib/server-data";
import { WebsiteReviewsSection } from "@/components/reviews/WebsiteReviewsSection";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "Client Reviews",
  description: `Read verified, moderated customer reviews for ${studioConfig.name} projects and ready-made websites.`,
  alternates: {
    canonical: "/reviews",
  },
};

async function LiveReviewsContent() {
  const { reviews, summary } = await loadPublicReviewsBundle();
  return <WebsiteReviewsSection reviews={reviews} summary={summary} />;
}

export default function ReviewsPage() {
  return (
    <>
      <section className="border-b border-[var(--border)] bg-[var(--surface)]/35">
        <div className="studio-container py-10 sm:py-14">
          <Badge variant="accent">Verified Client Feedback</Badge>
          <h1 className="studio-page-title mt-4 font-semibold text-[var(--foreground)]">
            Customer Reviews &amp; Ratings
          </h1>
          <p className="studio-lead-text mt-3 max-w-2xl text-[var(--muted)]">
            Every review listed here comes exclusively from authenticated customers with
            completed projects and undergoes moderation before publication.
          </p>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="studio-container py-12">
            <div className="h-64 animate-pulse rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface)]" />
          </div>
        }
      >
        <LiveReviewsContent />
      </Suspense>
    </>
  );
}
