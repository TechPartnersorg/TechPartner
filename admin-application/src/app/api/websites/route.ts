import { connection, NextResponse } from "next/server";
import {
  sanitizeOptionalHttpUrl,
  sanitizePlainText,
  sanitizeSlug,
  sanitizeStringArray,
  type CategorySlug,
  type WebsiteAvailability,
  type WebsiteFeatureInventoryItem,
} from "@wds/shared";
import {
  ensureDatabaseReady,
  listFeatures,
  listWebsites,
  recordAuditLog,
  upsertWebsite,
} from "@wds/shared/server";
import { requireAdminApi } from "@/lib/admin-auth";

export async function GET() {
  await connection();
  const auth = await requireAdminApi("catalog:read");
  if (!auth.ok) return auth.response;

  const db = await ensureDatabaseReady();
  const [websites, features] = await Promise.all([
    listWebsites(db, { includeInactive: true }),
    listFeatures(db, { includeInactive: true }),
  ]);

  return NextResponse.json({ websites, features });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi("catalog:write");
  if (!auth.ok) return auth.response;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const slug = sanitizeSlug(body.slug, 80);
  const name = sanitizePlainText(body.name, 140);
  const tagline = sanitizePlainText(body.tagline, 180) || name;
  const category = sanitizeSlug(body.category, 50) as CategorySlug;
  const categoryLabel = sanitizePlainText(body.categoryLabel, 80) || category;

  if (!slug || !name || !category) {
    return NextResponse.json(
      { error: "Website slug, name, and category are required." },
      { status: 400 }
    );
  }

  const basePrice =
    body.basePrice === null || body.basePrice === ""
      ? null
      : Math.max(0, Math.round(Number(body.basePrice) || 0));

  const includedPages = Math.max(1, Math.min(200, Math.round(Number(body.includedPages) || 4)));

  const image =
    sanitizeOptionalHttpUrl(body.image) ||
    "/images/websites/monolith-launchpad-desktop.svg";
  const demoUrl = sanitizeOptionalHttpUrl(body.demoUrl);

  const featureInventory: WebsiteFeatureInventoryItem[] = Array.isArray(
    body.featureInventory
  )
    ? body.featureInventory
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
        .map((item): WebsiteFeatureInventoryItem => ({
          featureSlug: sanitizeSlug(item.featureSlug, 80),
          status:
            item.status === "included"
              ? "included"
              : item.status === "not_applicable"
                ? "not_applicable"
                : "optional_upgrade",
          overridePrice:
            item.overridePrice !== undefined && item.overridePrice !== null && item.overridePrice !== ""
              ? Math.max(0, Math.round(Number(item.overridePrice)))
              : null,
        }))
        .filter((i) => Boolean(i.featureSlug))
    : [];

  const availability: WebsiteAvailability =
    body.availability === "Available for Customization" ||
    body.availability === "Bespoke Commission"
      ? body.availability
      : "Ready to Deploy";

  const db = await ensureDatabaseReady();
  const saved = await upsertWebsite(db, {
    id: typeof body.id === "string" ? body.id : undefined,
    slug,
    name,
    tagline,
    category,
    categoryLabel,
    shortDescription:
      sanitizePlainText(body.shortDescription, 500) || tagline,
    description:
      sanitizePlainText(body.description, 3000) ||
      sanitizePlainText(body.shortDescription, 500) ||
      tagline,
    purpose:
      sanitizePlainText(body.purpose, 1000) ||
      "Production digital showcase built around client goals.",
    targetAudience:
      sanitizePlainText(body.targetAudience, 500) || "Growing brands and businesses.",
    designConcept:
      sanitizePlainText(body.designConcept, 500) ||
      "Disciplined responsive typography and balanced spacing.",
    mainFunctionality:
      sanitizePlainText(body.mainFunctionality, 1000) ||
      "Responsive showcase pages with direct inquiry routing.",
    image,
    demoUrl,
    technologies: sanitizeStringArray(body.technologies, 20, 40),
    features: sanitizeStringArray(body.features, 30, 120),
    highlights: {
      architecture:
        sanitizePlainText(
          (body.highlights as Record<string, unknown> | undefined)?.architecture,
          140
        ) || "Modular Responsive Architecture",
      responsiveness:
        sanitizePlainText(
          (body.highlights as Record<string, unknown> | undefined)?.responsiveness,
          140
        ) || "Mobile, Tablet & Desktop",
      deliveryFormat:
        sanitizePlainText(
          (body.highlights as Record<string, unknown> | undefined)?.deliveryFormat,
          140
        ) || "Repository or Managed Deployment",
    },
    technicalInventory: {
      includedPages,
      frontendStack: sanitizeStringArray(body.technologies, 20, 40),
      backendStack: ["Configurable Backend"],
      database: sanitizePlainText(body.databaseNote, 120) || "Optional",
      authentication: featureInventory.some(
        (f) => f.featureSlug === "authentication" && f.status === "included"
      ),
      adminFunctionality: featureInventory.some(
        (f) => f.featureSlug === "admin-dashboard" && f.status === "included"
      ),
      paymentIntegration: featureInventory.some(
        (f) => f.featureSlug === "payment-gateway" && f.status === "included"
      ),
      whatsappIntegration: featureInventory.some(
        (f) => f.featureSlug === "whatsapp-integration" && f.status === "included"
      ),
      apiIntegrations: ["Email / WhatsApp Inquiry Routing"],
      deploymentRequirements: "Vercel or Node.js 20+ hosting",
      includedServices: sanitizeStringArray(body.features, 20, 120),
      optionalUpgrades: [],
    },
    basePrice,
    availability,
    featured: Boolean(body.featured),
    isActive: body.isActive !== false,
    releaseDate:
      sanitizePlainText(body.releaseDate, 20) ||
      new Date().toISOString().slice(0, 10),
    featureInventory,
  });

  await recordAuditLog(db, {
    actorUserId: auth.user.id,
    actorEmail: auth.user.email,
    action: "website.upsert",
    resourceType: "website",
    resourceId: saved.id,
    metadata: { slug: saved.slug, basePrice: saved.price, featured: saved.featured },
    ip: auth.ip,
  });

  return NextResponse.json({ website: saved }, { status: 201 });
}
