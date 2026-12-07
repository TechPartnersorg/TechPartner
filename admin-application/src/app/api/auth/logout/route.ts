import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ensureDatabaseReady, revokeSessionToken } from "@wds/shared/server";
import {
  ADMIN_SESSION_COOKIE,
  clearAdminSessionCookie,
} from "@/lib/admin-auth";

export async function POST() {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (rawToken) {
    const db = await ensureDatabaseReady();
    await revokeSessionToken(db, rawToken);
  }
  const response = NextResponse.json({ ok: true });
  clearAdminSessionCookie(response);
  return response;
}
