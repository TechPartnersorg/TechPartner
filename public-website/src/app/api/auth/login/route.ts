import { NextResponse } from "next/server";
import {
  AuthError,
  ensureDatabaseReady,
  loginWithCredentials,
} from "@wds/shared/server";
import {
  applyCustomerSessionCookie,
  enforcePublicRateLimit,
  getClientIpAndUa,
} from "@/lib/http";

export async function POST(request: Request) {
  const limited = await enforcePublicRateLimit("auth-login", 15, 300);
  if (limited) return limited;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  try {
    const db = await ensureDatabaseReady();
    const { ip, userAgent } = await getClientIpAndUa();
    const { user, sessionToken, expiresAt } = await loginWithCredentials(db, {
      email: typeof body.email === "string" ? body.email : "",
      password: typeof body.password === "string" ? body.password : "",
      scope: "customer",
      ip,
      userAgent,
    });

    const response = NextResponse.json({ user });
    applyCustomerSessionCookie(response, sessionToken, expiresAt);
    return response;
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.status }
      );
    }
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}
