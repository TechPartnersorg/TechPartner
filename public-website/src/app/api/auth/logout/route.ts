import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ensureDatabaseReady, revokeSessionToken } from "@wds/shared/server";
import {
  clearCustomerSessionCookie,
  CUSTOMER_SESSION_COOKIE,
} from "@/lib/http";

export async function POST() {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(CUSTOMER_SESSION_COOKIE)?.value;
  if (rawToken) {
    const db = await ensureDatabaseReady();
    await revokeSessionToken(db, rawToken);
  }
  const response = NextResponse.json({ ok: true });
  clearCustomerSessionCookie(response);
  return response;
}
