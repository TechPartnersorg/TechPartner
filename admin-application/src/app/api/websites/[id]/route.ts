import { NextResponse } from "next/server";
import {
  deleteWebsite,
  ensureDatabaseReady,
  recordAuditLog,
} from "@wds/shared/server";
import { requireAdminApi } from "@/lib/admin-auth";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi("catalog:write");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const db = await ensureDatabaseReady();
  const deleted = await deleteWebsite(db, id);
  if (!deleted) {
    return NextResponse.json({ error: "Website not found." }, { status: 404 });
  }

  await recordAuditLog(db, {
    actorUserId: auth.user.id,
    actorEmail: auth.user.email,
    action: "website.delete",
    resourceType: "website",
    resourceId: id,
    ip: auth.ip,
  });

  return NextResponse.json({ ok: true });
}
