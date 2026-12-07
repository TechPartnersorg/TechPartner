import Link from "next/link";
import { CheckCircle2, MessageSquareQuote, Star } from "lucide-react";
import type { PublicReview, ReviewSummary } from "@/types/studio";
import { Badge } from "@/components/ui/Badge";

type WebsiteReviewsSectionProps = {
  reviews: PublicReview[];
  summary: ReviewSummary;
  websiteSlug?: string;
  websiteName?: string;
};

export function WebsiteReviewsSection({
  reviews,
  summary,
  websiteSlug,
  websiteName,
}: WebsiteReviewsSectionProps) {
  return (
    <section className="studio-container py-10 sm:py-12">
      <div className="rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface)]/35 p-6 sm:rounded-[1.75rem] sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-6 md:flex-row md:items-end">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent-strong)]">
              Verified Customer Reviews
            </span>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--foreground)]">
              {websiteName
                ? `Client Feedback for ${websiteName}`
                : "Verified Studio Reviews"}
            </h2>
            <p className="mt-1.5 text-sm text-[var(--muted)]">
              {summary.totalApproved > 0
                ? `${summary.averageRating} / 5 average across ${summary.totalApproved} moderated client review${summary.totalApproved === 1 ? "" : "s"}.`
                : "Only authenticated customers with completed projects may submit verified reviews."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {summary.totalApproved > 0 && (
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-accent)] bg-[var(--accent-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-strong)]">
                <Star className="h-3.5 w-3.5 fill-current" />
                <span>
                  {summary.averageRating.toFixed(1)} ({summary.totalApproved})
                </span>
              </div>
            )}

            <Link
              href={websiteSlug ? `/account?website=${websiteSlug}` : "/account"}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--background-elevated)] px-4 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--border-accent)]"
            >
              <span>Write a Verified Review</span>
            </Link>
          </div>
        </div>

        {reviews.length === 0 ? (
          <div className="py-10 text-center">
            <MessageSquareQuote className="mx-auto h-8 w-8 text-[var(--accent-strong)] opacity-75" />
            <p className="mt-3 text-sm font-medium text-[var(--foreground)]">
              No published reviews yet.
            </p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Verified reviews appear here once submitted by customers with completed
              projects and approved by moderation.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--background-elevated)] p-5"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1 text-[var(--accent-strong)]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            i < review.rating
                              ? "fill-current"
                              : "text-[var(--muted-subtle)] opacity-35"
                          }`}
                        />
                      ))}
                    </div>
                    {review.isVerifiedCustomer && (
                      <Badge variant="accent">
                        <CheckCircle2 className="h-3 w-3" />
                        <span>Verified Customer</span>
                      </Badge>
                    )}
                  </div>

                  <h3 className="mt-3 text-base font-semibold text-[var(--foreground)]">
                    {review.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--foreground-secondary)]">
                    {review.comment}
                  </p>

                  {review.adminResponse && (
                    <div className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--surface)]/75 p-3 text-xs">
                      <span className="font-semibold text-[var(--accent-strong)]">
                        Studio Response:
                      </span>{" "}
                      <span className="text-[var(--muted)]">
                        {review.adminResponse}
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3 text-[11px] text-[var(--muted)]">
                  <span className="font-medium text-[var(--foreground)]">
                    {review.authorDisplayName}
                    {review.websiteName ? ` · ${review.websiteName}` : ""}
                  </span>
                  <time dateTime={review.createdAt}>
                    {new Date(review.createdAt).toLocaleDateString("en-IN", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                      timeZone: "UTC",
                    })}
                  </time>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
