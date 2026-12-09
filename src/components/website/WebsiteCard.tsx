"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ExternalLink, Layers } from "lucide-react";
import { formatWebsitePrice } from "@/lib/catalog";
import { getGsap, isFinePointerDevice, prefersReducedMotion } from "@/lib/gsap";
import type { Website } from "@/types/studio";
import { Badge } from "@/components/ui/Badge";
import { TechnologyBadge } from "@/components/website/TechnologyBadge";

type WebsiteCardProps = {
  website: Website;
  compact?: boolean;
};

export function WebsiteCard({ website, compact = false }: WebsiteCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const cardRef = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  const cardTags =
    website.technologies.length > 0
      ? website.technologies
      : (website.capabilityTags ?? []);
  const displayedTech = cardTags.slice(0, compact ? 3 : 4);
  const extraTechCount = Math.max(0, cardTags.length - displayedTech.length);

  useEffect(() => {
    const card = cardRef.current;
    const glow = glowRef.current;
    if (!card || !glow || prefersReducedMotion() || !isFinePointerDevice()) {
      return;
    }

    const { gsap } = getGsap();
    const arrowEl = card.querySelector<HTMLElement>("[data-gsap-arrow]");
    gsap.set(card, { transformPerspective: 1050 });

    const onPointerEnter = () => {
      gsap.to(card, {
        y: -4,
        scale: 1.008,
        duration: 0.35,
        ease: "power2.out",
        overwrite: "auto",
      });
      gsap.to(glow, {
        opacity: 1,
        duration: 0.28,
        ease: "power2.out",
        overwrite: "auto",
      });
      if (arrowEl) {
        gsap.to(arrowEl, {
          x: 2.5,
          y: -2.5,
          duration: 0.28,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const relX = (e.clientX - rect.left) / rect.width;
      const relY = (e.clientY - rect.top) / rect.height;

      gsap.to(card, {
        rotateX: (0.5 - relY) * 5,
        rotateY: (relX - 0.5) * 5,
        duration: 0.42,
        ease: "power2.out",
        overwrite: "auto",
      });
      glow.style.setProperty("--card-mx", `${e.clientX - rect.left}px`);
      glow.style.setProperty("--card-my", `${e.clientY - rect.top}px`);
    };

    const onPointerLeave = () => {
      gsap.to(card, {
        y: 0,
        scale: 1,
        rotateX: 0,
        rotateY: 0,
        duration: 0.4,
        ease: "power2.out",
        overwrite: "auto",
      });
      gsap.to(glow, {
        opacity: 0,
        duration: 0.28,
        ease: "power2.out",
        overwrite: "auto",
      });
      if (arrowEl) {
        gsap.to(arrowEl, {
          x: 0,
          y: 0,
          duration: 0.28,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
    };

    card.addEventListener("pointerenter", onPointerEnter);
    card.addEventListener("pointermove", onPointerMove);
    card.addEventListener("pointerleave", onPointerLeave);

    return () => {
      card.removeEventListener("pointerenter", onPointerEnter);
      card.removeEventListener("pointermove", onPointerMove);
      card.removeEventListener("pointerleave", onPointerLeave);
      gsap.set(card, { clearProps: "transform" });
    };
  }, []);

  return (
    <article
      ref={cardRef}
      className="group relative flex h-full w-full min-w-0 flex-col overflow-hidden rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)] shadow-[var(--shadow-card)] transition-colors duration-300 hover:border-[var(--border-accent)] hover:bg-[var(--surface-card-hover)] hover:shadow-[var(--shadow-elevated)] sm:rounded-[1.65rem]"
    >
      {/* Pointer-tracking Cyan/Electric-Blue Border Spotlight */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 opacity-0"
        style={{
          background:
            "radial-gradient(320px circle at var(--card-mx, 50%) var(--card-my, 50%), rgba(0, 229, 255, 0.16), transparent 70%)",
        }}
      />

      {/* 1. Preview Image + 2. Category & 3. Featured Labels */}
      <Link
        href={`/websites/${website.slug}`}
        aria-label={`View details for ${website.name}`}
        className={`relative block w-full overflow-hidden border-b border-[var(--border)] bg-[var(--surface)] ${
          compact ? "aspect-[16/9]" : "aspect-[16/10]"
        }`}
      >
        {!imageFailed ? (
          <Image
            src={website.image}
            alt={`${website.name} — ${website.categoryLabel} project preview`}
            fill
            sizes={
              compact
                ? "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                : "(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            }
            onError={() => setImageFailed(true)}
            className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[var(--surface)] p-6 text-center">
            <Layers className="h-7 w-7 text-[var(--accent-strong)]" />
            <span className="text-sm font-medium text-[var(--foreground)]">
              {website.name}
            </span>
            <span className="text-xs text-[var(--muted)]">
              Preview visual unavailable
            </span>
          </div>
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030712]/75 via-transparent to-[#030712]/20 opacity-40 transition-opacity duration-500 group-hover:opacity-65"
        />

        <div
          className={`absolute flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 ${
            compact ? "left-2.5 right-2.5 top-2.5" : "left-3.5 right-3.5 top-3.5"
          }`}
        >
          <Badge variant="charcoal" className="max-w-full truncate backdrop-blur-md">
            {website.categoryLabel}
          </Badge>
          {website.notForSale ? (
            <Badge variant="outline" className="max-w-full bg-[var(--background)]/85 backdrop-blur-md">
              {website.saleStatus === "sold" ? "Sold" : "In Progress"}
            </Badge>
          ) : (
            website.featured && (
              <Badge variant="accent" className="backdrop-blur-md">
                Featured
              </Badge>
            )
          )}
        </div>
      </Link>

      {/* Card Body */}
      <div
        className={`relative z-20 flex min-w-0 flex-1 flex-col ${
          compact ? "p-4 sm:p-4.5" : "p-5 sm:p-6"
        }`}
      >
        {/* 4. Website Name */}
        <Link href={`/websites/${website.slug}`} className="block">
          <h3
            className={`line-clamp-1 font-semibold tracking-tight text-[var(--foreground)] transition-colors duration-200 group-hover:text-[var(--accent-strong)] ${
              compact ? "text-base sm:text-lg" : "text-lg sm:text-xl"
            }`}
          >
            {website.name}
          </h3>
        </Link>

        {/* 5. Short Description */}
        <p
          className={`line-clamp-2 leading-relaxed text-[var(--muted)] ${
            compact
              ? "mt-1.5 min-h-[2.35rem] text-xs sm:text-[13px]"
              : "mt-2 min-h-[2.75rem] text-sm"
          }`}
        >
          {website.shortDescription}
        </p>

        {/* 6. Starting Price / Showcase Status */}
        <div
          className={`flex flex-wrap items-center justify-between gap-x-2 gap-y-1 rounded-xl border border-[var(--border)] bg-[var(--surface)]/70 transition-colors duration-300 group-hover:border-[var(--border-accent)] ${
            compact ? "mt-3 px-3 py-2" : "mt-4 px-3.5 py-2.5"
          }`}
        >
          <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--muted)]">
            {website.notForSale
              ? "Project Status"
              : website.price !== null
                ? "Starting at"
                : "Pricing"}
          </span>
          <span
            className={`min-w-0 text-right font-mono font-semibold text-[var(--accent-strong)] ${
              compact ? "text-xs sm:text-sm" : "text-sm"
            }`}
          >
            {website.notForSale
              ? website.saleStatus === "sold"
                ? "Sold · Delivered Client Work"
                : "In Progress · Not for Sale"
              : formatWebsitePrice(website.price)}
          </span>
        </div>

        {/* 7. Technology Stack */}
        <div
          className={`flex min-h-[1.6rem] flex-wrap items-center gap-1.5 ${
            compact ? "mt-2.5" : "mt-3.5"
          }`}
        >
          {displayedTech.map((tech) => (
            <TechnologyBadge key={tech} label={tech} />
          ))}
          {extraTechCount > 0 && (
            <TechnologyBadge label={`+${extraTechCount}`} />
          )}
        </div>

        {/* 8. View Details & 9. Live Preview Actions */}
        <div className={`mt-auto ${compact ? "pt-3.5" : "pt-5"}`}>
          <div
            className={`grid grid-cols-1 gap-2 border-t border-[var(--border)] min-[380px]:grid-cols-2 ${
              compact ? "pt-3" : "pt-4 gap-2.5"
            }`}
          >
            <Link
              href={`/websites/${website.slug}`}
              className={`inline-flex w-full min-w-0 items-center justify-center gap-1.5 rounded-full bg-[var(--primary)] px-3 text-xs font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--primary-hover)] ${
                compact ? "min-h-9 py-1.5" : "min-h-10 px-3.5 py-2"
              }`}
            >
              <span className="truncate">
                {website.saleStatus === "sold"
                  ? "View Case Study"
                  : website.notForSale
                    ? "View Progress"
                    : "View Details"}
              </span>
              <span data-gsap-arrow className="inline-flex shrink-0">
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            {website.demoUrl ? (
              <a
                href={website.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex w-full min-w-0 items-center justify-center gap-1.5 rounded-full border border-[var(--border-accent)] bg-[var(--accent-soft)] px-3 text-xs font-semibold text-[var(--accent-strong)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)] ${
                  compact ? "min-h-9 py-1.5" : "min-h-10 px-3.5 py-2"
                }`}
              >
                <span className="truncate">Live Preview</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              </a>
            ) : (
              <Link
                href={`/websites/${website.slug}#showcase`}
                className={`inline-flex w-full min-w-0 items-center justify-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--foreground-secondary)] transition-colors hover:border-[var(--border-accent)] hover:text-[var(--foreground)] ${
                  compact ? "min-h-9 py-1.5 text-[11px]" : "min-h-10 px-3.5 py-2"
                }`}
              >
                <span className="truncate">Screen Previews</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
