import { NextResponse } from "next/server";
import type { ProjectStatus } from "@wds/shared";
import {
  createProjectAdmin,
  ensureDatabaseReady,
  recordAuditLog,
} from "@wds/shared/server";
import { requireAdminApi } from "@/lib/admin-auth";

export async function POST(request: Request) {
  const auth = await requireAdminApi("customers:write");
  if (!auth.ok) return auth.response;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const customerUserId =
    typeof body.customerUserId === "string" ? body.customerUserId : "";
  const title = typeof body.title === "string" ? body.title : "";
  const projectType =
    typeof body.projectType === "string"
      ? body.projectType
      : "Custom Website Development";

  if (!customerUserId || !title.trim()) {
    return NextResponse.json(
      { error: "customerUserId and project title are required." },
      { status: 400 }
    );
  }

  const status: ProjectStatus =
    body.status === "pending" ||
    body.status === "in_progress" ||
    body.status === "completed" ||
    body.status === "cancelled"
      ? body.status
      : "in_progress";

  const db = await ensureDatabaseReady();
  const projectId = await createProjectAdmin(db, {
    customerUserId,
    websiteId: typeof body.websiteId === "string" ? body.websiteId : null,
    quotationId: typeof body.quotationId === "string" ? body.quotationId : null,
    title,
    projectType,
    status,
  });

  await recordAuditLog(db, {
    actorUserId: auth.user.id,
    actorEmail: auth.user.email,
    action: "project.create",
    resourceType: "project",
    resourceId: projectId,
    metadata: { customerUserId, status },
    ip: auth.ip,
  });

  return NextResponse.json({ projectId }, { status: 201 });
}
