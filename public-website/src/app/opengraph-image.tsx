/* eslint-disable @next/next/no-img-element */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "TechPartners — Digital Architecture & Showroom";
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

export default async function OpenGraphImage() {
  const logoSrc = await getCompactLogoDataUrl();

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
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <img
            src={logoSrc}
            alt="TechPartners"
            height={68}
            style={{ objectFit: "contain" }}
          />
          <div
            style={{
              width: 2,
              height: 44,
              backgroundColor: "#00A8FF",
            }}
          />
          <div
            style={{
              fontSize: 22,
              fontWeight: 600,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#F5F8FF",
            }}
          >
            TECHPARTNERS
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: "820px" }}>
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              padding: "8px 18px",
              borderRadius: "999px",
              border: "1px solid rgba(0, 229, 255, 0.55)",
              backgroundColor: "rgba(0, 168, 255, 0.14)",
              color: "#00E5FF",
              fontSize: 16,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
            }}
          >
            Digital Showroom &amp; Custom Engineering
          </div>
          <div
            style={{
              fontSize: 58,
              fontWeight: 700,
              lineHeight: 1.08,
              color: "#F5F8FF",
            }}
          >
            Futuristic Websites Built for Performance.
          </div>
          <div
            style={{
              fontSize: 23,
              lineHeight: 1.45,
              color: "#A6B4C8",
            }}
          >
            Ready-made editions and bespoke multi-stack engineering across 19 industry categories.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(0, 168, 255, 0.25)",
            paddingTop: 20,
            fontSize: 18,
            color: "#A6B4C8",
          }}
        >
          <div>Basic · Professional · Premium / Enterprise</div>
          <div style={{ color: "#00E5FF" }}>Starting ₹4,999</div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
