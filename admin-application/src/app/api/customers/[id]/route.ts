import { NextResponse } from "next/server";
import type { AccountStatus } from "@wds/shared";
import {
  ensureDatabaseReady,
  recordAuditLog,
  updateCustomerAccountAdmin,
} from "@wds/shared/server";
import { requireAdminApi } from "@/lib/admin-auth";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi("customers:write");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const status =
    body.status === "active" || body.status === "suspended"
      ? (body.status as AccountStatus)
      : undefined;
  const emailVerified =
    typeof body.emailVerified === "boolean" ? body.emailVerified : undefined;

  const db = await ensureDatabaseReady();
  const updated = await updateCustomerAccountAdmin(db, id, {
    status,
    emailVerified,
  });

  if (!updated) {
    return NextResponse.json({ error: "Customer not found." }, { status: 404 });
  }

  await recordAuditLog(db, {
    actorUserId: auth.user.id,
    actorEmail: auth.user.email,
    action: "customer.update",
    resourceType: "customer",
    resourceId: id,
    metadata: { status, emailVerified },
    ip: auth.ip,
  });

  return NextResponse.json({ ok: true });
}
