"use client";

import { useEffect, useState } from "react";
import type { AdminReviewRecord, ReviewModerationStatus } from "@wds/shared";

export function ReviewsTab() {
  const [reviews, setReviews] = useState<AdminReviewRecord[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [msg, setMsg] = useState("");

  const loadReviews = async () => {
    const query = filter !== "all" ? `?status=${encodeURIComponent(filter)}` : "";
    const res = await fetch(`/api/reviews${query}`);
    if (!res.ok) return;
    const data = (await res.json()) as { reviews: AdminReviewRecord[] };
    setReviews(data.reviews || []);
  };

  useEffect(() => {
    let active = true;
    const query = filter !== "all" ? `?status=${encodeURIComponent(filter)}` : "";
    fetch(`/api/reviews${query}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { reviews: AdminReviewRecord[] } | null) => {
        if (active && data) setReviews(data.reviews || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [filter]);

  const moderate = async (
    reviewId: string,
    updates: {
      moderationStatus?: ReviewModerationStatus;
      isVerifiedCustomer?: boolean;
      adminResponse?: string;
    }
  ) => {
    const res = await fetch(`/api/reviews/${encodeURIComponent(reviewId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    if (res.ok) {
      setMsg("Review moderation saved.");
      await loadReviews();
    }
  };

  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-[var(--fg)]">
          Review Moderation ({reviews.length})
        </h2>
        <div className="flex gap-1.5">
          {["all", "pending", "approved", "rejected", "hidden"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`rounded-full border px-3 py-1 capitalize ${
                filter === st
                  ? "border-[var(--accent-strong)] bg-[var(--accent)] font-semibold text-[#030712]"
                  : "border-[var(--border)] bg-[var(--elevated)] text-[var(--muted)]"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {msg && (
        <p className="rounded-xl border border-[var(--border-strong)] bg-[rgba(0,168,255,0.12)] px-4 py-2 text-[var(--accent-strong)]">
          {msg}
        </p>
      )}

      {reviews.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--elevated)] p-6 text-[var(--muted)]">
          No customer reviews match the selected filter.
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((rev) => (
            <ReviewModerationCard
              key={rev.id}
              review={rev}
              onModerate={moderate}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ReviewModerationCard({
  review,
  onModerate,
}: {
  review: AdminReviewRecord;
  onModerate: (
    id: string,
    updates: {
      moderationStatus?: ReviewModerationStatus;
      isVerifiedCustomer?: boolean;
      adminResponse?: string;
    }
  ) => void;
}) {
  const [reply, setReply] = useState(review.adminResponse || "");

  return (
    <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--elevated)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-semibold text-[var(--fg)]">{review.title}</span>{" "}
          <span className="font-mono text-[var(--accent-strong)]">
            ({review.rating}/5 ★)
          </span>
          <p className="mt-0.5 text-[var(--muted)]">
            By {review.authorDisplayName} ({review.customerEmail}) ·{" "}
            {review.websiteName || review.projectTitle || "General Studio"} ·{" "}
            {review.isVerifiedCustomer ? "Verified Project" : "Unverified"}
          </p>
        </div>

        <span className="rounded-full border border-[var(--border-strong)] px-3 py-0.5 font-mono uppercase text-[var(--accent-strong)]">
          {review.moderationStatus}
        </span>
      </div>

      <p className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-[var(--fg)]/90">
        {review.comment}
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() =>
            onModerate(review.id, { moderationStatus: "approved" })
          }
          className="rounded-full bg-emerald-500/20 px-3.5 py-1.5 font-semibold text-emerald-300 hover:bg-emerald-500/30"
        >
          Approve
        </button>
        <button
          type="button"
          onClick={() =>
            onModerate(review.id, { moderationStatus: "rejected" })
          }
          className="rounded-full bg-red-500/20 px-3.5 py-1.5 font-semibold text-red-300 hover:bg-red-500/30"
        >
          Reject
        </button>
        <button
          type="button"
          onClick={() => onModerate(review.id, { moderationStatus: "hidden" })}
          className="rounded-full border border-[var(--border)] px-3.5 py-1.5 text-[var(--muted)]"
        >
          Hide
        </button>
        <button
          type="button"
          onClick={() =>
            onModerate(review.id, {
              isVerifiedCustomer: !review.isVerifiedCustomer,
            })
          }
          className="rounded-full border border-[var(--border-strong)] px-3.5 py-1.5 text-[var(--accent-strong)]"
        >
          {review.isVerifiedCustomer ? "Unmark Verified" : "Mark Verified"}
        </button>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          placeholder="Official studio response..."
          className="h-9 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
        />
        <button
          type="button"
          onClick={() => onModerate(review.id, { adminResponse: reply })}
          className="h-9 rounded-full bg-[var(--accent)] px-4 font-semibold text-[#030712]"
        >
          Save Reply
        </button>
      </div>
    </div>
  );
}
