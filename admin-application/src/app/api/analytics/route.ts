import { connection, NextResponse } from "next/server";
import type { AnalyticsTimeRange } from "@wds/shared";
import { ensureDatabaseReady, getAnalyticsReport } from "@wds/shared/server";
import { requireAdminApi } from "@/lib/admin-auth";

const VALID_RANGES = new Set<AnalyticsTimeRange>([
  "today",
  "yesterday",
  "7d",
  "30d",
  "90d",
  "custom",
]);

export async function GET(request: Request) {
  await connection();
  const auth = await requireAdminApi("analytics:read");
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const rawRange = url.searchParams.get("range") as AnalyticsTimeRange | null;
  const preset: AnalyticsTimeRange =
    rawRange && VALID_RANGES.has(rawRange) ? rawRange : "30d";

  const db = await ensureDatabaseReady();
  const report = await getAnalyticsReport(db, {
    preset,
    from: url.searchParams.get("from"),
    to: url.searchParams.get("to"),
  });

  return NextResponse.json({ report });
}
