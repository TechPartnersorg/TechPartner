import { NextResponse } from "next/server";
import {
  AuthError,
  ensureDatabaseReady,
  loginWithCredentials,
} from "@wds/shared/server";
import {
  applyAdminSessionCookie,
  enforceAdminRateLimit,
  getAdminRequestClientMeta,
} from "@/lib/admin-auth";

export async function POST(request: Request) {
  const limited = await enforceAdminRateLimit("login", 10, 300);
  if (limited) return limited;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  try {
    const db = await ensureDatabaseReady();
    const { ip, userAgent } = await getAdminRequestClientMeta();
    const { user, sessionToken, expiresAt } = await loginWithCredentials(db, {
      email: typeof body.email === "string" ? body.email : "",
      password: typeof body.password === "string" ? body.password : "",
      scope: "admin",
      ip,
      userAgent,
    });

    const response = NextResponse.json({ user });
    applyAdminSessionCookie(response, sessionToken, expiresAt);
    return response;
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.status }
      );
    }
    return NextResponse.json(
      { error: "Unable to complete admin sign in." },
      { status: 500 }
    );
  }
}
