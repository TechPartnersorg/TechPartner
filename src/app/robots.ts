import type { MetadataRoute } from "next";
import { studioConfig } from "@/config/studio";

const CANONICAL_SITE_URL = "https://www.techpartners.in";
const DISALLOWED_PATHS = ["/api/", "/admin/", "/dashboard/", "/auth/", "/login/"];

export default function robots(): MetadataRoute.Robots {
  const configuredUrl = studioConfig.siteUrl.replace(/\/+$/, "");
  const baseUrl = configuredUrl.startsWith("https://")
    ? configuredUrl
    : CANONICAL_SITE_URL;

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: DISALLOWED_PATHS,
      },
      {
        userAgent: ["Googlebot", "Bingbot", "OAI-SearchBot"],
        allow: "/",
        disallow: DISALLOWED_PATHS,
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
