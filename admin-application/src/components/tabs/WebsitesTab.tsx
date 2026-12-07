"use client";

import { useEffect, useState } from "react";
import {
  formatINR,
  WEBSITE_CATEGORIES,
  type ConfigurableFeature,
  type Website,
  type WebsiteAvailability,
  type WebsiteFeatureInventoryItem,
} from "@wds/shared";

export function WebsitesTab() {
  const [websites, setWebsites] = useState<Website[]>([]);
  const [features, setFeatures] = useState<ConfigurableFeature[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [slug, setSlug] = useState("");
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [category, setCategory] = useState("business");
  const [basePrice, setBasePrice] = useState("12000");
  const [includedPages, setIncludedPages] = useState("4");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("/images/websites/monolith-launchpad-desktop.svg");
  const [demoUrl, setDemoUrl] = useState("");
  const [availability, setAvailability] = useState<WebsiteAvailability>("Ready to Deploy");
  const [featured, setFeatured] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [technologiesText, setTechnologiesText] = useState("Next.js, React, TypeScript, Tailwind CSS");
  const [featuresText, setFeaturesText] = useState("Responsive layout, SEO metadata, Direct inquiry routing");
  const [inventoryMap, setInventoryMap] = useState<Record<string, "included" | "optional_upgrade" | "not_applicable">>({});

  const refreshData = async () => {
    try {
      const res = await fetch("/api/websites");
      const data = (await res.json()) as {
        websites: Website[];
        features: ConfigurableFeature[];
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || "Failed to load websites");
      setWebsites(data.websites || []);
      setFeatures(data.features || []);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/websites")
      .then(async (res) => {
        const data = (await res.json()) as {
          websites: Website[];
          features: ConfigurableFeature[];
          error?: string;
        };
        if (!res.ok) throw new Error(data.error || "Failed to load websites");
        return data;
      })
      .then((data) => {
        if (!active) return;
        setWebsites(data.websites || []);
        setFeatures(data.features || []);
      })
      .catch((e: Error) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const populateForm = (site: Website) => {
    setEditingId(site.id);
    setSlug(site.slug);
    setName(site.name);
    setTagline(site.tagline);
    setCategory(site.category);
    setBasePrice(site.price !== null ? String(site.price) : "");
    setIncludedPages(String(site.technicalInventory?.includedPages ?? 4));
    setShortDescription(site.shortDescription);
    setDescription(site.description);
    setImage(site.image);
    setDemoUrl(site.demoUrl || "");
    setAvailability(site.availability);
    setFeatured(Boolean(site.featured));
    setIsActive(site.isActive !== false);
    setTechnologiesText(site.technologies.join(", "));
    setFeaturesText(site.features.join(", "));
    const map: Record<string, "included" | "optional_upgrade" | "not_applicable"> = {};
    for (const item of site.featureInventory ?? []) {
      map[item.featureSlug] = item.status;
    }
    setInventoryMap(map);
    setMessage("");
    setError("");
  };

  const resetForm = () => {
    setEditingId(undefined);
    setSlug("");
    setName("");
    setTagline("");
    setCategory("business");
    setBasePrice("12000");
    setIncludedPages("4");
    setShortDescription("");
    setDescription("");
    setImage("/images/websites/monolith-launchpad-desktop.svg");
    setDemoUrl("");
    setAvailability("Ready to Deploy");
    setFeatured(false);
    setIsActive(true);
    setTechnologiesText("Next.js, React, TypeScript, Tailwind CSS");
    setFeaturesText("Responsive layout, SEO metadata, Direct inquiry routing");
    setInventoryMap({});
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setError("");

    const catObj = WEBSITE_CATEGORIES.find((c) => c.slug === category);
    const featureInventory: WebsiteFeatureInventoryItem[] = Object.entries(
      inventoryMap
    ).map(([featureSlug, status]) => ({ featureSlug, status }));

    const res = await fetch("/api/websites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editingId,
        slug,
        name,
        tagline,
        category,
        categoryLabel: catObj?.name || category,
        basePrice: basePrice === "" ? null : Number(basePrice),
        includedPages: Number(includedPages) || 4,
        shortDescription,
        description,
        image,
        demoUrl: demoUrl.trim() || null,
        availability,
        featured,
        isActive,
        technologies: technologiesText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        features: featuresText
          .split(",")
          .map((f) => f.trim())
          .filter(Boolean),
        featureInventory,
      }),
    });

    const data = (await res.json()) as { error?: string; website?: Website };
    if (!res.ok) {
      setError(data.error || "Failed to save website.");
      return;
    }

    setMessage(`Saved "${data.website?.name}".`);
    resetForm();
    await refreshData();
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Remove website "${title}"?`)) return;
    const res = await fetch(`/api/websites/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setMessage(`Deleted "${title}".`);
      await refreshData();
    } else {
      const data = (await res.json()) as { error?: string };
      setError(data.error || "Delete failed.");
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      <div className="space-y-4 xl:col-span-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[var(--fg)]">
            Catalog Websites ({websites.length})
          </h2>
          <button
            type="button"
            onClick={resetForm}
            className="rounded-full border border-[var(--border)] bg-[var(--elevated)] px-3.5 py-1.5 text-xs font-medium text-[var(--accent-strong)]"
          >
            + New Website
          </button>
        </div>

        {loading ? (
          <div className="h-48 animate-pulse rounded-2xl bg-[var(--elevated)]" />
        ) : (
          <div className="space-y-2.5">
            {websites.map((site) => (
              <div
                key={site.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--elevated)] p-4 text-xs"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[var(--fg)]">
                      {site.name}
                    </span>
                    {site.featured && (
                      <span className="rounded-full bg-[rgba(0,168,255,0.16)] px-2 py-0.5 text-[10px] text-[var(--accent-strong)]">
                        Featured
                      </span>
                    )}
                    {site.isActive === false && (
                      <span className="rounded-full bg-red-500/20 px-2 py-0.5 text-[10px] text-red-300">
                        Hidden
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[var(--muted)]">
                    /{site.slug} · {site.categoryLabel} ·{" "}
                    {site.price !== null ? formatINR(site.price) : "Custom"} ·{" "}
                    {site.technicalInventory?.includedPages ?? 4} pages
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => populateForm(site)}
                    className="rounded-full border border-[var(--border-strong)] px-3 py-1 font-medium text-[var(--fg)] hover:border-[var(--accent-strong)]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(site.id, site.name)}
                    className="rounded-full border border-red-500/40 px-3 py-1 font-medium text-red-300 hover:bg-red-500/15"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="xl:col-span-6">
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--elevated)] p-5 text-xs"
        >
          <h2 className="text-base font-semibold text-[var(--fg)]">
            {editingId ? `Edit Website (${slug})` : "Add Ready-Made Website"}
          </h2>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[var(--muted)]">Slug</label>
              <input
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="new-edition-slug"
                className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[var(--muted)]">Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[var(--muted)]">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
              >
                {WEBSITE_CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[var(--muted)]">Availability</label>
              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value as WebsiteAvailability)}
                className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
              >
                <option value="Ready to Deploy">Ready to Deploy</option>
                <option value="Available for Customization">Available for Customization</option>
                <option value="Bespoke Commission">Bespoke Commission</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[var(--muted)]">Base Price (INR)</label>
              <input
                type="number"
                min={0}
                value={basePrice}
                onChange={(e) => setBasePrice(e.target.value)}
                className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[var(--muted)]">Included Pages</label>
              <input
                type="number"
                min={1}
                value={includedPages}
                onChange={(e) => setIncludedPages(e.target.value)}
                className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[var(--muted)]">Tagline</label>
            <input
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
            />
          </div>

          <div>
            <label className="mb-1 block text-[var(--muted)]">Short Description</label>
            <textarea
              rows={2}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5 text-[var(--fg)]"
            />
          </div>

          <div>
            <label className="mb-1 block text-[var(--muted)]">Full Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5 text-[var(--fg)]"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[var(--muted)]">Preview Image Path / URL</label>
              <input
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[var(--muted)]">Live Demo URL (optional)</label>
              <input
                value={demoUrl}
                onChange={(e) => setDemoUrl(e.target.value)}
                placeholder="https://..."
                className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[var(--muted)]">Technologies (comma-separated)</label>
            <input
              value={technologiesText}
              onChange={(e) => setTechnologiesText(e.target.value)}
              className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
            />
          </div>

          <div>
            <label className="mb-1 block text-[var(--muted)]">Features List (comma-separated)</label>
            <input
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
            />
          </div>

          <div>
            <p className="mb-2 font-semibold text-[var(--fg)]">
              Implemented Capability Inventory (Prevents Double-Charging)
            </p>
            <div className="max-h-48 space-y-1.5 overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
              {features.slice(0, 16).map((feat) => (
                <div
                  key={feat.slug}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="truncate text-[var(--fg)]">{feat.name}</span>
                  <select
                    value={inventoryMap[feat.slug] || "optional_upgrade"}
                    onChange={(e) =>
                      setInventoryMap((prev) => ({
                        ...prev,
                        [feat.slug]: e.target.value as
                          | "included"
                          | "optional_upgrade"
                          | "not_applicable",
                      }))
                    }
                    className="h-7 rounded border border-[var(--border)] bg-[var(--elevated)] px-2 text-[11px] text-[var(--fg)]"
                  >
                    <option value="included">Included (₹0)</option>
                    <option value="optional_upgrade">Optional Upgrade</option>
                    <option value="not_applicable">Not Applicable</option>
                  </select>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            <label className="inline-flex items-center gap-2 text-[var(--fg)]">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
              />
              <span>Featured on Homepage</span>
            </label>
            <label className="inline-flex items-center gap-2 text-[var(--fg)]">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              <span>Published / Active</span>
            </label>
          </div>

          {message && (
            <p className="rounded-lg border border-[var(--border-strong)] bg-[rgba(0,168,255,0.12)] px-3 py-2 text-xs text-[var(--accent-strong)]">
              {message}
            </p>
          )}
          {error && (
            <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="h-10 rounded-full bg-[var(--accent)] px-6 text-xs font-semibold text-[#030712] hover:bg-[var(--accent-strong)]"
          >
            {editingId ? "Update Website" : "Create Website"}
          </button>
        </form>
      </div>
    </div>
  );
}
