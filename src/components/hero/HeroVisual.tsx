"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Layers } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { getFeaturedWebsites } from "@/lib/catalog";

const PALETTE_SWATCHES = [
  { name: "Charcoal", hex: "#242424" },
  { name: "Graphite", hex: "#474B4F" },
  { name: "Smoke", hex: "#9FA3A7" },
  { name: "Platinum", hex: "#D9D9D9" },
  { name: "White", hex: "#FFFFFF" },
];

export function HeroVisual() {
  const featured = getFeaturedWebsites();
  const [activeIndex, setActiveIndex] = useState(0);
  const currentSite = featured[activeIndex] ?? featured[0];

  if (!currentSite) {
    return null;
  }

  return (
    <div
      className="relative flex flex-col justify-between overflow-hidden rounded-[1.5rem] border border-[var(--border)] bg-gradient-to-br from-[var(--surface)] via-[var(--background-elevated)] to-[var(--surface-secondary)] p-4 shadow-[var(--shadow-elevated)] sm:rounded-[2rem] sm:p-6 lg:p-7"
      aria-label="Interactive website showroom preview"
    >
      {/* Top Showroom Chrome Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--background-elevated)] text-[var(--foreground)]">
            <Layers className="h-3 w-3" />
          </span>
          <span className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)]">
            Digital Showroom
          </span>
        </div>

        {/* Studio Palette Indicator */}
        <div className="flex shrink-0 items-center gap-1.5" aria-label="Studio monochrome palette">
          {PALETTE_SWATCHES.map((swatch) => (
            <span
              key={swatch.hex}
              title={`${swatch.name} ${swatch.hex}`}
              className="h-2.5 w-2.5 rounded-full ring-1 ring-[var(--border-strong)]"
              style={{ backgroundColor: swatch.hex }}
            />
          ))}
        </div>
      </div>

      {/* Layered Browser Stage */}
      <div className="relative mt-4 sm:mt-5">
        {/* Back architectural offset frame (subtle inside padding on small screens) */}
        <div
          aria-hidden="true"
          className="hidden sm:block sm:absolute sm:-right-1.5 sm:-top-1.5 sm:bottom-2 sm:left-2 sm:rounded-[1.35rem] sm:border sm:border-[var(--border-strong)]/45 sm:bg-[var(--surface-secondary)]/50"
        />

        <div className="relative overflow-hidden rounded-[1.1rem] border border-[var(--border-strong)] bg-[var(--background)] shadow-2xl sm:rounded-[1.25rem]">
          {/* Minimal Browser Top Chrome */}
          <div className="flex min-h-10 items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface)] px-3 sm:px-4">
            <div className="hidden items-center gap-1.5 min-[380px]:flex" aria-hidden="true">
              <span className="h-2 w-2 rounded-full bg-[var(--muted-subtle)]" />
              <span className="h-2 w-2 rounded-full bg-[var(--muted-subtle)]" />
              <span className="h-2 w-2 rounded-full bg-[var(--foreground)]" />
            </div>

            <span className="min-w-0 flex-1 truncate font-mono text-[10px] tracking-[0.06em] text-[var(--muted)] min-[380px]:text-center">
              {currentSite.categoryLabel} · {currentSite.name}
            </span>

            <Link
              href={`/websites/${currentSite.slug}`}
              className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full px-2 text-[11px] font-semibold text-[var(--foreground)] hover:underline"
            >
              <span>Inspect</span>
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentSite.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="relative aspect-[16/9] w-full bg-[var(--surface)]"
            >
              <Link
                href={`/websites/${currentSite.slug}`}
                aria-label={`Open ${currentSite.name} showcase`}
                className="block h-full w-full"
              >
                <Image
                  src={currentSite.image}
                  alt={`${currentSite.name} showroom preview`}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-top transition-transform duration-500 hover:scale-[1.02]"
                />
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Interactive Edition Switcher Tabs */}
      <div className="mt-4 grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 sm:mt-5 xl:grid-cols-4">
        {featured.map((site, idx) => {
          const isSelected = idx === activeIndex;
          return (
            <button
              key={site.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`group relative flex min-h-12 flex-col items-start justify-center rounded-xl border px-3 py-2 text-left transition-all ${
                isSelected
                  ? "border-[var(--border-accent)] bg-[var(--background-elevated)] shadow-sm"
                  : "border-[var(--border)] bg-[var(--surface)]/70 hover:border-[var(--border-strong)]"
              }`}
            >
              <span className="font-mono text-[10px] text-[var(--muted)]">
                0{idx + 1} · {site.categoryLabel}
              </span>
              <span className="mt-0.5 w-full truncate text-xs font-semibold text-[var(--foreground)]">
                {site.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
