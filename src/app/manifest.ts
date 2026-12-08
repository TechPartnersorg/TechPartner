import type { MetadataRoute } from "next";
import { BRANDING_ASSETS } from "@/config/branding";
import { studioConfig } from "@/config/studio";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${studioConfig.name} — ${studioConfig.tagline}`,
    short_name: studioConfig.name,
    description: studioConfig.description,
    start_url: "/",
    display: "standalone",
    background_color: "#030712",
    theme_color: "#00A8FF",
    icons: [
      {
        src: BRANDING_ASSETS.icons.dark,
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: BRANDING_ASSETS.icons.favicon32,
        sizes: "32x32",
        type: "image/png",
      },
    ],
  };
}
