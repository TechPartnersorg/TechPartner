"use client";

import { useEffect, useState } from "react";
import type { AnalyticsSummaryReport, AnalyticsTimeRange } from "@wds/shared";

const RANGE_OPTIONS: Array<{ value: AnalyticsTimeRange; label: string }> = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "7d", label: "Last 7 Days" },
  { value: "30d", label: "Last 30 Days" },
  { value: "90d", label: "Last 90 Days" },
  { value: "custom", label: "Custom Range" },
];

export function AnalyticsTab() {
  const [range, setRange] = useState<AnalyticsTimeRange>("30d");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [report, setReport] = useState<AnalyticsSummaryReport | null>(null);

  useEffect(() => {
    if (range === "custom" && (!fromDate || !toDate)) return;
    let active = true;
    const params = new URLSearchParams({ range });
    if (range === "custom") {
      params.set("from", fromDate);
      params.set("to", toDate);
    }

    fetch(`/api/analytics?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { report: AnalyticsSummaryReport } | null) => {
        if (active && data?.report) setReport(data.report);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [range, fromDate, toDate]);

  return (
    <div className="space-y-6 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[var(--fg)]">
            Website Visitor &amp; Project Analytics
          </h2>
          <p className="mt-1 text-[var(--muted)]">
            Privacy-conscious first-party traffic telemetry. Automated bots filtered;
            zero fabricated counts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setRange(opt.value)}
              className={`rounded-full border px-3 py-1.5 font-medium ${
                range === opt.value
                  ? "border-[var(--accent-strong)] bg-[var(--accent)] text-[#030712]"
                  : "border-[var(--border)] bg-[var(--elevated)] text-[var(--muted)]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {range === "custom" && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--elevated)] p-4">
          <label className="text-[var(--muted)]">
            From:{" "}
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="ml-1 h-8 rounded border border-[var(--border)] bg-[var(--surface)] px-2 text-[var(--fg)]"
            />
          </label>
          <label className="text-[var(--muted)]">
            To:{" "}
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="ml-1 h-8 rounded border border-[var(--border)] bg-[var(--surface)] px-2 text-[var(--fg)]"
            />
          </label>
        </div>
      )}

      {!report ? (
        <div className="h-56 animate-pulse rounded-2xl bg-[var(--elevated)]" />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Total Visitors (Sessions)", value: report.overview.totalVisitors },
              { label: "Unique Visitors", value: report.overview.uniqueVisitors },
              { label: "Total Page Views", value: report.overview.totalPageViews },
              { label: "Sessions", value: report.overview.sessions },
              { label: "New Visitors", value: report.overview.newVisitors },
              { label: "Returning Visitors", value: report.overview.returningVisitors },
              {
                label: "Avg Session Duration",
                value: `${report.overview.avgSessionDurationSeconds}s`,
              },
              {
                label: "Single-Page Bounce Rate",
                value: `${report.overview.bounceRatePercent}%`,
              },
            ].map((m) => (
              <div
                key={m.label}
                className="rounded-2xl border border-[var(--border)] bg-[var(--elevated)] p-4"
              >
                <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">
                  {m.label}
                </p>
                <p className="mt-1.5 text-2xl font-semibold text-[var(--fg)]">
                  {m.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--elevated)] p-5">
              <h3 className="text-sm font-semibold text-[var(--fg)]">
                Key Section Breakdown
              </h3>
              <dl className="mt-3 space-y-2">
                <div className="flex justify-between">
                  <dt className="text-[var(--muted)]">Homepage Views</dt>
                  <dd className="font-mono font-semibold">{report.pageBreakdown.homepageViews}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[var(--muted)]">Website Portfolio Views</dt>
                  <dd className="font-mono font-semibold">{report.pageBreakdown.portfolioViews}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[var(--muted)]">Individual Project Views</dt>
                  <dd className="font-mono font-semibold">{report.pageBreakdown.projectDetailViews}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[var(--muted)]">Services Page Views</dt>
                  <dd className="font-mono font-semibold">{report.pageBreakdown.servicePageViews}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[var(--muted)]">Contact Page Visits</dt>
                  <dd className="font-mono font-semibold">{report.pageBreakdown.contactPageViews}</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--elevated)] p-5">
              <h3 className="text-sm font-semibold text-[var(--fg)]">
                Most Visited Pages
              </h3>
              {report.mostVisitedPages.length === 0 ? (
                <p className="mt-3 text-[var(--muted)]">No page views recorded in range.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {report.mostVisitedPages.map((p) => (
                    <li key={p.path} className="flex justify-between gap-2">
                      <span className="truncate font-mono">{p.path}</span>
                      <span className="font-mono text-[var(--accent-strong)]">
                        {p.views} views ({p.uniqueVisitors} uniq)
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--elevated)] p-5">
              <h3 className="text-sm font-semibold text-[var(--fg)]">
                Least Visited Pages
              </h3>
              {report.leastVisitedPages.length === 0 ? (
                <p className="mt-3 text-[var(--muted)]">No page views recorded in range.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {report.leastVisitedPages.map((p) => (
                    <li key={p.path} className="flex justify-between gap-2">
                      <span className="truncate font-mono">{p.path}</span>
                      <span className="font-mono text-[var(--muted)]">
                        {p.views} views
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--elevated)] p-5">
            <h3 className="text-sm font-semibold text-[var(--fg)]">
              Portfolio Website Attention &amp; Project Analytics
            </h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                    <th className="py-2 pr-3">Website Edition</th>
                    <th className="py-2 pr-3">Slug</th>
                    <th className="py-2 pr-3 text-right">Total Views</th>
                    <th className="py-2 pr-3 text-right">Unique Visitors</th>
                    <th className="py-2 text-right">Quote Calculations</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {report.projectAnalytics.map((p) => (
                    <tr key={p.websiteSlug}>
                      <td className="py-2 pr-3 font-medium text-[var(--fg)]">
                        {p.websiteName}
                      </td>
                      <td className="py-2 pr-3 font-mono text-[var(--muted)]">
                        /websites/{p.websiteSlug}
                      </td>
                      <td className="py-2 pr-3 text-right font-mono font-semibold text-[var(--accent-strong)]">
                        {p.totalViews}
                      </td>
                      <td className="py-2 pr-3 text-right font-mono">
                        {p.uniqueVisitors}
                      </td>
                      <td className="py-2 text-right font-mono">
                        {p.quoteCalculations}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
