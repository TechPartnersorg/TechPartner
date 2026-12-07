import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { checkInMemoryRateLimit } from "@/lib/rate-limit";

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
  const { ip } = await getClientIpAndUa();
  const check = checkInMemoryRateLimit({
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
