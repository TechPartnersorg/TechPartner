import { ImageResponse } from "next/og";

export const alt = "Website Design Studio — Digital Architecture & Showroom";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: "#242424",
          color: "#FFFFFF",
          padding: "72px 84px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: "700px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "8px 18px",
              borderRadius: "999px",
              border: "1px solid #9FA3A7",
              backgroundColor: "#474B4F",
              color: "#FFFFFF",
              fontSize: 16,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              marginBottom: 28,
            }}
          >
            Digital Showroom &amp; Bespoke Web Studio
          </div>
          <div
            style={{
              fontSize: 64,
              fontWeight: 600,
              lineHeight: 1.08,
              marginBottom: 22,
            }}
          >
            Website Design Studio
          </div>
          <div
            style={{
              fontSize: 24,
              lineHeight: 1.45,
              color: "#D9D9D9",
            }}
          >
            Ready-made Next.js websites and bespoke web engineering crafted with
            restraint, precision, and motion craft.
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div
            style={{
              width: 210,
              height: 44,
              borderRadius: 999,
              backgroundColor: "#FFFFFF",
            }}
          />
          <div
            style={{
              width: 210,
              height: 44,
              borderRadius: 999,
              backgroundColor: "#D9D9D9",
            }}
          />
          <div
            style={{
              width: 210,
              height: 44,
              borderRadius: 999,
              backgroundColor: "#9FA3A7",
            }}
          />
          <div
            style={{
              width: 210,
              height: 44,
              borderRadius: 999,
              backgroundColor: "#474B4F",
              border: "1px solid #9FA3A7",
            }}
          />
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
