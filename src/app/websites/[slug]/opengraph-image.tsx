/* eslint-disable @next/next/no-img-element */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { studioConfig } from "@/config/studio";
import { WEBSITES } from "@/data/websites";
import { formatWebsitePrice, getWebsiteBySlug } from "@/lib/catalog";

export const alt = "Website Edition Preview";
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
  return WEBSITES.map((website) => ({
    slug: website.slug,
  }));
}

export default async function WebsiteOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const website = getWebsiteBySlug(slug);
  const logoSrc = await getCompactLogoDataUrl();

  const title = website?.name ?? studioConfig.name;
  const category = website?.categoryLabel ?? "Digital Showroom";
  const description = website?.shortDescription ?? studioConfig.description;
  const startingPrice = website ? formatWebsitePrice(website.price) : "";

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
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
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

          {website?.notForSale ? (
            <div
              style={{
                display: "flex",
                fontSize: 20,
                fontWeight: 600,
                color: "#00E5FF",
              }}
            >
              {website.saleStatus === "sold"
                ? "Sold · Delivered Project"
                : "In Progress · Not for Sale"}
            </div>
          ) : startingPrice ? (
            <div
              style={{
                display: "flex",
                fontSize: 22,
                fontWeight: 600,
                color: "#00E5FF",
              }}
            >
              {website?.price !== null
                ? `Starting ${startingPrice}`
                : startingPrice}
            </div>
          ) : null}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              fontSize: 60,
              fontWeight: 700,
              lineHeight: 1.08,
              color: "#F5F8FF",
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: 24,
              lineHeight: 1.45,
              color: "#A6B4C8",
              maxWidth: "960px",
            }}
          >
            {description}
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
          <div>
            {website?.saleStatus === "sold"
              ? "Delivered Client Portfolio · Already Sold"
              : website?.notForSale
                ? "Active Client Build · Progress Trust Showcase"
                : website?.packages.length
                  ? "Basic · Professional · Premium / Enterprise"
                  : "Full Application Walkthrough & Custom Enquiry"}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
