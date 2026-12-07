"use client";

import { useEffect, useState } from "react";
import { formatINR, type InquiryRecord, type QuotationRecord, type AdminReviewRecord } from "@wds/shared";

type OverviewPayload = {
  summary: {
    totalInquiries: number;
    newInquiries: number;
    totalQuotations: number;
    approvedQuotationsValue: number;
    pendingReviews: number;
    totalWebsites: number;
    totalCustomers: number;
    activeProjects: number;
    completedProjects: number;
  };
  recentInquiries: InquiryRecord[];
  recentQuotes: QuotationRecord[];
  pendingReviews: AdminReviewRecord[];
};

export function OverviewTab() {
  const [data, setData] = useState<OverviewPayload | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/overview")
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to load dashboard overview");
        return (await res.json()) as OverviewPayload;
      })
      .then(setData)
      .catch((err: Error) => setError(err.message));
  }, []);

  if (error) {
    return (
      <div className="rounded-2xl border border-red-500/40 bg-red-500/10 p-4 text-xs text-red-300">
        {error}
      </div>
    );
  }

  if (!data) {
    return <div className="h-56 animate-pulse rounded-2xl bg-[var(--elevated)]" />;
  }

  const s = data.summary;
  const cards = [
    { label: "Total Inquiries", value: String(s.totalInquiries), sub: `${s.newInquiries} new` },
    { label: "Quotations Generated", value: String(s.totalQuotations), sub: "Immutable snapshots" },
    { label: "Approved Quote Value", value: formatINR(s.approvedQuotationsValue), sub: "Approved quotes only" },
    { label: "Pending Reviews", value: String(s.pendingReviews), sub: "Awaiting moderation" },
    { label: "Website Editions", value: String(s.totalWebsites), sub: "Active + draft catalog" },
    { label: "Customer Accounts", value: String(s.totalCustomers), sub: `${s.activeProjects} active / ${s.completedProjects} completed projects` },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-[var(--border)] bg-[var(--elevated)] p-5"
          >
            <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
              {card.label}
            </p>
            <p className="mt-2 text-2xl font-semibold text-[var(--fg)]">
              {card.value}
            </p>
            <p className="mt-1 text-xs text-[var(--accent-strong)]">{card.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--elevated)] p-5">
          <h2 className="text-base font-semibold text-[var(--fg)]">
            Recent Customer Inquiries
          </h2>
          {data.recentInquiries.length === 0 ? (
            <p className="mt-3 text-xs text-[var(--muted)]">No inquiries received yet.</p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {data.recentInquiries.map((inq) => (
                <li
                  key={inq.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[var(--fg)]">
                      {inq.name} ({inq.email})
                    </p>
                    <p className="truncate text-[var(--muted)]">
                      {inq.projectType} · {inq.budgetRange}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border border-[var(--border-strong)] px-2.5 py-0.5 font-mono text-[10px] uppercase text-[var(--accent-strong)]">
                    {inq.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--elevated)] p-5">
          <h2 className="text-base font-semibold text-[var(--fg)]">
            Recent Quotations &amp; Pending Reviews
          </h2>
          <div className="mt-4 space-y-4">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Latest Quotations ({data.recentQuotes.length})
              </h3>
              {data.recentQuotes.length === 0 ? (
                <p className="mt-1.5 text-xs text-[var(--muted)]">No quotations saved yet.</p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {data.recentQuotes.slice(0, 4).map((q) => (
                    <li
                      key={q.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
                    >
                      <span className="truncate">
                        <strong>{q.quoteNumber}</strong> · {q.customerName}
                      </span>
                      <span className="font-mono font-semibold text-[var(--accent-strong)]">
                        {formatINR(q.oneTimeTotal)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="border-t border-[var(--border)] pt-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Pending Reviews ({data.pendingReviews.length})
              </h3>
              {data.pendingReviews.length === 0 ? (
                <p className="mt-1.5 text-xs text-[var(--muted)]">All reviews moderated.</p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {data.pendingReviews.slice(0, 4).map((r) => (
                    <li
                      key={r.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
                    >
                      <span className="truncate">
                        {r.authorDisplayName}: {r.title}
                      </span>
                      <span className="font-mono text-[var(--accent-strong)]">
                        {r.rating}/5
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
