import { connection, NextResponse } from "next/server";
import type { UserRole } from "@wds/shared";
import {
  AuthError,
  createAdminUser,
  ensureDatabaseReady,
  listAdminUsers,
  recordAuditLog,
} from "@wds/shared/server";
import { requireAdminApi } from "@/lib/admin-auth";

export async function GET() {
  await connection();
  const auth = await requireAdminApi("admin_users:manage");
  if (!auth.ok) return auth.response;

  const db = await ensureDatabaseReady();
  const users = await listAdminUsers(db);
  return NextResponse.json({ users });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi("admin_users:manage");
  if (!auth.ok) return auth.response;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const role = body.role as Exclude<UserRole, "customer">;
  if (
    role !== "support_agent" &&
    role !== "catalog_editor" &&
    role !== "admin" &&
    role !== "super_admin"
  ) {
    return NextResponse.json({ error: "Invalid admin role." }, { status: 400 });
  }

  try {
    const db = await ensureDatabaseReady();
    const created = await createAdminUser(db, {
      name: typeof body.name === "string" ? body.name : "",
      email: typeof body.email === "string" ? body.email : "",
      password: typeof body.password === "string" ? body.password : "",
      role,
    });

    await recordAuditLog(db, {
      actorUserId: auth.user.id,
      actorEmail: auth.user.email,
      action: "admin_user.create",
      resourceType: "admin_user",
      resourceId: created.id,
      metadata: { targetEmail: created.email, role: created.role },
      ip: auth.ip,
    });

    return NextResponse.json({ user: created }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.status }
      );
    }
    return NextResponse.json(
      { error: "Unable to create admin user." },
      { status: 500 }
    );
  }
}
