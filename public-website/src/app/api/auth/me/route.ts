import { connection, NextResponse } from "next/server";
import {
  ensureDatabaseReady,
  listCustomerProjects,
} from "@wds/shared/server";
import { getAuthenticatedCustomer } from "@/lib/http";

export async function GET() {
  await connection();
  const user = await getAuthenticatedCustomer();
  if (!user) {
    return NextResponse.json({ user: null, projects: [] });
  }

  const db = await ensureDatabaseReady();
  const projects = await listCustomerProjects(db, user.id);

  return NextResponse.json({
    user,
    projects,
  });
}
