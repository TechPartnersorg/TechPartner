"use client";

import { useState } from "react";
import Image from "next/image";
import { Laptop, Layers, Smartphone, Tablet } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { WebsiteGalleryShot } from "@/types/studio";

type WebsitePreviewProps = {
  websiteName: string;
  gallery: WebsiteGalleryShot[];
};

const VIEWPORT_ICONS = {
  desktop: Laptop,
  tablet: Tablet,
  mobile: Smartphone,
};

const SHORT_LABELS: Record<WebsiteGalleryShot["viewport"], string> = {
  desktop: "Desktop",
  tablet: "Tablet",
  mobile: "Mobile",
};

export function WebsitePreview({ websiteName, gallery }: WebsitePreviewProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const currentShot = gallery[activeIndex] ?? gallery[0];

  if (!currentShot) {
    return null;
  }

  const frameDimensions =
    currentShot.viewport === "desktop"
      ? "max-w-5xl aspect-[16/9]"
      : currentShot.viewport === "tablet"
        ? "max-w-xl aspect-[4/5]"
        : "max-w-[270px] sm:max-w-[310px] aspect-[9/16]";

  return (
    <div id="showcase" className="space-y-3.5">
      {/* Viewport Switcher Bar */}
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent-strong)]">
            Multi-Viewport Showcase
          </span>
          <h2 className="studio-section-title mt-1 font-semibold text-[var(--foreground)]">
            Responsive across every breakpoint
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Preview device viewport"
          className="grid w-full grid-cols-3 items-center rounded-full border border-[var(--border)] bg-[var(--surface)] p-1 sm:inline-flex sm:w-auto"
        >
          {gallery.map((shot, idx) => {
            const Icon = VIEWPORT_ICONS[shot.viewport];
            const isSelected = idx === activeIndex;
            return (
              <button
                key={shot.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveIndex(idx)}
                className={`relative inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full px-2.5 py-2 text-xs font-medium transition-colors sm:px-4 ${
                  isSelected
                    ? "text-[var(--foreground)]"
                    : "text-[var(--muted)] hover:text-[var(--foreground)]"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="viewport-tab-active"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-full border border-[var(--border-accent)] bg-[var(--background-elevated)] shadow-sm"
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" />
                <span className="relative z-10 sm:hidden">
                  {SHORT_LABELS[shot.viewport]}
                </span>
                <span className="relative z-10 hidden sm:inline">{shot.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Architectural Device Frame */}
      <div className="rounded-[1.25rem] border border-[var(--border)] bg-gradient-to-b from-[var(--surface)] to-[var(--background-elevated)] p-2.5 shadow-[var(--shadow-elevated)] sm:rounded-[1.5rem] sm:p-4 lg:p-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentShot.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center"
          >
            <div
              className={`relative w-full overflow-hidden rounded-[1.15rem] border border-[var(--border-strong)] bg-[var(--background)] shadow-2xl sm:rounded-[1.35rem] ${frameDimensions}`}
            >
              {/* Minimal Browser / Device Chrome Top Bar */}
              <div className="flex h-8 items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface)] px-3 sm:px-4">
                <div className="hidden items-center gap-1.5 min-[360px]:flex" aria-hidden="true">
                  <span className="h-2 w-2 rounded-full bg-[var(--muted-subtle)]" />
                  <span className="h-2 w-2 rounded-full bg-[var(--muted-subtle)]" />
                  <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
                </div>
                <span className="min-w-0 flex-1 truncate font-mono text-[10px] tracking-[0.06em] text-[var(--muted)] min-[360px]:text-center">
                  {websiteName} · {currentShot.label}
                </span>
                <span className="hidden w-8 min-[360px]:block" aria-hidden="true" />
              </div>

              <div className="relative h-[calc(100%-2rem)] w-full">
                {!brokenImages[currentShot.id] ? (
                  <Image
                    src={currentShot.src}
                    alt={currentShot.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 1024px"
                    onError={() =>
                      setBrokenImages((prev) => ({
                        ...prev,
                        [currentShot.id]: true,
                      }))
                    }
                    className="object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center">
                    <Layers className="h-8 w-8 text-[var(--accent-strong)]" />
                    <span className="text-sm font-medium text-[var(--foreground)]">
                      {currentShot.label}
                    </span>
                    <span className="text-xs text-[var(--muted)]">
                      Preview image could not be loaded.
                    </span>
                  </div>
                )}
              </div>
            </div>

            <p className="mt-4 max-w-xl text-center text-xs text-[var(--muted)] sm:mt-5 sm:text-sm">
              {currentShot.caption}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
