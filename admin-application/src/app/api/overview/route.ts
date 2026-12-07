import { connection, NextResponse } from "next/server";
import {
  ensureDatabaseReady,
  getAdminRevenueAndCountsSummary,
  listAllProjectsAdmin,
  listInquiriesAdmin,
  listQuotationsAdmin,
  listReviewsAdmin,
} from "@wds/shared/server";
import { requireAdminApi } from "@/lib/admin-auth";

export async function GET() {
  await connection();
  const auth = await requireAdminApi("catalog:read");
  if (!auth.ok) return auth.response;

  const db = await ensureDatabaseReady();
  const [summary, recentInquiries, recentQuotes, pendingReviews, recentProjects] =
    await Promise.all([
      getAdminRevenueAndCountsSummary(db),
      listInquiriesAdmin(db, { limit: 8 }),
      listQuotationsAdmin(db, 8),
      listReviewsAdmin(db, "pending"),
      listAllProjectsAdmin(db),
    ]);

  return NextResponse.json({
    summary,
    recentInquiries,
    recentQuotes,
    pendingReviews: pendingReviews.slice(0, 8),
    recentProjects: recentProjects.slice(0, 8),
  });
}
