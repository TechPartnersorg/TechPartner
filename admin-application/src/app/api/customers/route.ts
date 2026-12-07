import { connection, NextResponse } from "next/server";
import {
  ensureDatabaseReady,
  listAllProjectsAdmin,
  listCustomersAdmin,
} from "@wds/shared/server";
import { requireAdminApi } from "@/lib/admin-auth";

export async function GET() {
  await connection();
  const auth = await requireAdminApi("customers:read");
  if (!auth.ok) return auth.response;

  const db = await ensureDatabaseReady();
  const [customers, projects] = await Promise.all([
    listCustomersAdmin(db),
    listAllProjectsAdmin(db),
  ]);

  return NextResponse.json({ customers, projects });
}
