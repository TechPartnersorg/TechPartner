import { connection, NextResponse } from "next/server";
import type { InquiryStatus } from "@wds/shared";
import {
  ensureDatabaseReady,
  listInquiriesAdmin,
  listQuotationsAdmin,
} from "@wds/shared/server";
import { requireAdminApi } from "@/lib/admin-auth";

export async function GET(request: Request) {
  await connection();
  const auth = await requireAdminApi("inquiries:read");
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const status = url.searchParams.get("status") as InquiryStatus | null;

  const db = await ensureDatabaseReady();
  const [inquiries, quotations] = await Promise.all([
    listInquiriesAdmin(db, { status: status || undefined, limit: 150 }),
    listQuotationsAdmin(db, 150),
  ]);

  return NextResponse.json({ inquiries, quotations });
}
