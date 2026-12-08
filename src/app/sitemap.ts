import type { MetadataRoute } from "next";
import { studioConfig } from "@/config/studio";
import { BLOG_POSTS } from "@/data/blog";
import { SERVICE_SEO_DETAILS } from "@/data/service-seo";
import { WEBSITES } from "@/data/websites";

const CORE_LAST_MODIFIED = new Date("2026-12-08T00:00:00.000Z");

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = studioConfig.siteUrl;

  const coreEntries: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: CORE_LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/websites`,
      lastModified: CORE_LAST_MODIFIED,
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
      lastModified: CORE_LAST_MODIFIED,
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

  const serviceEntries: MetadataRoute.Sitemap = SERVICE_SEO_DETAILS.map((srv) => ({
    url: `${baseUrl}/services/${srv.slug}`,
    lastModified: CORE_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.9,
  }));

  const websiteEntries: MetadataRoute.Sitemap = WEBSITES.filter(
    (site) => site.isActive !== false
  ).map((site) => ({
    url: `${baseUrl}/websites/${site.slug}`,
    lastModified: new Date(site.releaseDate),
    changeFrequency: "monthly",
    priority: site.featured ? 0.85 : 0.75,
  }));

  const blogEntries: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.updatedAt),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...coreEntries, ...serviceEntries, ...websiteEntries, ...blogEntries];
}
