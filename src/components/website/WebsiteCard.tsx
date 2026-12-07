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
  featuredLayout?: boolean;
};

export function WebsiteCard({ website, featuredLayout = false }: WebsiteCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const displayedTech = website.technologies.slice(0, 4);
  const extraTechCount = Math.max(0, website.technologies.length - displayedTech.length);

  return (
    <motion.article
      whileHover={{ y: -5 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)] shadow-[var(--shadow-card)] transition-all duration-300 hover:border-[var(--border-accent)] hover:bg-[var(--surface-card-hover)] hover:shadow-[var(--shadow-elevated)] sm:rounded-[1.75rem]"
    >
      {/* Preview Viewport */}
      <Link
        href={`/websites/${website.slug}`}
        aria-label={`View details for ${website.name}`}
        className={`relative block w-full overflow-hidden border-b border-[var(--border)] bg-[var(--surface)] ${
          featuredLayout ? "aspect-[16/10]" : "aspect-[16/10]"
        }`}
      >
        {!imageFailed ? (
          <Image
            src={website.image}
            alt={`${website.name} website preview`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1536px) 50vw, 33vw"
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

        {/* Subtle gradient sheen on hover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-30 transition-opacity duration-500 group-hover:opacity-55"
        />

        {/* Top overlay metadata */}
        <div className="absolute left-3.5 right-3.5 top-3.5 flex flex-wrap items-center justify-between gap-2 sm:left-4 sm:right-4 sm:top-4">
          <Badge variant="charcoal" className="backdrop-blur-md">
            {website.categoryLabel}
          </Badge>
          {website.featured && (
            <Badge variant="accent" className="backdrop-blur-md">
              Featured Edition
            </Badge>
          )}
        </div>
      </Link>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6 lg:p-7">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
            <span className="font-mono uppercase tracking-[0.12em]">
              {website.availability}
            </span>
            <span className="font-semibold text-[var(--accent-strong)]">
              {formatWebsitePrice(website.price)}
            </span>
          </div>

          <Link href={`/websites/${website.slug}`} className="mt-3 block">
            <h3 className="text-lg font-semibold tracking-tight text-[var(--foreground)] transition-colors duration-200 group-hover:text-[var(--accent-strong)] sm:text-xl lg:text-2xl">
              {website.name}
            </h3>
          </Link>

          <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-[var(--muted)]">
            {website.shortDescription}
          </p>

          {/* Tech Stack */}
          <div className="mt-4 flex flex-wrap gap-1.5 sm:mt-5">
            {displayedTech.map((tech) => (
              <TechnologyBadge key={tech} label={tech} />
            ))}
            {extraTechCount > 0 && (
              <TechnologyBadge label={`+${extraTechCount}`} />
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-6 flex flex-col gap-3 border-t border-[var(--border)] pt-4 min-[360px]:flex-row min-[360px]:items-center min-[360px]:justify-between sm:pt-5">
          <Link
            href={`/websites/${website.slug}`}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--foreground)] transition-colors hover:text-[var(--accent-strong)]"
          >
            <span>View Details</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>

          {website.demoUrl ? (
            <a
              href={website.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-[var(--border-accent)] bg-[var(--accent-soft)] px-4 py-2 text-xs font-semibold text-[var(--accent-strong)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)]"
            >
              <span>Live Preview</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : (
            <Link
              href={`/websites/${website.slug}#showcase`}
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-medium text-[var(--muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--foreground)]"
            >
              <span>Screen Previews</span>
            </Link>
          )}
        </div>
      </div>
    </motion.article>
  );
}
