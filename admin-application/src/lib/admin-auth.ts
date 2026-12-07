import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import type { SafeUserProfile } from "@wds/shared";
import {
  authenticateSessionToken,
  checkRateLimit,
  ensureDatabaseReady,
  hasPermission,
  type Permission,
} from "@wds/shared/server";

export const ADMIN_SESSION_COOKIE = "wds_admin_session";

export async function getAdminRequestClientMeta(): Promise<{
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

export async function enforceAdminRateLimit(
  bucketPrefix: string,
  limit: number,
  windowSeconds: number
): Promise<NextResponse | null> {
  const db = await ensureDatabaseReady();
  const { ip } = await getAdminRequestClientMeta();
  const check = await checkRateLimit(db, {
    bucketKey: `admin:${bucketPrefix}:${ip}`,
    limit,
    windowSeconds,
  });

  if (!check.allowed) {
    return NextResponse.json(
      { error: "Too many attempts. Please wait and try again.", resetAt: check.resetAt },
      { status: 429, headers: { "Retry-After": String(windowSeconds) } }
    );
  }
  return null;
}

export async function getAuthenticatedAdmin(): Promise<SafeUserProfile | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!rawToken) return null;
  const db = await ensureDatabaseReady();
  return authenticateSessionToken(db, rawToken, "admin");
}

export async function requireAdminApi(permission?: Permission): Promise<
  | { ok: true; user: SafeUserProfile; ip: string }
  | { ok: false; response: NextResponse }
> {
  const user = await getAuthenticatedAdmin();
  if (!user) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      ),
    };
  }

  if (permission && !hasPermission(user.role, permission)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Insufficient role permissions for this operation." },
        { status: 403 }
      ),
    };
  }

  const { ip } = await getAdminRequestClientMeta();
  return { ok: true, user, ip };
}

export function applyAdminSessionCookie(
  response: NextResponse,
  token: string,
  expiresAtIso: string
): void {
  response.cookies.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(expiresAtIso),
  });
}

export function clearAdminSessionCookie(response: NextResponse): void {
  response.cookies.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
