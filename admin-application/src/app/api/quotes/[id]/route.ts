import { NextResponse } from "next/server";
import type { QuotationStatus } from "@wds/shared";
import {
  ensureDatabaseReady,
  recordAuditLog,
  updateQuotationStatusAdmin,
} from "@wds/shared/server";
import { requireAdminApi } from "@/lib/admin-auth";

const VALID_QUOTE_STATUSES = new Set<QuotationStatus>([
  "draft",
  "submitted",
  "reviewed",
  "approved",
  "expired",
  "archived",
]);

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi("inquiries:write");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const status = body.status as QuotationStatus;
  if (!VALID_QUOTE_STATUSES.has(status)) {
    return NextResponse.json({ error: "Invalid quotation status." }, { status: 400 });
  }

  const db = await ensureDatabaseReady();
  const updated = await updateQuotationStatusAdmin(db, id, status);
  if (!updated) {
    return NextResponse.json({ error: "Quotation not found." }, { status: 404 });
  }

  await recordAuditLog(db, {
    actorUserId: auth.user.id,
    actorEmail: auth.user.email,
    action: "quotation.update_status",
    resourceType: "quotation",
    resourceId: id,
    metadata: { status },
    ip: auth.ip,
  });

  return NextResponse.json({ ok: true });
}
