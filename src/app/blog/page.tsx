import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import { buildCoreMetadata, CORE_PAGE_SEO } from "@/config/seo";
import { BLOG_POSTS } from "@/data/blog";
import {
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
} from "@/lib/seo-schema";
import { GsapGlowLine } from "@/components/animations/GsapGlowLine";
import { StudioCTA } from "@/components/sections/StudioCTA";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = buildCoreMetadata("blog");

export default function BlogIndexPage() {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Insights & Guides", href: "/blog" },
  ];

  const blogSeo = CORE_PAGE_SEO.blog;

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd
        data={buildCollectionPageJsonLd({
          name: blogSeo.title,
          description: blogSeo.description,
          path: "/blog",
          items: BLOG_POSTS.map((post) => ({
            name: post.title,
            url: `/blog/${post.slug}`,
          })),
        })}
      />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--surface)]/35">
        <div
          aria-hidden="true"
          className="studio-grid-bg pointer-events-none absolute inset-0 opacity-20"
        />
        <div className="studio-container relative py-8 sm:py-10 lg:py-12">
          <Breadcrumbs items={breadcrumbs} className="mb-4" />
          <Badge variant="accent">
            <BookOpen className="h-3 w-3" />
            <span>Engineering &amp; Pricing Guides</span>
          </Badge>
          <h1 className="studio-page-title mt-4 max-w-4xl font-semibold text-[var(--foreground)]">
            Practical guides on{" "}
            <span className="font-semibold metallic-accent-text">
              building &amp; scaling websites.
            </span>
          </h1>
          <p className="studio-lead-text mt-3 max-w-2xl text-[var(--muted)]">
            Clear, real-world advice on website costs in India, choosing the right tech
            stack, e-commerce engineering, payment gateways, AI workflows, and ongoing care.
          </p>
        </div>
        <GsapGlowLine className="relative z-10" />
      </section>

      {/* Articles Grid (Compact Home-sized cards) */}
      <section className="studio-container studio-section-y">
        <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {BLOG_POSTS.map((post) => (
            <article
              key={post.slug}
              className="group flex h-full flex-col justify-between rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] p-5 shadow-[var(--shadow-card)] transition-colors duration-300 hover:border-[var(--border-accent)] hover:bg-[var(--surface-card-hover)] sm:rounded-[1.5rem]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <Badge variant="outline">{post.category}</Badge>
                  <span className="inline-flex items-center gap-1 font-mono text-[var(--muted)]">
                    <Clock className="h-3 w-3" />
                    {post.readTimeMinutes} min read
                  </span>
                </div>

                <Link href={`/blog/${post.slug}`} className="block">
                  <h2 className="mt-3.5 text-base font-semibold leading-snug tracking-tight text-[var(--foreground)] transition-colors group-hover:text-[var(--accent-strong)] sm:text-lg">
                    {post.title}
                  </h2>
                </Link>

                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[var(--muted)] sm:text-[13px]">
                  {post.excerpt}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs">
                <time dateTime={post.updatedAt} className="font-mono text-[11px] text-[var(--muted)]">
                  Updated {post.updatedAt}
                </time>
                <Link
                  href={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1 font-semibold text-[var(--accent-strong)] hover:underline"
                >
                  <span>Read guide</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <StudioCTA />
    </>
  );
}
