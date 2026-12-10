import type { MetadataRoute } from "next";
import { studioConfig } from "@/config/studio";
import { BLOG_POSTS } from "@/data/blog";
import { SERVICE_SEO_DETAILS } from "@/data/service-seo";
import { WEBSITES } from "@/data/websites";

const CANONICAL_SITE_URL = "https://www.techpartners.in";
const CORE_LAST_MODIFIED = new Date("2026-12-08T00:00:00.000Z");

function toValidDate(value: string | undefined, fallback: Date): Date {
  if (!value) return fallback;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? fallback : parsed;
}

function getLatestDate(dates: Date[], fallback: Date): Date {
  if (dates.length === 0) return fallback;
  let latest = fallback;
  for (const date of dates) {
    if (date.getTime() > latest.getTime()) {
      latest = date;
    }
  }
  return latest;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const configuredUrl = studioConfig.siteUrl.replace(/\/+$/, "");
  const baseUrl = configuredUrl.startsWith("https://")
    ? configuredUrl
    : CANONICAL_SITE_URL;

  const activeWebsites = WEBSITES.filter(
    (site) => site.isActive !== false && site.slug.trim().length > 0
  );

  const latestWebsiteDate = getLatestDate(
    activeWebsites.map((site) => toValidDate(site.releaseDate, CORE_LAST_MODIFIED)),
    CORE_LAST_MODIFIED
  );

  const latestBlogDate = getLatestDate(
    BLOG_POSTS.map((post) => toValidDate(post.updatedAt, CORE_LAST_MODIFIED)),
    CORE_LAST_MODIFIED
  );

  const coreEntries: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: latestWebsiteDate,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/websites`,
      lastModified: latestWebsiteDate,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/services`,
      lastModified: CORE_LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: latestBlogDate,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: CORE_LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: CORE_LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: CORE_LAST_MODIFIED,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: CORE_LAST_MODIFIED,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const serviceEntries: MetadataRoute.Sitemap = SERVICE_SEO_DETAILS.filter(
    (srv) => srv.slug.trim().length > 0
  ).map((srv) => ({
    url: `${baseUrl}/services/${srv.slug}`,
    lastModified: CORE_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.9,
  }));

  const websiteEntries: MetadataRoute.Sitemap = activeWebsites.map((site) => ({
    url: `${baseUrl}/websites/${site.slug}`,
    lastModified: toValidDate(site.releaseDate, CORE_LAST_MODIFIED),
    changeFrequency: "monthly",
    priority: site.featured ? 0.85 : 0.75,
  }));

  const blogEntries: MetadataRoute.Sitemap = BLOG_POSTS.filter(
    (post) => post.slug.trim().length > 0
  ).map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: toValidDate(post.updatedAt, CORE_LAST_MODIFIED),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const deduped = new Map<string, MetadataRoute.Sitemap[number]>();
  for (const entry of [
    ...coreEntries,
    ...serviceEntries,
    ...websiteEntries,
    ...blogEntries,
  ]) {
    if (!deduped.has(entry.url)) {
      deduped.set(entry.url, entry);
    }
  }

  return Array.from(deduped.values());
}
