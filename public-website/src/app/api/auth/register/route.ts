import { NextResponse } from "next/server";
import {
  AuthError,
  createSessionForUser,
  ensureDatabaseReady,
  registerCustomerAccount,
} from "@wds/shared/server";
import {
  applyCustomerSessionCookie,
  enforcePublicRateLimit,
  getClientIpAndUa,
} from "@/lib/http";

export async function POST(request: Request) {
  const limited = await enforcePublicRateLimit("auth-register", 8, 300);
  if (limited) return limited;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  try {
    const db = await ensureDatabaseReady();
    const user = await registerCustomerAccount(db, {
      name: typeof body.name === "string" ? body.name : "",
      email: typeof body.email === "string" ? body.email : "",
      password: typeof body.password === "string" ? body.password : "",
    });

    const { ip, userAgent } = await getClientIpAndUa();
    const { rawToken, expiresAt } = await createSessionForUser(db, {
      userId: user.id,
      scope: "customer",
      ip,
      userAgent,
    });

    const response = NextResponse.json({ user }, { status: 201 });
    applyCustomerSessionCookie(response, rawToken, expiresAt);
    return response;
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.status }
      );
    }
    return NextResponse.json(
      { error: "Unable to create customer account." },
      { status: 500 }
    );
  }
}
