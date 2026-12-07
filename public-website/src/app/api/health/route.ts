import { connection, NextResponse } from "next/server";
import { ensureDatabaseReady } from "@wds/shared/server";

export async function GET() {
  await connection();
  const db = await ensureDatabaseReady();
  return NextResponse.json({
    ok: true,
    service: "public-website",
    dialect: db.dialect,
    timestamp: new Date().toISOString(),
  });
}
