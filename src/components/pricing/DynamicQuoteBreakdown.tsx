"use client";

import { AlertCircle, CheckCircle2, Info, Sparkles } from "lucide-react";
import { formatINR } from "@/lib/format";
import type { PriceBreakdown } from "@/types/studio";
import { AnimatedINR } from "@/components/animations/AnimatedINR";
import { Badge } from "@/components/ui/Badge";

type DynamicQuoteBreakdownProps = {
  breakdown: PriceBreakdown | null;
  loading?: boolean;
  error?: string | null;
  compact?: boolean;
};

export function DynamicQuoteBreakdown({
  breakdown,
  loading = false,
  error = null,
  compact = false,
}: DynamicQuoteBreakdownProps) {
  if (error) {
    return (
      <div
        role="alert"
        className="flex items-start gap-2.5 rounded-2xl border border-red-500/40 bg-red-500/10 p-4 text-xs text-red-600 dark:text-red-300"
      >
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{error}</span>
      </div>
    );
  }

  if (!breakdown) {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--background-elevated)] p-5 text-xs text-[var(--muted)]">
        Calculating server-verified quotation breakdown...
      </div>
    );
  }

  const includedItems = breakdown.lineItems.filter((item) => item.includedInBase);
  const chargeableOneTime = breakdown.lineItems.filter(
    (item) =>
      !item.includedInBase &&
      (item.billingCycle === "one_time" ||
        item.billingCycle === "per_page" ||
        item.billingCycle === "discount")
  );
  const recurringItems = breakdown.lineItems.filter(
    (item) =>
      !item.includedInBase &&
      (item.billingCycle === "monthly" ||
        item.billingCycle === "annual" ||
        item.billingCycle === "custom_quote")
  );

  return (
    <div
      className={`border border-[var(--border-accent)] bg-[var(--background-elevated)] shadow-[var(--shadow-card)] ${
        compact ? "rounded-[1.35rem] p-4 sm:p-5" : "rounded-[1.5rem] p-6 sm:p-7"
      }`}
    >
      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] ${
          compact ? "pb-3" : "pb-4"
        }`}
      >
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--accent-strong)]">
            Server-Verified Quotation Breakdown
          </span>
          <h3
            className={`mt-1 font-semibold text-[var(--foreground)] ${
              compact ? "text-base" : "text-lg"
            }`}
          >
            {breakdown.baseLabel}
          </h3>
        </div>
        <Badge variant="accent">
          {loading ? "Recalculating..." : `${breakdown.requestedPages} Pages`}
        </Badge>
      </div>

      {/* Itemized One-Time Breakdown */}
      <div className={compact ? "mt-3 space-y-2" : "mt-4 space-y-2.5"}>
        {chargeableOneTime.map((item) => (
          <div
            key={`${item.itemType}-${item.referenceId}`}
            className="flex items-start justify-between gap-3 text-xs"
          >
            <div className="min-w-0">
              <span className="font-medium text-[var(--foreground)]">
                {item.label}
              </span>
              {item.notes && (
                <span className="block text-[11px] text-[var(--muted)]">
                  {item.notes}
                </span>
              )}
            </div>
            <span
              className={`shrink-0 font-mono font-semibold ${
                item.totalPrice < 0
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-[var(--foreground)]"
              }`}
            >
              {item.totalPrice < 0
                ? `-${formatINR(Math.abs(item.totalPrice))}`
                : formatINR(item.totalPrice)}
            </span>
          </div>
        ))}
      </div>

      {/* Already Included Capabilities (Zero Double-Charge) */}
      {includedItems.length > 0 && (
        <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--surface)]/75 p-3">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--accent-strong)]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Included in Base Package (Not Charged Twice)</span>
          </p>
          <ul className="mt-2 space-y-1">
            {includedItems.map((item) => (
              <li
                key={`inc-${item.referenceId}`}
                className="flex items-center justify-between text-xs text-[var(--foreground-secondary)]"
              >
                <span>{item.label}</span>
                <span className="font-mono text-[11px] text-[var(--accent-strong)]">
                  Included · ₹0
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Totals */}
      <div
        className={`space-y-2 border-t border-[var(--border)] ${
          compact ? "mt-4 pt-3.5" : "mt-5 space-y-2.5 pt-4"
        }`}
      >
        {breakdown.oneTimeDiscount > 0 && (
          <div className="flex items-center justify-between text-xs text-[var(--muted)]">
            <span>One-Time Subtotal</span>
            <span className="font-mono">{formatINR(breakdown.oneTimeSubtotal)}</span>
          </div>
        )}

        <div className="flex items-baseline justify-between gap-3">
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
            Total One-Time Development
          </span>
          <span
            className={`font-mono font-semibold text-[var(--foreground)] ${
              compact ? "text-xl" : "text-2xl"
            }`}
          >
            <AnimatedINR value={breakdown.oneTimeTotal} />
          </span>
        </div>

        {(breakdown.recurringMonthlyTotal > 0 ||
          breakdown.recurringAnnualTotal > 0 ||
          recurringItems.length > 0) && (
          <div className="space-y-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)]/65 p-3">
            <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--accent-strong)]">
              Separate Recurring / Custom Charges
            </span>
            {breakdown.recurringMonthlyTotal > 0 && (
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--foreground-secondary)]">
                  Monthly Recurring
                </span>
                <span className="font-mono font-semibold text-[var(--foreground)]">
                  {formatINR(breakdown.recurringMonthlyTotal)} / month
                </span>
              </div>
            )}
            {breakdown.recurringAnnualTotal > 0 && (
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--foreground-secondary)]">
                  Annual Recurring
                </span>
                <span className="font-mono font-semibold text-[var(--foreground)]">
                  {formatINR(breakdown.recurringAnnualTotal)} / year
                </span>
              </div>
            )}
            {breakdown.customQuoteRequired && (
              <div className="flex items-start gap-1.5 text-[11px] text-[var(--accent-strong)]">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  Custom quotation required for:{" "}
                  {breakdown.customQuoteItems.join(", ")}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Separate Third-Party Costs & Hosting Notice */}
      {breakdown.thirdPartyCostNotes.length > 0 && (
        <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--surface)]/45 p-3 text-[11px] leading-relaxed text-[var(--muted)]">
          <p className="flex items-center gap-1.5 font-semibold text-[var(--foreground-secondary)]">
            <Info className="h-3.5 w-3.5 shrink-0 text-[var(--accent-strong)]" />
            <span>Separate Third-Party / Infrastructure Costs</span>
          </p>
          <ul className="mt-1.5 list-disc space-y-1 pl-4">
            {breakdown.thirdPartyCostNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
