/* eslint-disable @next/next/no-img-element */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { studioConfig } from "@/config/studio";
import { BLOG_POSTS, getBlogPostBySlug } from "@/data/blog";

export const alt = "TechPartners Insights Guide";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

async function getCompactLogoDataUrl(): Promise<string> {
  const b64 = await readFile(
    join(process.cwd(), "public/branding/logo/logo-compact-dark.png"),
    "base64"
  );
  return `data:image/png;base64,${b64}`;
}

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({
    slug: post.slug,
  }));
}

export default async function BlogOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  const logoSrc = await getCompactLogoDataUrl();

  const category = post?.category ?? "Engineering Guide";
  const title = post?.title ?? studioConfig.name;
  const excerpt = post?.excerpt ?? studioConfig.description;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #030712 0%, #070D1A 55%, #101B30 100%)",
          color: "#F5F8FF",
          padding: "64px 76px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignSelf: "flex-start",
            padding: "8px 18px",
            borderRadius: "999px",
            border: "1px solid rgba(0, 229, 255, 0.55)",
            backgroundColor: "rgba(0, 168, 255, 0.14)",
            color: "#00E5FF",
            fontSize: 18,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
          }}
        >
          {category}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              fontSize: 52,
              fontWeight: 700,
              lineHeight: 1.12,
              color: "#F5F8FF",
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: 22,
              lineHeight: 1.45,
              color: "#A6B4C8",
              maxWidth: "960px",
            }}
          >
            {excerpt}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(0, 168, 255, 0.25)",
            paddingTop: 22,
            fontSize: 18,
            color: "#A6B4C8",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <img
              src={logoSrc}
              alt="TechPartners"
              height={34}
              style={{ objectFit: "contain" }}
            />
            <span style={{ color: "#F5F8FF", fontWeight: 600 }}>
              {studioConfig.name}
            </span>
          </div>
          <div>Engineering &amp; Pricing Guides · India</div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
