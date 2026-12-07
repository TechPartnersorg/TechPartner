import { NextResponse } from "next/server";
import type { InquiryStatus } from "@wds/shared";
import {
  ensureDatabaseReady,
  recordAuditLog,
  updateInquiryAdmin,
} from "@wds/shared/server";
import { requireAdminApi } from "@/lib/admin-auth";

const VALID_STATUSES = new Set<InquiryStatus>([
  "new",
  "in_review",
  "quoted",
  "in_progress",
  "completed",
  "closed",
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

  const status =
    typeof body.status === "string" &&
    VALID_STATUSES.has(body.status as InquiryStatus)
      ? (body.status as InquiryStatus)
      : undefined;

  const db = await ensureDatabaseReady();
  const updated = await updateInquiryAdmin(db, id, {
    status,
    internalNotes:
      body.internalNotes !== undefined
        ? (body.internalNotes as string | null)
        : undefined,
    followUpDate:
      body.followUpDate !== undefined
        ? (body.followUpDate as string | null)
        : undefined,
  });

  if (!updated) {
    return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
  }

  await recordAuditLog(db, {
    actorUserId: auth.user.id,
    actorEmail: auth.user.email,
    action: "inquiry.update",
    resourceType: "inquiry",
    resourceId: id,
    metadata: { status },
    ip: auth.ip,
  });

  return NextResponse.json({ ok: true });
}
