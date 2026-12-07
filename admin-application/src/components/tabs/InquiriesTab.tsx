"use client";

import { useEffect, useState } from "react";
import {
  formatINR,
  type InquiryRecord,
  type InquiryStatus,
  type QuotationRecord,
  type QuotationStatus,
} from "@wds/shared";

const INQUIRY_STATUSES: InquiryStatus[] = [
  "new",
  "in_review",
  "quoted",
  "in_progress",
  "completed",
  "closed",
];

const QUOTE_STATUSES: QuotationStatus[] = [
  "submitted",
  "reviewed",
  "approved",
  "expired",
  "archived",
];

export function InquiriesTab() {
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [quotations, setQuotations] = useState<QuotationRecord[]>([]);
  const [selected, setSelected] = useState<InquiryRecord | null>(null);
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<InquiryStatus>("new");
  const [followUpDate, setFollowUpDate] = useState("");
  const [feedback, setFeedback] = useState("");

  const loadData = async () => {
    const res = await fetch("/api/inquiries");
    if (!res.ok) return;
    const data = (await res.json()) as {
      inquiries: InquiryRecord[];
      quotations: QuotationRecord[];
    };
    setInquiries(data.inquiries || []);
    setQuotations(data.quotations || []);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/inquiries")
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            inquiries: InquiryRecord[];
            quotations: QuotationRecord[];
          } | null
        ) => {
          if (!active || !data) return;
          setInquiries(data.inquiries || []);
          setQuotations(data.quotations || []);
        }
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const selectInquiry = (inq: InquiryRecord) => {
    setSelected(inq);
    setStatus(inq.status);
    setNotes(inq.internalNotes || "");
    setFollowUpDate(inq.followUpDate || "");
    setFeedback("");
  };

  const handleUpdateInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    const res = await fetch(`/api/inquiries/${encodeURIComponent(selected.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        internalNotes: notes,
        followUpDate: followUpDate || null,
      }),
    });
    if (res.ok) {
      setFeedback("Inquiry updated.");
      await loadData();
    } else {
      setFeedback("Failed to update inquiry.");
    }
  };

  const handleQuoteStatus = async (quoteId: string, nextStatus: QuotationStatus) => {
    const res = await fetch(`/api/quotes/${encodeURIComponent(quoteId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      setFeedback(`Quotation updated to ${nextStatus}.`);
      await loadData();
    }
  };

  return (
    <div className="space-y-6 text-xs">
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="space-y-3 xl:col-span-6">
          <h2 className="text-base font-semibold text-[var(--fg)]">
            Customer Inquiries ({inquiries.length})
          </h2>
          {inquiries.length === 0 ? (
            <p className="rounded-2xl border border-[var(--border)] bg-[var(--elevated)] p-5 text-[var(--muted)]">
              No inquiries submitted yet.
            </p>
          ) : (
            inquiries.map((inq) => (
              <button
                key={inq.id}
                type="button"
                onClick={() => selectInquiry(inq)}
                className={`block w-full rounded-2xl border p-4 text-left transition-colors ${
                  selected?.id === inq.id
                    ? "border-[var(--accent-strong)] bg-[rgba(0,168,255,0.12)]"
                    : "border-[var(--border)] bg-[var(--elevated)] hover:border-[var(--border-strong)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[var(--fg)]">
                    {inq.name} · {inq.email}
                  </span>
                  <span className="rounded-full border border-[var(--border-strong)] px-2.5 py-0.5 font-mono text-[10px] uppercase text-[var(--accent-strong)]">
                    {inq.status}
                  </span>
                </div>
                <p className="mt-1 text-[var(--muted)]">
                  {inq.projectType} · {inq.budgetRange}
                  {inq.quotation
                    ? ` · Quote ${inq.quotation.quoteNumber} (${formatINR(inq.quotation.oneTimeTotal)})`
                    : ""}
                </p>
                <p className="mt-1.5 line-clamp-2 text-[var(--fg)]/85">
                  {inq.message}
                </p>
              </button>
            ))
          )}
        </div>

        <div className="xl:col-span-6">
          {!selected ? (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--elevated)] p-6 text-[var(--muted)]">
              Select an inquiry on the left to view full details, attached price breakdown
              snapshots, and internal CRM notes.
            </div>
          ) : (
            <form
              onSubmit={handleUpdateInquiry}
              className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--elevated)] p-5"
            >
              <div className="border-b border-[var(--border)] pb-3">
                <h3 className="text-base font-semibold text-[var(--fg)]">
                  {selected.name} ({selected.email})
                </h3>
                <p className="mt-1 text-[var(--muted)]">
                  {selected.projectType} · {selected.budgetRange}
                  {selected.phone ? ` · ${selected.phone}` : ""}
                </p>
              </div>

              <div>
                <p className="font-semibold text-[var(--fg)]">Brief</p>
                <p className="mt-1 whitespace-pre-wrap rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-[var(--fg)]/90">
                  {selected.message}
                </p>
              </div>

              {selected.technologyPreferences.length > 0 && (
                <div>
                  <p className="font-semibold text-[var(--fg)]">
                    Technology Preferences
                  </p>
                  <p className="mt-1 text-[var(--accent-strong)]">
                    {selected.technologyPreferences.join(", ")}
                  </p>
                </div>
              )}

              {selected.quotation && (
                <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-semibold text-[var(--accent-strong)]">
                      {selected.quotation.quoteNumber}
                    </span>
                    <span className="font-mono font-semibold text-[var(--fg)]">
                      One-Time: {formatINR(selected.quotation.oneTimeTotal)}
                    </span>
                  </div>
                  <ul className="space-y-1 text-[11px] text-[var(--muted)]">
                    {selected.quotation.breakdown.lineItems.map((li) => (
                      <li
                        key={`${li.itemType}-${li.referenceId}`}
                        className="flex justify-between"
                      >
                        <span>
                          {li.label} {li.includedInBase ? "(Included)" : ""}
                        </span>
                        <span className="font-mono">{formatINR(li.totalPrice)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[var(--muted)]">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as InquiryStatus)}
                    className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
                  >
                    {INQUIRY_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[var(--muted)]">
                    Follow-Up Date
                  </label>
                  <input
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[var(--muted)]">
                  Internal Studio Notes
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5 text-[var(--fg)]"
                />
              </div>

              {feedback && (
                <p className="text-[var(--accent-strong)]">{feedback}</p>
              )}

              <button
                type="submit"
                className="h-9 rounded-full bg-[var(--accent)] px-5 font-semibold text-[#030712] hover:bg-[var(--accent-strong)]"
              >
                Save Inquiry Update
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Standalone / All Quotations Ledger */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--elevated)] p-5">
        <h2 className="text-base font-semibold text-[var(--fg)]">
          Quotation Snapshots ({quotations.length})
        </h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                <th className="py-2 pr-3">Quote #</th>
                <th className="py-2 pr-3">Client</th>
                <th className="py-2 pr-3">Mode / Pages</th>
                <th className="py-2 pr-3">One-Time Total</th>
                <th className="py-2 pr-3">Recurring</th>
                <th className="py-2 pr-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {quotations.map((q) => (
                <tr key={q.id}>
                  <td className="py-2.5 pr-3 font-mono text-[var(--accent-strong)]">
                    {q.quoteNumber}
                  </td>
                  <td className="py-2.5 pr-3">
                    {q.customerName} ({q.customerEmail})
                  </td>
                  <td className="py-2.5 pr-3 text-[var(--muted)]">
                    {q.projectMode} · {q.requestedPages} pages
                  </td>
                  <td className="py-2.5 pr-3 font-mono font-semibold">
                    {formatINR(q.oneTimeTotal)}
                  </td>
                  <td className="py-2.5 pr-3 font-mono text-[var(--muted)]">
                    {q.recurringMonthlyTotal > 0
                      ? `${formatINR(q.recurringMonthlyTotal)}/mo`
                      : q.recurringAnnualTotal > 0
                        ? `${formatINR(q.recurringAnnualTotal)}/yr`
                        : "—"}
                  </td>
                  <td className="py-2.5">
                    <select
                      value={q.status}
                      onChange={(e) =>
                        handleQuoteStatus(q.id, e.target.value as QuotationStatus)
                      }
                      className="h-8 rounded border border-[var(--border)] bg-[var(--surface)] px-2 text-[var(--fg)]"
                    >
                      {QUOTE_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
