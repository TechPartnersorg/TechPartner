import { NextResponse } from "next/server";
import type { ProjectStatus } from "@wds/shared";
import {
  ensureDatabaseReady,
  recordAuditLog,
  updateProjectStatusAdmin,
} from "@wds/shared/server";
import { requireAdminApi } from "@/lib/admin-auth";

const VALID_PROJECT_STATUSES = new Set<ProjectStatus>([
  "pending",
  "in_progress",
  "completed",
  "cancelled",
]);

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

  const status = body.status as ProjectStatus;
  if (!VALID_PROJECT_STATUSES.has(status)) {
    return NextResponse.json({ error: "Invalid project status." }, { status: 400 });
  }

  const db = await ensureDatabaseReady();
  const updated = await updateProjectStatusAdmin(db, id, status);
  if (!updated) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  await recordAuditLog(db, {
    actorUserId: auth.user.id,
    actorEmail: auth.user.email,
    action: "project.update_status",
    resourceType: "project",
    resourceId: id,
    metadata: { status },
    ip: auth.ip,
  });

  return NextResponse.json({ ok: true });
}
