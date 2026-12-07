"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ExternalLink, Layers } from "lucide-react";
import { motion } from "motion/react";
import { formatWebsitePrice } from "@/lib/catalog";
import type { Website } from "@/types/studio";
import { Badge } from "@/components/ui/Badge";
import { TechnologyBadge } from "@/components/website/TechnologyBadge";

type WebsiteCardProps = {
  website: Website;
};

export function WebsiteCard({ website }: WebsiteCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const displayedTech = website.technologies.slice(0, 4);
  const extraTechCount = Math.max(0, website.technologies.length - displayedTech.length);

  return (
    <motion.article
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)] shadow-[var(--shadow-card)] transition-all duration-300 hover:border-[var(--border-accent)] hover:bg-[var(--surface-card-hover)] hover:shadow-[var(--shadow-elevated)] sm:rounded-[1.65rem]"
    >
      {/* 1. Large Website Preview Image + 2. Category & 3. Featured Labels */}
      <Link
        href={`/websites/${website.slug}`}
        aria-label={`View details for ${website.name}`}
        className="relative block aspect-[16/10] w-full overflow-hidden border-b border-[var(--border)] bg-[var(--surface)]"
      >
        {!imageFailed ? (
          <Image
            src={website.image}
            alt={`${website.name} website preview`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            onError={() => setImageFailed(true)}
            className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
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
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15 opacity-35 transition-opacity duration-500 group-hover:opacity-60"
        />

        <div className="absolute left-3.5 right-3.5 top-3.5 flex flex-wrap items-center justify-between gap-2">
          <Badge variant="charcoal" className="backdrop-blur-md">
            {website.categoryLabel}
          </Badge>
          {website.featured && (
            <Badge variant="accent" className="backdrop-blur-md">
              Featured
            </Badge>
          )}
        </div>
      </Link>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {/* 4. Website Name */}
        <Link href={`/websites/${website.slug}`} className="block">
          <h3 className="line-clamp-1 text-lg font-semibold tracking-tight text-[var(--foreground)] transition-colors duration-200 group-hover:text-[var(--accent-strong)] sm:text-xl">
            {website.name}
          </h3>
        </Link>

        {/* 5. Short Description */}
        <p className="mt-2 line-clamp-2 min-h-[2.75rem] text-sm leading-relaxed text-[var(--muted)]">
          {website.shortDescription}
        </p>

        {/* 6. Starting Price */}
        <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)]/70 px-3.5 py-2.5">
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
            Starting at
          </span>
          <span className="font-mono text-sm font-semibold text-[var(--accent-strong)]">
            {formatWebsitePrice(website.price)}
          </span>
        </div>

        {/* 7. Technology Stack */}
        <div className="mt-3.5 flex min-h-[1.75rem] flex-wrap items-center gap-1.5">
          {displayedTech.map((tech) => (
            <TechnologyBadge key={tech} label={tech} />
          ))}
          {extraTechCount > 0 && (
            <TechnologyBadge label={`+${extraTechCount}`} />
          )}
        </div>

        {/* 8. View Details & 9. Live Preview Actions */}
        <div className="mt-auto pt-5">
          <div className="grid grid-cols-1 gap-2.5 border-t border-[var(--border)] pt-4 min-[340px]:grid-cols-2">
            <Link
              href={`/websites/${website.slug}`}
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-[var(--primary)] px-3.5 py-2 text-xs font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--primary-hover)]"
            >
              <span>View Details</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>

            {website.demoUrl ? (
              <a
                href={website.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-[var(--border-accent)] bg-[var(--accent-soft)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-strong)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)]"
              >
                <span>Live Preview</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : (
              <Link
                href={`/websites/${website.slug}#showcase`}
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-2 text-xs font-medium text-[var(--foreground-secondary)] transition-colors hover:border-[var(--border-accent)] hover:text-[var(--foreground)]"
              >
                <span>Screen Previews</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
