"use client";

import { useEffect, useState } from "react";
import {
  formatINR,
  type ConfigurableFeature,
  type DiscountRule,
  type MaintenancePlanConfig,
  type PricingRulesConfig,
} from "@wds/shared";

type PricingPayload = {
  rules: PricingRulesConfig;
  features: ConfigurableFeature[];
  maintenancePlans: MaintenancePlanConfig[];
  discounts: DiscountRule[];
};

export function PricingTab() {
  const [data, setData] = useState<PricingPayload | null>(null);
  const [rules, setRules] = useState<PricingRulesConfig | null>(null);
  const [statusMsg, setStatusMsg] = useState("");
  const [error, setError] = useState("");

  // New/Edit Discount state
  const [discCode, setDiscCode] = useState("");
  const [discName, setDiscName] = useState("");
  const [discValue, setDiscValue] = useState("10");
  const [discType, setDiscType] = useState<"percentage" | "fixed">("percentage");
  const [discMinSubtotal, setDiscMinSubtotal] = useState("10000");

  const refreshPricing = async () => {
    try {
      const res = await fetch("/api/pricing");
      const json = (await res.json()) as PricingPayload & { error?: string };
      if (!res.ok) throw new Error(json.error || "Failed to load pricing.");
      setData(json);
      setRules(json.rules);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/pricing")
      .then(async (res) => {
        const json = (await res.json()) as PricingPayload & { error?: string };
        if (!res.ok) throw new Error(json.error || "Failed to load pricing.");
        return json;
      })
      .then((json) => {
        if (!active) return;
        setData(json);
        setRules(json.rules);
      })
      .catch((e: Error) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, []);

  const saveGlobalRules = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rules) return;
    setStatusMsg("");
    setError("");
    const res = await fetch("/api/pricing", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_rules", rules }),
    });
    const out = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(out.error || "Unable to update rules.");
      return;
    }
    setStatusMsg("Global custom pricing rules updated.");
    await refreshPricing();
  };

  const updateFeaturePrice = async (
    feat: ConfigurableFeature,
    newPrice: number,
    availability: ConfigurableFeature["availability"]
  ) => {
    setStatusMsg("");
    setError("");
    const res = await fetch("/api/pricing", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "upsert_feature",
        ...feat,
        price: newPrice,
        availability,
      }),
    });
    if (!res.ok) {
      const out = (await res.json()) as { error?: string };
      setError(out.error || "Failed to update feature.");
      return;
    }
    setStatusMsg(`Updated "${feat.name}" to ${formatINR(newPrice)}.`);
    await refreshPricing();
  };

  const updateMaintenancePlan = async (
    plan: MaintenancePlanConfig,
    newPrice: number,
    newHours: number,
    isAvailable: boolean
  ) => {
    setStatusMsg("");
    setError("");
    const res = await fetch("/api/pricing", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "upsert_maintenance",
        ...plan,
        price: newPrice,
        includedSupportHours: newHours,
        isAvailable,
      }),
    });
    if (!res.ok) {
      const out = (await res.json()) as { error?: string };
      setError(out.error || "Failed to update maintenance plan.");
      return;
    }
    setStatusMsg(`Updated maintenance plan "${plan.name}".`);
    await refreshPricing();
  };

  const saveDiscount = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg("");
    setError("");
    const res = await fetch("/api/pricing", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "upsert_discount",
        code: discCode,
        name: discName,
        description: `${discValue}${discType === "percentage" ? "%" : " INR"} promotional offer`,
        discountType: discType,
        value: Number(discValue),
        minSubtotal: Number(discMinSubtotal),
        appliesTo: "all",
        isActive: true,
      }),
    });
    if (!res.ok) {
      const out = (await res.json()) as { error?: string };
      setError(out.error || "Failed to save discount.");
      return;
    }
    setStatusMsg(`Saved discount code ${discCode.toUpperCase()}.`);
    setDiscCode("");
    setDiscName("");
    await refreshPricing();
  };

  if (!data || !rules) {
    return <div className="h-64 animate-pulse rounded-2xl bg-[var(--elevated)]" />;
  }

  return (
    <div className="space-y-6 text-xs">
      {statusMsg && (
        <div className="rounded-xl border border-[var(--border-strong)] bg-[rgba(0,168,255,0.12)] px-4 py-2.5 text-[var(--accent-strong)]">
          {statusMsg}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-red-300">
          {error}
        </div>
      )}

      {/* Global Custom Base & Page Rules */}
      <form
        onSubmit={saveGlobalRules}
        className="rounded-2xl border border-[var(--border)] bg-[var(--elevated)] p-5 space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[var(--fg)]">
            Base Pricing &amp; Page Rules (INR)
          </h2>
          <button
            type="submit"
            className="rounded-full bg-[var(--accent)] px-4 py-1.5 font-semibold text-[#030712] hover:bg-[var(--accent-strong)]"
          >
            Save Rules
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div>
            <label className="mb-1 block text-[var(--muted)]">Custom Base Price</label>
            <input
              type="number"
              value={rules.customBasePrice}
              onChange={(e) =>
                setRules({ ...rules, customBasePrice: Number(e.target.value) })
              }
              className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[var(--muted)]">Included Pages</label>
            <input
              type="number"
              value={rules.customIncludedPages}
              onChange={(e) =>
                setRules({
                  ...rules,
                  customIncludedPages: Number(e.target.value),
                })
              }
              className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[var(--muted)]">Extra Page Rate</label>
            <input
              type="number"
              value={rules.additionalPagePrice}
              onChange={(e) =>
                setRules({
                  ...rules,
                  additionalPagePrice: Number(e.target.value),
                })
              }
              className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[var(--muted)]">Ready-Made Extra Page</label>
            <input
              type="number"
              value={rules.readyMadeAdditionalPagePrice}
              onChange={(e) =>
                setRules({
                  ...rules,
                  readyMadeAdditionalPagePrice: Number(e.target.value),
                })
              }
              className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[var(--muted)]">Custom Section Rate</label>
            <input
              type="number"
              value={rules.customSectionPrice}
              onChange={(e) =>
                setRules({ ...rules, customSectionPrice: Number(e.target.value) })
              }
              className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[var(--muted)]">Quote Validity (Days)</label>
            <input
              type="number"
              value={rules.quoteValidityDays}
              onChange={(e) =>
                setRules({ ...rules, quoteValidityDays: Number(e.target.value) })
              }
              className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
            />
          </div>
        </div>
      </form>

      {/* Feature & Integration Pricing Table */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--elevated)] p-5">
        <h2 className="text-base font-semibold text-[var(--fg)]">
          Configurable Features &amp; Integrations ({data.features.length})
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                <th className="py-2 pr-3">Feature</th>
                <th className="py-2 pr-3">Category</th>
                <th className="py-2 pr-3">Billing Model</th>
                <th className="py-2 pr-3">Price (INR)</th>
                <th className="py-2 pr-3">Availability</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {data.features.map((feat) => (
                <FeatureRow
                  key={feat.id}
                  feature={feat}
                  onSave={updateFeaturePrice}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Maintenance Plans Editor */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--elevated)] p-5">
        <h2 className="text-base font-semibold text-[var(--fg)]">
          Maintenance Plans ({data.maintenancePlans.length})
        </h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {data.maintenancePlans.map((plan) => (
            <MaintenanceRow
              key={plan.id}
              plan={plan}
              onSave={updateMaintenancePlan}
            />
          ))}
        </div>
      </div>

      {/* Discounts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--elevated)] p-5">
          <h2 className="text-base font-semibold text-[var(--fg)]">
            Active &amp; Configured Discounts
          </h2>
          <ul className="mt-3 space-y-2">
            {data.discounts.map((d) => (
              <li
                key={d.id}
                className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2"
              >
                <div>
                  <span className="font-mono font-semibold text-[var(--accent-strong)]">
                    {d.code}
                  </span>{" "}
                  — {d.name}
                  <p className="text-[11px] text-[var(--muted)]">
                    Min subtotal {formatINR(d.minSubtotal)} · Used {d.usageCount}×
                  </p>
                </div>
                <span className="font-mono font-semibold text-[var(--fg)]">
                  {d.discountType === "percentage" ? `${d.value}%` : formatINR(d.value)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <form
          onSubmit={saveDiscount}
          className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--elevated)] p-5"
        >
          <h2 className="text-base font-semibold text-[var(--fg)]">
            Add / Update Discount Code
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              required
              value={discCode}
              onChange={(e) => setDiscCode(e.target.value)}
              placeholder="PROMO20"
              className="h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
            />
            <input
              required
              value={discName}
              onChange={(e) => setDiscName(e.target.value)}
              placeholder="Promo Label"
              className="h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
            />
            <select
              value={discType}
              onChange={(e) => setDiscType(e.target.value as "percentage" | "fixed")}
              className="h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
            >
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed Amount (INR)</option>
            </select>
            <input
              type="number"
              value={discValue}
              onChange={(e) => setDiscValue(e.target.value)}
              placeholder="Value"
              className="h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
            />
            <input
              type="number"
              value={discMinSubtotal}
              onChange={(e) => setDiscMinSubtotal(e.target.value)}
              placeholder="Min subtotal INR"
              className="h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
            />
          </div>
          <button
            type="submit"
            className="h-9 rounded-full bg-[var(--accent)] px-5 font-semibold text-[#030712] hover:bg-[var(--accent-strong)]"
          >
            Save Discount
          </button>
        </form>
      </div>
    </div>
  );
}

function FeatureRow({
  feature,
  onSave,
}: {
  feature: ConfigurableFeature;
  onSave: (
    f: ConfigurableFeature,
    price: number,
    availability: ConfigurableFeature["availability"]
  ) => void;
}) {
  const [price, setPrice] = useState(String(feature.price));
  const [avail, setAvail] = useState(feature.availability);

  return (
    <tr>
      <td className="py-2.5 pr-3 font-medium text-[var(--fg)]">{feature.name}</td>
      <td className="py-2.5 pr-3 text-[var(--muted)]">{feature.category}</td>
      <td className="py-2.5 pr-3 font-mono text-[var(--muted)]">
        {feature.pricingModel}
      </td>
      <td className="py-2.5 pr-3">
        <input
          type="number"
          min={0}
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="h-8 w-24 rounded border border-[var(--border)] bg-[var(--surface)] px-2 text-[var(--fg)]"
        />
      </td>
      <td className="py-2.5 pr-3">
        <select
          value={avail}
          onChange={(e) =>
            setAvail(e.target.value as ConfigurableFeature["availability"])
          }
          className="h-8 rounded border border-[var(--border)] bg-[var(--surface)] px-2 text-[var(--fg)]"
        >
          <option value="available">Available</option>
          <option value="coming_soon">Coming Soon</option>
          <option value="custom_only">Custom Quote Only</option>
        </select>
      </td>
      <td className="py-2.5">
        <button
          type="button"
          onClick={() => onSave(feature, Number(price) || 0, avail)}
          className="rounded-full border border-[var(--border-strong)] px-3 py-1 font-medium text-[var(--accent-strong)] hover:bg-[rgba(0,168,255,0.12)]"
        >
          Update
        </button>
      </td>
    </tr>
  );
}

function MaintenanceRow({
  plan,
  onSave,
}: {
  plan: MaintenancePlanConfig;
  onSave: (
    plan: MaintenancePlanConfig,
    price: number,
    hours: number,
    available: boolean
  ) => void;
}) {
  const [price, setPrice] = useState(String(plan.price));
  const [hours, setHours] = useState(String(plan.includedSupportHours));
  const [available, setAvailable] = useState(plan.isAvailable);

  return (
    <div className="space-y-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-[var(--fg)]">{plan.name}</span>
        <span className="font-mono text-[10px] uppercase text-[var(--accent-strong)]">
          {plan.billingCycle}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-[10px] text-[var(--muted)]">Price (INR)</label>
          <input
            type="number"
            min={0}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="mt-0.5 h-8 w-full rounded border border-[var(--border)] bg-[var(--elevated)] px-2 text-[var(--fg)]"
          />
        </div>
        <div>
          <label className="block text-[10px] text-[var(--muted)]">Included Hrs</label>
          <input
            type="number"
            min={0}
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            className="mt-0.5 h-8 w-full rounded border border-[var(--border)] bg-[var(--elevated)] px-2 text-[var(--fg)]"
          />
        </div>
      </div>
      <div className="flex items-center justify-between pt-1">
        <label className="inline-flex items-center gap-1.5 text-[11px] text-[var(--muted)]">
          <input
            type="checkbox"
            checked={available}
            onChange={(e) => setAvailable(e.target.checked)}
          />
          <span>Available</span>
        </label>
        <button
          type="button"
          onClick={() =>
            onSave(plan, Number(price) || 0, Number(hours) || 0, available)
          }
          className="rounded-full border border-[var(--border-strong)] px-3 py-1 font-medium text-[var(--accent-strong)]"
        >
          Save Plan
        </button>
      </div>
    </div>
  );
}
