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
          backgroundColor: "#242424",
          color: "#FFFFFF",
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
              border: "1px solid #9FA3A7",
              backgroundColor: "#474B4F",
              color: "#FFFFFF",
              fontSize: 18,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
            }}
          >
            {category}
          </div>

          {startingPrice ? (
            <div
              style={{
                display: "flex",
                fontSize: 22,
                fontWeight: 600,
                color: "#D9D9D9",
              }}
            >
              Starting {startingPrice}
            </div>
          ) : null}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              fontSize: 60,
              fontWeight: 600,
              lineHeight: 1.08,
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: 24,
              lineHeight: 1.45,
              color: "#D9D9D9",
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
            borderTop: "1px solid #474B4F",
            paddingTop: 22,
            fontSize: 18,
            color: "#9FA3A7",
          }}
        >
          <div>{studioConfig.name}</div>
          <div>Basic · Professional · Premium / Enterprise</div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
