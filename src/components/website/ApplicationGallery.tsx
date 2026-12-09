"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Layers,
  LayoutGrid,
  Maximize2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type {
  WebsiteApplicationModule,
  WebsiteGalleryShot,
} from "@/types/studio";
import { Badge } from "@/components/ui/Badge";

type ApplicationGalleryProps = {
  websiteName: string;
  gallery: WebsiteGalleryShot[];
  modules?: WebsiteApplicationModule[];
  showcaseTone?: "app" | "progress" | "sold";
};

export function ApplicationGallery({
  websiteName,
  gallery,
  modules = [],
  showcaseTone = "app",
}: ApplicationGalleryProps) {
  const [selectedGroup, setSelectedGroup] = useState<string>("all");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const moduleGroups = useMemo(() => {
    const groups: { name: string; count: number }[] = [];
    const seen = new Map<string, number>();

    for (const shot of gallery) {
      const name = shot.moduleGroup?.trim() || "Application Views";
      const existingIdx = seen.get(name);
      if (existingIdx === undefined) {
        seen.set(name, groups.length);
        groups.push({ name, count: 1 });
      } else {
        groups[existingIdx].count += 1;
      }
    }
    return groups;
  }, [gallery]);

  const filteredShots = useMemo(() => {
    if (selectedGroup === "all") return gallery;
    return gallery.filter(
      (shot) => (shot.moduleGroup?.trim() || "Application Views") === selectedGroup
    );
  }, [gallery, selectedGroup]);

  const activeLightboxShot =
    lightboxIndex !== null ? gallery[lightboxIndex] ?? null : null;

  const openLightboxById = useCallback(
    (shotId: string) => {
      const idx = gallery.findIndex((item) => item.id === shotId);
      setLightboxIndex(idx >= 0 ? idx : 0);
    },
    [gallery]
  );

  const stepLightbox = useCallback(
    (delta: number) => {
      if (gallery.length === 0) return;
      setLightboxIndex((prev) => {
        if (prev === null) return 0;
        return (prev + delta + gallery.length) % gallery.length;
      });
    },
    [gallery.length]
  );

  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLightboxIndex(null);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepLightbox(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        stepLightbox(1);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxIndex, stepLightbox]);

  const markBroken = (id: string) => {
    setBrokenImages((prev) => ({ ...prev, [id]: true }));
  };

  if (gallery.length === 0) {
    return null;
  }

  return (
    <div id="showcase" className="space-y-10 sm:space-y-12">
      {/* Gallery Header + Role Filter Strip */}
      <div className="space-y-4">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent-strong)]">
              {showcaseTone === "sold"
                ? `Delivered Client Screens (${gallery.length})`
                : showcaseTone === "progress"
                  ? `Live Build Screens (${gallery.length})`
                  : `Actual Application Screens (${gallery.length})`}
            </span>
            <h2 className="studio-section-title mt-1 font-semibold text-[var(--foreground)]">
              {showcaseTone === "sold"
                ? "Portfolio Screenshots Gallery"
                : showcaseTone === "progress"
                  ? "Progress Screenshots Gallery"
                  : "Application Screenshots Gallery"}
            </h2>
            <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-[var(--muted)] sm:text-sm">
              Click any interface card to inspect a full-resolution preview in its
              original proportions, or navigate through every screen cleanly.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setLightboxIndex(0)}
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 self-start rounded-full border border-[var(--border-accent)] bg-[var(--accent-soft)] px-4 text-xs font-semibold text-[var(--accent-strong)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)] lg:self-auto"
          >
            <Expand className="h-3.5 w-3.5" />
            <span>Open Gallery Lightbox (1 / {gallery.length})</span>
          </button>
        </div>

        {/* Role / Module Group Tabs */}
        {moduleGroups.length > 1 && (
          <div
            role="tablist"
            aria-label="Filter application screenshots by portal"
            className="flex flex-wrap items-center gap-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedGroup === "all"}
              onClick={() => setSelectedGroup("all")}
              className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-colors ${
                selectedGroup === "all"
                  ? "border-[var(--border-accent)] bg-[var(--accent)] text-[var(--accent-foreground)] shadow-sm"
                  : "border-[var(--border)] bg-[var(--background-elevated)] text-[var(--foreground-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--foreground)]"
              }`}
            >
              <span>All Screens</span>
              <span
                className={`font-mono text-[10px] ${
                  selectedGroup === "all" ? "opacity-85" : "text-[var(--muted)]"
                }`}
              >
                {gallery.length}
              </span>
            </button>

            {moduleGroups.map((group) => {
              const isSelected = selectedGroup === group.name;
              return (
                <button
                  key={group.name}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedGroup(group.name)}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-colors ${
                    isSelected
                      ? "border-[var(--border-accent)] bg-[var(--accent)] text-[var(--accent-foreground)] shadow-sm"
                      : "border-[var(--border)] bg-[var(--background-elevated)] text-[var(--foreground-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--foreground)]"
                  }`}
                >
                  <span>{group.name}</span>
                  <span
                    className={`font-mono text-[10px] ${
                      isSelected ? "opacity-85" : "text-[var(--muted)]"
                    }`}
                  >
                    {group.count}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Responsive Zero-Crop Screenshot Card Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {filteredShots.map((shot) => {
            const globalIndex = gallery.findIndex((item) => item.id === shot.id);
            const isBroken = Boolean(brokenImages[shot.id]);
            const isPortrait =
              shot.width && shot.height ? shot.height > shot.width : false;

            return (
              <button
                key={shot.id}
                type="button"
                onClick={() => openLightboxById(shot.id)}
                aria-label={`Inspect ${shot.label} full screen`}
                className="group flex flex-col overflow-hidden rounded-[1.25rem] border border-[var(--border)] bg-[var(--background-elevated)] text-left shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--border-accent)] hover:shadow-[var(--shadow-elevated)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                {/* Uncropped Stage preserving natural landscape or portrait ratio */}
                <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden border-b border-[var(--border)] bg-[var(--background-secondary)]/85 p-2.5 sm:p-3">
                  {!isBroken ? (
                    <Image
                      src={shot.src}
                      alt={shot.alt}
                      width={shot.width ?? 1024}
                      height={shot.height ?? 540}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      onError={() => markBroken(shot.id)}
                      className="h-full w-full rounded-lg object-contain transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-1.5 text-center">
                      <Layers className="h-6 w-6 text-[var(--accent-strong)]" />
                      <span className="text-xs text-[var(--muted)]">
                        {shot.label}
                      </span>
                    </div>
                  )}

                  {/* Subtle Overlay Badges */}
                  <div className="pointer-events-none absolute left-2.5 right-2.5 top-2.5 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--background)]/88 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[var(--foreground)] backdrop-blur-md">
                      {String(globalIndex + 1).padStart(2, "0")} /{" "}
                      {String(gallery.length).padStart(2, "0")}
                    </span>

                    <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-accent)] bg-[var(--background)]/88 px-2.5 py-0.5 text-[10px] font-medium text-[var(--accent-strong)] opacity-85 backdrop-blur-md transition-opacity group-hover:opacity-100">
                      <Maximize2 className="h-3 w-3" />
                      <span className="hidden sm:inline">Preview</span>
                    </span>
                  </div>

                  {isPortrait && (
                    <span className="pointer-events-none absolute bottom-2 right-2.5 rounded-full border border-[var(--border)] bg-[var(--background)]/88 px-2 py-0.5 font-mono text-[10px] text-[var(--muted)] backdrop-blur-md">
                      Portrait View
                    </span>
                  )}
                </div>

                {/* Card Copy */}
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[var(--foreground)] transition-colors group-hover:text-[var(--accent-strong)]">
                        {shot.label}
                      </h3>
                      {shot.moduleGroup && (
                        <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--accent-strong)]">
                          {shot.moduleGroup}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--muted)]">
                      {shot.caption}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Identified Application Modules Linked Directly to Screenshots */}
      {modules.length > 0 && (
        <section id="application-modules" className="space-y-4">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent-strong)]">
              {showcaseTone === "sold"
                ? "Delivered Architecture"
                : showcaseTone === "progress"
                  ? "Active Build Craftsmanship"
                  : "Verified Functional Scope"}
            </span>
            <h2 className="studio-section-title mt-1 font-semibold text-[var(--foreground)]">
              {showcaseTone === "sold"
                ? "Delivered Sections & Interactive Features"
                : showcaseTone === "progress"
                  ? "Built Modules & Interface Highlights"
                  : "Application Modules & Portal Architecture"}
            </h2>
            <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-[var(--muted)] sm:text-sm">
              Every module documented directly from {websiteName} interfaces — select
              any module below to open its full-size screenshot.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {modules.map((mod) => {
              const linkedShot = gallery.find((s) => s.id === mod.screenshotId);
              return (
                <article
                  key={mod.id}
                  className="group flex flex-col justify-between rounded-[1.25rem] border border-[var(--border)] bg-[var(--background-elevated)] p-4 shadow-[var(--shadow-card)] transition-all duration-300 hover:border-[var(--border-accent)] hover:bg-[var(--surface-card-hover)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="outline" className="text-[10px]">
                        {mod.role}
                      </Badge>
                      <LayoutGrid className="h-3.5 w-3.5 text-[var(--accent-strong)]" />
                    </div>
                    <h3 className="mt-3 text-sm font-semibold text-[var(--foreground)]">
                      {mod.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
                      {mod.description}
                    </p>
                  </div>

                  {linkedShot && (
                    <button
                      type="button"
                      onClick={() => openLightboxById(linkedShot.id)}
                      className="mt-4 flex w-full items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)]/75 p-2 text-left transition-colors hover:border-[var(--border-accent)] hover:bg-[var(--accent-soft)]/50"
                    >
                      <div className="flex h-11 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--background)] p-0.5">
                        <Image
                          src={linkedShot.src}
                          alt={linkedShot.alt}
                          width={linkedShot.width ?? 1024}
                          height={linkedShot.height ?? 540}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="block truncate text-[11px] font-semibold text-[var(--foreground)]">
                          {linkedShot.label}
                        </span>
                        <span className="block text-[10px] font-medium text-[var(--accent-strong)]">
                          Inspect screen →
                        </span>
                      </div>
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Fullscreen Lightbox Modal with Prev / Next Navigation & Aspect Preservation */}
      <AnimatePresence>
        {activeLightboxShot && lightboxIndex !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${websiteName} screenshot preview: ${activeLightboxShot.label}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex flex-col bg-[var(--backdrop)] p-3 backdrop-blur-md sm:p-5 lg:p-6"
            onClick={() => setLightboxIndex(null)}
          >
            {/* Top Bar */}
            <div
              className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 rounded-2xl border border-[var(--border-strong)] bg-[var(--background-elevated)]/95 px-4 py-2.5 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {activeLightboxShot.moduleGroup && (
                    <Badge variant="accent" className="text-[10px]">
                      {activeLightboxShot.moduleGroup}
                    </Badge>
                  )}
                  <h3 className="truncate text-sm font-semibold text-[var(--foreground)] sm:text-base">
                    {activeLightboxShot.label}
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-mono text-xs text-[var(--muted)]">
                  {lightboxIndex + 1} / {gallery.length}
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  aria-label="Close gallery preview"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] transition-colors hover:border-[var(--border-accent)] hover:text-[var(--accent-strong)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Center Canvas with Prev/Next Controls */}
            <div
              className="relative mx-auto my-3 flex min-h-0 w-full max-w-6xl flex-1 items-center justify-center gap-2 sm:gap-4"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => stepLightbox(-1)}
                aria-label="Previous screenshot"
                className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--background-elevated)]/95 text-[var(--foreground)] shadow-lg transition-colors hover:border-[var(--border-accent)] hover:text-[var(--accent-strong)] sm:inline-flex"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--background)]/90 p-2.5 shadow-2xl sm:p-4">
                <Image
                  key={activeLightboxShot.id}
                  src={activeLightboxShot.src}
                  alt={activeLightboxShot.alt}
                  width={activeLightboxShot.width ?? 1024}
                  height={activeLightboxShot.height ?? 540}
                  sizes="95vw"
                  priority
                  className="max-h-full max-w-full rounded-lg object-contain"
                />
              </div>

              <button
                type="button"
                onClick={() => stepLightbox(1)}
                aria-label="Next screenshot"
                className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--background-elevated)]/95 text-[var(--foreground)] shadow-lg transition-colors hover:border-[var(--border-accent)] hover:text-[var(--accent-strong)] sm:inline-flex"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            {/* Bottom Caption, Mobile Nav Controls & Thumbnail Strip */}
            <div
              className="mx-auto w-full max-w-6xl space-y-2.5 rounded-2xl border border-[var(--border-strong)] bg-[var(--background-elevated)]/95 px-4 py-3 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs leading-relaxed text-[var(--foreground-secondary)] sm:text-sm">
                  {activeLightboxShot.caption}
                </p>

                <div className="flex shrink-0 items-center gap-1.5 sm:hidden">
                  <button
                    type="button"
                    onClick={() => stepLightbox(-1)}
                    aria-label="Previous screenshot"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepLightbox(1)}
                    aria-label="Next screenshot"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-0.5 [scrollbar-width:thin]">
                {gallery.map((thumb, idx) => {
                  const isCurrent = idx === lightboxIndex;
                  return (
                    <button
                      key={thumb.id}
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      aria-label={`View screenshot ${idx + 1}: ${thumb.label}`}
                      aria-current={isCurrent ? "true" : undefined}
                      className={`flex h-12 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-[var(--background)] p-0.5 transition-all ${
                        isCurrent
                          ? "border-[var(--accent)] ring-2 ring-[var(--accent-soft)]"
                          : "border-[var(--border)] opacity-65 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={thumb.src}
                        alt={thumb.label}
                        width={thumb.width ?? 1024}
                        height={thumb.height ?? 540}
                        className="h-full w-full object-contain"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
