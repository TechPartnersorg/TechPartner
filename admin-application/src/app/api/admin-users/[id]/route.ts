import { NextResponse } from "next/server";
import type { AccountStatus, UserRole } from "@wds/shared";
import {
  ensureDatabaseReady,
  recordAuditLog,
  updateAdminUserRoleStatus,
} from "@wds/shared/server";
import { requireAdminApi } from "@/lib/admin-auth";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi("admin_users:manage");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (id === auth.user.id) {
    return NextResponse.json(
      { error: "Cannot downgrade or suspend your own active admin account." },
      { status: 400 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const role =
    body.role === "support_agent" ||
    body.role === "catalog_editor" ||
    body.role === "admin" ||
    body.role === "super_admin"
      ? (body.role as Exclude<UserRole, "customer">)
      : undefined;
  const status =
    body.status === "active" || body.status === "suspended"
      ? (body.status as AccountStatus)
      : undefined;

  const db = await ensureDatabaseReady();
  const updated = await updateAdminUserRoleStatus(db, id, { role, status });
  if (!updated) {
    return NextResponse.json({ error: "Admin user not found." }, { status: 404 });
  }

  await recordAuditLog(db, {
    actorUserId: auth.user.id,
    actorEmail: auth.user.email,
    action: "admin_user.update",
    resourceType: "admin_user",
    resourceId: id,
    metadata: { role, status },
    ip: auth.ip,
  });

  return NextResponse.json({ ok: true });
}
