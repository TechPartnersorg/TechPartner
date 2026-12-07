import { connection, NextResponse } from "next/server";
import { ensureDatabaseReady, listAuditLogs } from "@wds/shared/server";
import { requireAdminApi } from "@/lib/admin-auth";

export async function GET() {
  await connection();
  const auth = await requireAdminApi("audit:read");
  if (!auth.ok) return auth.response;

  const db = await ensureDatabaseReady();
  const logs = await listAuditLogs(db, 150);
  return NextResponse.json({ logs });
}
