"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { getFeaturedWebsites } from "@/lib/catalog";
import { getGsap, prefersReducedMotion } from "@/lib/gsap";
import { BrandLogo } from "@/components/branding/BrandLogo";

const PALETTE_SWATCHES = [
  { name: "Void Navy", hex: "#030712" },
  { name: "Deep Slate", hex: "#0A1222" },
  { name: "Electric Blue", hex: "#00A8FF" },
  { name: "Cyan Glow", hex: "#00E5FF" },
  { name: "Chrome White", hex: "#F5F8FF" },
];

export function HeroVisual() {
  const featured = getFeaturedWebsites();
  const [activeIndex, setActiveIndex] = useState(0);
  const currentSite = featured[activeIndex] ?? featured[0];
  const cardRef = useRef<HTMLDivElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    const spot = spotRef.current;
    if (
      !card ||
      !spot ||
      prefersReducedMotion() ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }

    const { gsap } = getGsap();

    gsap.set(card, { transformPerspective: 1100 });

    const onPointerMove = (e: PointerEvent) => {
      const rect = card.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width;
      const relY = (e.clientY - rect.top) / rect.height;

      gsap.to(card, {
        rotateX: (0.5 - relY) * 5,
        rotateY: (relX - 0.5) * 5.5,
        duration: 0.45,
        ease: "power3.out",
        overwrite: "auto",
      });
      spot.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
      spot.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
      gsap.to(spot, {
        opacity: 1,
        duration: 0.3,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const onPointerLeave = () => {
      gsap.to(card, {
        rotateX: 0,
        rotateY: 0,
        duration: 0.45,
        ease: "power3.out",
        overwrite: "auto",
      });
      gsap.to(spot, {
        opacity: 0,
        duration: 0.3,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    card.addEventListener("pointermove", onPointerMove);
    card.addEventListener("pointerleave", onPointerLeave);

    return () => {
      card.removeEventListener("pointermove", onPointerMove);
      card.removeEventListener("pointerleave", onPointerLeave);
      gsap.set(card, { clearProps: "transform" });
    };
  }, []);

  if (!currentSite) {
    return null;
  }

  return (
    <div
      ref={cardRef}
      className="relative flex w-full min-w-0 max-w-full flex-col justify-between overflow-hidden rounded-[1.5rem] border border-[var(--border-strong)] bg-gradient-to-br from-[var(--background-secondary)] via-[var(--background-elevated)] to-[var(--surface-secondary)] p-3.5 shadow-[var(--shadow-elevated)] will-change-transform sm:rounded-[1.85rem] sm:p-6 lg:p-7"
      aria-label="Interactive website showroom preview"
    >
      {/* Interactive Cyan Pointer Spotlight */}
      <div
        ref={spotRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity"
        style={{
          background:
            "radial-gradient(420px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(0, 229, 255, 0.14), transparent 70%)",
        }}
      />

      {/* Top Showroom Chrome Bar */}
      <div className="relative flex min-w-0 flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
          <BrandLogo variant="compact" size="sm" />
          <span className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)]">
            Digital Showroom
          </span>
        </div>

        {/* Brand Lighting Palette Swatches */}
        <div className="flex shrink-0 items-center gap-1.5" aria-label="Studio futuristic palette">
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
      <div className="relative mt-4 w-full min-w-0 sm:mt-5">
        <div
          aria-hidden="true"
          className="hidden sm:block sm:absolute sm:-right-1.5 sm:-top-1.5 sm:bottom-2 sm:left-2 sm:rounded-[1.35rem] sm:border sm:border-[var(--border)] sm:bg-[var(--surface-secondary)]/55"
        />

        <div className="relative w-full min-w-0 overflow-hidden rounded-[1.1rem] border border-[var(--border-strong)] bg-[var(--background)] shadow-2xl sm:rounded-[1.25rem]">
          {/* Minimal Browser Top Chrome */}
          <div className="flex min-h-10 min-w-0 items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface)] px-3 sm:px-4">
            <div className="hidden shrink-0 items-center gap-1.5 min-[380px]:flex" aria-hidden="true">
              <span className="h-2 w-2 rounded-full bg-[var(--muted-subtle)]" />
              <span className="h-2 w-2 rounded-full bg-[var(--accent-secondary)]" />
              <span className="h-2 w-2 rounded-full bg-[var(--accent-strong)] shadow-[0_0_8px_var(--glow-cyan)]" />
            </div>

            <span className="min-w-0 flex-1 truncate font-mono text-[10px] tracking-[0.06em] text-[var(--muted)] min-[380px]:text-center">
              {currentSite.categoryLabel} · {currentSite.name}
            </span>

            <Link
              href={`/websites/${currentSite.slug}`}
              className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full px-2 text-[11px] font-semibold text-[var(--accent-strong)] hover:underline"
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
      <div
        className={`relative mt-4 grid w-full min-w-0 grid-cols-1 gap-2 min-[360px]:grid-cols-2 sm:mt-5 ${
          featured.length >= 4
            ? "xl:grid-cols-4"
            : featured.length === 3
              ? "xl:grid-cols-3"
              : ""
        }`}
      >
        {featured.map((site, idx) => {
          const isSelected = idx === activeIndex;
          return (
            <button
              key={site.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`group relative flex min-h-12 w-full min-w-0 flex-col items-start justify-center overflow-hidden rounded-xl border px-2.5 py-2 text-left transition-all sm:px-3 ${
                isSelected
                  ? "border-[var(--border-accent)] bg-[var(--background-elevated)] shadow-[0_0_18px_-6px_var(--glow-neon)]"
                  : "border-[var(--border)] bg-[var(--surface)]/70 hover:border-[var(--border-strong)]"
              }`}
            >
              <span className="block w-full truncate font-mono text-[10px] text-[var(--accent-strong)]">
                0{idx + 1} · {site.categoryLabel}
              </span>
              <span className="mt-0.5 block w-full truncate text-xs font-semibold text-[var(--foreground)]">
                {site.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
