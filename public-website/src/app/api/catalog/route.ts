import { connection, NextResponse } from "next/server";
import { loadPublicCatalogBundle } from "@/lib/server-data";

export async function GET() {
  await connection();
  const bundle = await loadPublicCatalogBundle();
  return NextResponse.json({
    websites: bundle.websites,
    categories: bundle.categories,
    features: bundle.features,
    maintenancePlans: bundle.maintenancePlans,
    rules: bundle.rules,
  });
}
