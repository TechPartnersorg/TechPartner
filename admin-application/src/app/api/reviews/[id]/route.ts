import { NextResponse } from "next/server";
import type { ReviewModerationStatus } from "@wds/shared";
import {
  ensureDatabaseReady,
  moderateReviewAdmin,
  recordAuditLog,
} from "@wds/shared/server";
import { requireAdminApi } from "@/lib/admin-auth";

const VALID_MODERATION = new Set<ReviewModerationStatus>([
  "pending",
  "approved",
  "rejected",
  "hidden",
]);

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi("reviews:moderate");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const moderationStatus =
    typeof body.moderationStatus === "string" &&
    VALID_MODERATION.has(body.moderationStatus as ReviewModerationStatus)
      ? (body.moderationStatus as ReviewModerationStatus)
      : undefined;

  const db = await ensureDatabaseReady();
  const updated = await moderateReviewAdmin(db, {
    reviewId: id,
    moderationStatus,
    isVerifiedCustomer:
      typeof body.isVerifiedCustomer === "boolean"
        ? body.isVerifiedCustomer
        : undefined,
    adminResponse:
      body.adminResponse !== undefined
        ? (body.adminResponse as string | null)
        : undefined,
    actorUserId: auth.user.id,
  });

  if (!updated) {
    return NextResponse.json({ error: "Review not found." }, { status: 404 });
  }

  await recordAuditLog(db, {
    actorUserId: auth.user.id,
    actorEmail: auth.user.email,
    action: "review.moderate",
    resourceType: "review",
    resourceId: id,
    metadata: { moderationStatus },
    ip: auth.ip,
  });

  return NextResponse.json({ ok: true });
}
