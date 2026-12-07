import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "techpartners",
    mode: "standalone",
    timestamp: new Date().toISOString(),
  });
}
