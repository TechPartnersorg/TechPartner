import { NextResponse } from "next/server";
import { ensureDatabaseReady, recordAnalyticsEvent } from "@wds/shared/server";
import { enforcePublicRateLimit, getClientIpAndUa } from "@/lib/http";

const ALLOWED_EVENTS = new Set([
  "page_view",
  "project_view",
  "service_view",
  "quote_calculated",
  "inquiry_submitted",
]);

export async function POST(request: Request) {
  const limited = await enforcePublicRateLimit("analytics-collect", 90, 60);
  if (limited) return limited;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const eventType =
    typeof body.eventType === "string" ? body.eventType : "page_view";
  if (!ALLOWED_EVENTS.has(eventType)) {
    return NextResponse.json({ error: "Unsupported event type." }, { status: 400 });
  }

  const path = typeof body.path === "string" ? body.path : "/";
  const { ip, userAgent } = await getClientIpAndUa();
  const db = await ensureDatabaseReady();

  const res = await recordAnalyticsEvent(db, {
    sessionId: typeof body.sessionId === "string" ? body.sessionId : null,
    eventType: eventType as
      | "page_view"
      | "project_view"
      | "service_view"
      | "quote_calculated"
      | "inquiry_submitted",
    path,
    websiteSlug:
      typeof body.websiteSlug === "string" ? body.websiteSlug : null,
    referrer: typeof body.referrer === "string" ? body.referrer : null,
    ip,
    userAgent,
  });

  return NextResponse.json(res);
}
