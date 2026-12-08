import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Clock } from "lucide-react";
import { buildBlogPostMetadata } from "@/config/seo";
import { BLOG_POST_MAP, BLOG_POSTS, getBlogPostBySlug } from "@/data/blog";
import { STUDIO_SERVICES } from "@/data/catalog";
import { WEBSITES } from "@/data/websites";
import {
  buildBlogPostingJsonLd,
  buildBreadcrumbJsonLd,
} from "@/lib/seo-schema";
import { GsapGlowLine } from "@/components/animations/GsapGlowLine";
import { StudioCTA } from "@/components/sections/StudioCTA";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { FaqSection } from "@/components/seo/FaqSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { Badge } from "@/components/ui/Badge";
import { StudioButton } from "@/components/ui/Button";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) {
    return {
      title: "Article Not Found",
    };
  }
  return buildBlogPostMetadata(post);
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Insights & Guides", href: "/blog" },
    { label: post.category, href: `/blog/${post.slug}` },
  ];

  const relatedServices = post.relatedServiceSlugs
    .map((s) => STUDIO_SERVICES.find((item) => item.slug === s))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const relatedWebsites = post.relatedWebsiteSlugs
    .map((s) => WEBSITES.find((site) => site.slug === s))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const relatedPosts = post.relatedPostSlugs
    .map((s) => BLOG_POST_MAP[s])
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd data={buildBlogPostingJsonLd(post)} />

      {/* Article Header */}
      <section className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--surface)]/35">
        <div
          aria-hidden="true"
          className="studio-grid-bg pointer-events-none absolute inset-0 opacity-20"
        />
        <div className="studio-container relative py-8 sm:py-10 lg:py-12">
          <Breadcrumbs items={breadcrumbs} className="mb-4" />

          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="accent">{post.category}</Badge>
            <span className="inline-flex items-center gap-1 font-mono text-xs text-[var(--muted)]">
              <Clock className="h-3.5 w-3.5" />
              {post.readTimeMinutes} min read
            </span>
            <time
              dateTime={post.updatedAt}
              className="font-mono text-xs text-[var(--muted)]"
            >
              Updated {post.updatedAt}
            </time>
          </div>

          <h1 className="studio-page-title mt-4 max-w-4xl font-semibold text-[var(--foreground)]">
            {post.title}
          </h1>

          <p className="studio-lead-text mt-3 max-w-3xl text-[var(--muted)]">
            {post.excerpt}
          </p>
        </div>
        <GsapGlowLine className="relative z-10" />
      </section>

      {/* Article Content */}
      <article className="studio-container studio-section-y">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            {post.sections.map((section) => (
              <section key={section.heading} className="space-y-3">
                <h2 className="text-xl font-semibold tracking-tight text-[var(--foreground)] sm:text-2xl">
                  {section.heading}
                </h2>
                {section.paragraphs.map((para) => (
                  <p
                    key={para}
                    className="text-sm leading-relaxed text-[var(--foreground-secondary)] sm:text-[15px]"
                  >
                    {para}
                  </p>
                ))}
                {section.bullets && section.bullets.length > 0 && (
                  <ul className="space-y-2 rounded-[1.25rem] border border-[var(--border)] bg-[var(--background-elevated)] p-4.5 sm:p-5">
                    {section.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--foreground-secondary)] sm:text-sm"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-strong)]" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            {post.faqs.length > 0 && (
              <FaqSection
                heading="Quick Answers"
                faqs={post.faqs}
                className="border-t border-[var(--border)] pt-8"
              />
            )}

            <div className="border-t border-[var(--border)] pt-6">
              <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-strong)] hover:underline sm:text-sm"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to all guides</span>
              </Link>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="space-y-5 lg:col-span-4">
            <div className="rounded-[1.35rem] border border-[var(--border-accent)] bg-[var(--background-elevated)] p-5 shadow-[var(--shadow-card)] sm:rounded-[1.5rem]">
              <h2 className="text-base font-semibold text-[var(--foreground)]">
                Need help planning your project?
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">
                Estimate pages, integrations, and maintenance plans or message us directly
                for a custom recommendation.
              </p>
              <div className="mt-4 flex flex-col gap-2">
                <StudioButton href="/services#custom-configurator" variant="accent" size="sm">
                  <span>Open Pricing Configurator</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </StudioButton>
                <StudioButton href="/contact" variant="outline" size="sm">
                  <span>Talk to Studio</span>
                </StudioButton>
              </div>
            </div>

            {relatedServices.length > 0 && (
              <div className="rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] p-5 sm:rounded-[1.5rem]">
                <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent-strong)]">
                  Related Services
                </h2>
                <ul className="mt-3 space-y-2">
                  {relatedServices.map((srv) => (
                    <li key={srv.slug}>
                      <Link
                        href={`/services/${srv.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--foreground-secondary)] hover:text-[var(--accent-strong)]"
                      >
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--accent-strong)]" />
                        <span>{srv.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {relatedWebsites.length > 0 && (
              <div className="rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] p-5 sm:rounded-[1.5rem]">
                <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent-strong)]">
                  Showroom Examples
                </h2>
                <ul className="mt-3 space-y-2">
                  {relatedWebsites.map((site) => (
                    <li key={site.slug}>
                      <Link
                        href={`/websites/${site.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--foreground-secondary)] hover:text-[var(--accent-strong)]"
                      >
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--accent-strong)]" />
                        <span>
                          {site.name} ({site.categoryLabel})
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {relatedPosts.length > 0 && (
              <div className="rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] p-5 sm:rounded-[1.5rem]">
                <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent-strong)]">
                  Continue Reading
                </h2>
                <ul className="mt-3 space-y-2">
                  {relatedPosts.map((rel) => (
                    <li key={rel.slug}>
                      <Link
                        href={`/blog/${rel.slug}`}
                        className="inline-flex items-start gap-1.5 text-xs font-medium text-[var(--foreground-secondary)] hover:text-[var(--accent-strong)]"
                      >
                        <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-strong)]" />
                        <span>{rel.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </article>

      <StudioCTA />
    </>
  );
}
