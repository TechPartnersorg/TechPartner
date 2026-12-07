import { connection, NextResponse } from "next/server";
import type { ReviewModerationStatus } from "@wds/shared";
import { ensureDatabaseReady, listReviewsAdmin } from "@wds/shared/server";
import { requireAdminApi } from "@/lib/admin-auth";

export async function GET(request: Request) {
  await connection();
  const auth = await requireAdminApi("reviews:read");
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const status = url.searchParams.get("status") as ReviewModerationStatus | null;

  const db = await ensureDatabaseReady();
  const reviews = await listReviewsAdmin(db, status || undefined);
  return NextResponse.json({ reviews });
}
