/* eslint-disable @next/next/no-img-element */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt =
  "Build Your Digital Presence With TechPartners — Professional Websites. Modern Design. Powerful Experiences.";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const logoBuffer = await readFile(
  join(process.cwd(), "public/branding/logo/logo-compact-dark.png"),
  "base64"
);
const logoSrc = `data:image/png;base64,${logoBuffer}`;

export default async function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background:
            "linear-gradient(135deg, #030712 0%, #070D1A 55%, #101B30 100%)",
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

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 22,
            maxWidth: "960px",
          }}
        >
          <div
            style={{
              fontSize: 58,
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.02em",
              color: "#F5F8FF",
            }}
          >
            Build Your Digital Presence With TechPartners
          </div>
          <div
            style={{
              fontSize: 27,
              fontWeight: 400,
              lineHeight: 1.4,
              color: "#A6B4C8",
            }}
          >
            Professional Websites. Modern Design. Powerful Experiences.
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
          <div style={{ color: "#00E5FF", fontWeight: 600 }}>
            www.techpartners.in
          </div>
          <div>Website Design · Custom Development · Digital Showroom</div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
