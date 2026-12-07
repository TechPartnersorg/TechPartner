import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import type { SafeUserProfile } from "@wds/shared";
import {
  authenticateSessionToken,
  checkRateLimit,
  ensureDatabaseReady,
} from "@wds/shared/server";

export const CUSTOMER_SESSION_COOKIE = "wds_customer_session";

export async function getClientIpAndUa(): Promise<{
  ip: string;
  userAgent: string;
}> {
  const hdrs = await headers();
  const forwarded = hdrs.get("x-forwarded-for");
  const realIp = hdrs.get("x-real-ip");
  const ip =
    (forwarded ? forwarded.split(",")[0]?.trim() : null) ||
    realIp?.trim() ||
    "127.0.0.1";
  const userAgent = hdrs.get("user-agent") || "unknown";
  return { ip, userAgent };
}

export async function enforcePublicRateLimit(
  bucketPrefix: string,
  limit: number,
  windowSeconds: number
): Promise<NextResponse | null> {
  const db = await ensureDatabaseReady();
  const { ip } = await getClientIpAndUa();
  const check = await checkRateLimit(db, {
    bucketKey: `${bucketPrefix}:${ip}`,
    limit,
    windowSeconds,
  });

  if (!check.allowed) {
    return NextResponse.json(
      {
        error: "Too many requests. Please wait a moment and try again.",
        resetAt: check.resetAt,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(windowSeconds),
        },
      }
    );
  }
  return null;
}

export async function getAuthenticatedCustomer(): Promise<SafeUserProfile | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(CUSTOMER_SESSION_COOKIE)?.value;
  if (!rawToken) return null;
  const db = await ensureDatabaseReady();
  return authenticateSessionToken(db, rawToken, "customer");
}

export function applyCustomerSessionCookie(
  response: NextResponse,
  token: string,
  expiresAtIso: string
): void {
  response.cookies.set(CUSTOMER_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(expiresAtIso),
  });
}

export function clearCustomerSessionCookie(response: NextResponse): void {
  response.cookies.set(CUSTOMER_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
