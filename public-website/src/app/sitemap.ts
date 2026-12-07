import type { MetadataRoute } from "next";
import { studioConfig } from "@/config/studio";
import { WEBSITES } from "@/data/websites";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = studioConfig.siteUrl;
  const staticRoutes = [
    "",
    "/websites",
    "/services",
    "/reviews",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
  ];

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: route === "" || route === "/websites" ? "weekly" : "monthly",
    priority: route === "" ? 1.0 : route === "/websites" ? 0.9 : 0.7,
  }));

  const websiteEntries: MetadataRoute.Sitemap = WEBSITES.map((site) => ({
    url: `${baseUrl}/websites/${site.slug}`,
    lastModified: new Date(site.releaseDate),
    changeFrequency: "monthly",
    priority: site.featured ? 0.85 : 0.75,
  }));

  return [...staticEntries, ...websiteEntries];
}
