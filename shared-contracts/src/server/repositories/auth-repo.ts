import { randomUUID } from "node:crypto";
import type {
  AccountStatus,
  CustomerProjectSummary,
  ProjectStatus,
  SafeUserProfile,
  UserRole,
} from "../../types.ts";
import {
  isValidEmail,
  sanitizePlainText,
  validatePasswordStrength,
} from "../../validation.ts";
import {
  generateSessionToken,
  hashIpForAudit,
  hashPassword,
  hashSessionToken,
  verifyPassword,
} from "../crypto.ts";
import { toBool, type DatabaseClient } from "../db/client.ts";
import { isAdminRole } from "../rbac.ts";

export class AuthError extends Error {
  readonly code: string;
  readonly status: number;
  constructor(code: string, message: string, status = 400) {
    super(message);
    this.name = "AuthError";
    this.code = code;
    this.status = status;
  }
}

function mapUserRow(row: Record<string, unknown>): SafeUserProfile {
  return {
    id: String(row.id),
    email: String(row.email),
    name: String(row.name),
    role: row.role as UserRole,
    accountType: row.account_type as "customer" | "admin",
    status: row.status as AccountStatus,
    emailVerified: toBool(row.email_verified),
    createdAt: String(row.created_at),
    lastLoginAt: row.last_login_at ? String(row.last_login_at) : null,
  };
}

export async function registerCustomerAccount(
  db: DatabaseClient,
  input: {
    name: string;
    email: string;
    password: string;
  }
): Promise<SafeUserProfile> {
  const name = sanitizePlainText(input.name, 100);
  const email = sanitizePlainText(input.email, 254).toLowerCase();
  if (!name || name.length < 2) {
    throw new AuthError("INVALID_NAME", "Please enter your full name.", 400);
  }
  if (!isValidEmail(email)) {
    throw new AuthError("INVALID_EMAIL", "Please enter a valid email address.", 400);
  }
  const pwErr = validatePasswordStrength(input.password);
  if (pwErr) {
    throw new AuthError("WEAK_PASSWORD", pwErr, 400);
  }

  const existing = await db.queryOne<{ id: string }>(
    "SELECT id FROM users WHERE email = $1",
    [email]
  );
  if (existing) {
    throw new AuthError(
      "EMAIL_EXISTS",
      "An account with this email already exists.",
      409
    );
  }

  const id = randomUUID();
  const now = new Date().toISOString();
  const pwHash = hashPassword(input.password);

  // Strictly lock role to 'customer' and account_type to 'customer'
  await db.execute(
    `INSERT INTO users (
      id, email, name, password_hash, role, account_type, status,
      email_verified, created_at, updated_at
    ) VALUES ($1,$2,$3,$4,'customer','customer','active',$5,$6,$7)`,
    [id, email, name, pwHash, false, now, now]
  );

  const created = await db.queryOne<Record<string, unknown>>(
    "SELECT * FROM users WHERE id = $1",
    [id]
  );
  return mapUserRow(created!);
}

export async function createSessionForUser(
  db: DatabaseClient,
  options: {
    userId: string;
    scope: "customer" | "admin";
    ip?: string;
    userAgent?: string;
    ttlHours?: number;
  }
): Promise<{ rawToken: string; expiresAt: string }> {
  const rawToken = generateSessionToken();
  const tokenHash = hashSessionToken(rawToken);
  const now = new Date();
  const ttlHours = options.ttlHours ?? (options.scope === "admin" ? 12 : 24 * 14);
  const expiresAt = new Date(now.getTime() + ttlHours * 3600_000).toISOString();

  await db.execute(
    `INSERT INTO sessions (
      id, user_id, token_hash, scope, ip_hash, user_agent,
      expires_at, revoked_at, created_at
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,NULL,$8)`,
    [
      randomUUID(),
      options.userId,
      tokenHash,
      options.scope,
      options.ip ? hashIpForAudit(options.ip) : null,
      sanitizePlainText(options.userAgent ?? "", 240) || null,
      expiresAt,
      now.toISOString(),
    ]
  );

  return { rawToken, expiresAt };
}

export async function loginWithCredentials(
  db: DatabaseClient,
  input: {
    email: string;
    password: string;
    scope: "customer" | "admin";
    ip?: string;
    userAgent?: string;
  }
): Promise<{ user: SafeUserProfile; sessionToken: string; expiresAt: string }> {
  const email = sanitizePlainText(input.email, 254).toLowerCase();
  if (!isValidEmail(email) || typeof input.password !== "string") {
    throw new AuthError("INVALID_CREDENTIALS", "Invalid email or password.", 401);
  }

  const userRow = await db.queryOne<Record<string, unknown>>(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );
  if (!userRow) {
    throw new AuthError("INVALID_CREDENTIALS", "Invalid email or password.", 401);
  }

  const storedHash = String(userRow.password_hash);
  if (!verifyPassword(input.password, storedHash)) {
    throw new AuthError("INVALID_CREDENTIALS", "Invalid email or password.", 401);
  }

  const user = mapUserRow(userRow);
  if (user.status !== "active") {
    throw new AuthError(
      "ACCOUNT_SUSPENDED",
      "Your account has been suspended. Please contact studio support.",
      403
    );
  }

  if (input.scope === "admin") {
    if (user.accountType !== "admin" || !isAdminRole(user.role)) {
      throw new AuthError(
        "FORBIDDEN",
        "Administrator privileges are required.",
        403
      );
    }
  } else if (user.accountType !== "customer") {
    // Keep customer and admin account boundaries strictly separated
    throw new AuthError(
      "INVALID_CREDENTIALS",
      "Invalid customer email or password.",
      401
    );
  }

  const nowIso = new Date().toISOString();
  await db.execute("UPDATE users SET last_login_at = $1 WHERE id = $2", [
    nowIso,
    user.id,
  ]);

  const { rawToken, expiresAt } = await createSessionForUser(db, {
    userId: user.id,
    scope: input.scope,
    ip: input.ip,
    userAgent: input.userAgent,
  });

  if (input.scope === "admin") {
    await recordAuditLog(db, {
      actorUserId: user.id,
      actorEmail: user.email,
      action: "admin.login",
      resourceType: "session",
      resourceId: user.id,
      metadata: { role: user.role },
      ip: input.ip,
    });
  }

  return { user: { ...user, lastLoginAt: nowIso }, sessionToken: rawToken, expiresAt };
}

export async function authenticateSessionToken(
  db: DatabaseClient,
  rawToken: string | undefined | null,
  expectedScope: "customer" | "admin"
): Promise<SafeUserProfile | null> {
  if (!rawToken || rawToken.length < 20) return null;
  const tokenHash = hashSessionToken(rawToken);
  const nowIso = new Date().toISOString();

  const row = await db.queryOne<Record<string, unknown>>(
    `SELECT u.*
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1
       AND s.scope = $2
       AND s.revoked_at IS NULL
       AND s.expires_at > $3`,
    [tokenHash, expectedScope, nowIso]
  );

  if (!row) return null;
  const user = mapUserRow(row);
  if (user.status !== "active") return null;
  if (expectedScope === "admin" && (user.accountType !== "admin" || !isAdminRole(user.role))) {
    return null;
  }
  return user;
}

export async function revokeSessionToken(
  db: DatabaseClient,
  rawToken: string | undefined | null
): Promise<void> {
  if (!rawToken) return;
  const tokenHash = hashSessionToken(rawToken);
  await db.execute(
    "UPDATE sessions SET revoked_at = $1 WHERE token_hash = $2 AND revoked_at IS NULL",
    [new Date().toISOString(), tokenHash]
  );
}

export async function recordAuditLog(
  db: DatabaseClient,
  entry: {
    actorUserId?: string | null;
    actorEmail: string;
    action: string;
    resourceType: string;
    resourceId: string;
    metadata?: Record<string, unknown>;
    ip?: string;
  }
): Promise<void> {
  // Never store passwords or secrets in audit metadata
  const sanitizedMeta = { ...(entry.metadata ?? {}) };
  delete sanitizedMeta.password;
  delete sanitizedMeta.passwordHash;
  delete sanitizedMeta.token;
  delete sanitizedMeta.sessionToken;

  await db.execute(
    `INSERT INTO admin_audit_logs (
      id, actor_user_id, actor_email, action, resource_type, resource_id,
      metadata_json, ip_hash, created_at
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [
      randomUUID(),
      entry.actorUserId ?? null,
      entry.actorEmail,
      sanitizePlainText(entry.action, 80),
      sanitizePlainText(entry.resourceType, 60),
      sanitizePlainText(entry.resourceId, 120),
      JSON.stringify(sanitizedMeta),
      entry.ip ? hashIpForAudit(entry.ip) : null,
      new Date().toISOString(),
    ]
  );
}

export async function listAuditLogs(
  db: DatabaseClient,
  limit = 100
): Promise<
  Array<{
    id: string;
    actorEmail: string;
    action: string;
    resourceType: string;
    resourceId: string;
    metadata: Record<string, unknown>;
    createdAt: string;
  }>
> {
  const rows = await db.query<Record<string, unknown>>(
    "SELECT * FROM admin_audit_logs ORDER BY created_at DESC LIMIT $1",
    [limit]
  );
  return rows.map((r) => {
    let metadata: Record<string, unknown> = {};
    try {
      metadata = JSON.parse(String(r.metadata_json)) as Record<string, unknown>;
    } catch {
      metadata = {};
    }
    return {
      id: String(r.id),
      actorEmail: String(r.actor_email),
      action: String(r.action),
      resourceType: String(r.resource_type),
      resourceId: String(r.resource_id),
      metadata,
      createdAt: String(r.created_at),
    };
  });
}

export async function listCustomersAdmin(db: DatabaseClient): Promise<
  Array<
    SafeUserProfile & {
      inquiryCount: number;
      projectCount: number;
      completedProjectCount: number;
    }
  >
> {
  const users = await db.query<Record<string, unknown>>(
    "SELECT * FROM users WHERE account_type = 'customer' ORDER BY created_at DESC"
  );
  const inqCounts = await db.query<{ customer_user_id: string; cnt: number }>(
    "SELECT customer_user_id, COUNT(*) AS cnt FROM inquiries WHERE customer_user_id IS NOT NULL GROUP BY customer_user_id"
  );
  const projRows = await db.query<{
    customer_user_id: string;
    status: string;
    cnt: number;
  }>(
    "SELECT customer_user_id, status, COUNT(*) AS cnt FROM projects GROUP BY customer_user_id, status"
  );

  const inqMap = new Map(inqCounts.map((r) => [r.customer_user_id, Number(r.cnt)]));
  const projTotalMap = new Map<string, number>();
  const projCompletedMap = new Map<string, number>();

  for (const p of projRows) {
    projTotalMap.set(
      p.customer_user_id,
      (projTotalMap.get(p.customer_user_id) ?? 0) + Number(p.cnt)
    );
    if (p.status === "completed") {
      projCompletedMap.set(
        p.customer_user_id,
        (projCompletedMap.get(p.customer_user_id) ?? 0) + Number(p.cnt)
      );
    }
  }

  return users.map((row) => {
    const profile = mapUserRow(row);
    return {
      ...profile,
      inquiryCount: inqMap.get(profile.id) ?? 0,
      projectCount: projTotalMap.get(profile.id) ?? 0,
      completedProjectCount: projCompletedMap.get(profile.id) ?? 0,
    };
  });
}

export async function updateCustomerAccountAdmin(
  db: DatabaseClient,
  customerId: string,
  updates: { status?: AccountStatus; emailVerified?: boolean }
): Promise<boolean> {
  const existing = await db.queryOne<Record<string, unknown>>(
    "SELECT status, email_verified FROM users WHERE id = $1 AND account_type = 'customer'",
    [customerId]
  );
  if (!existing) return false;

  const status = updates.status ?? (existing.status as AccountStatus);
  const emailVerified =
    updates.emailVerified !== undefined
      ? updates.emailVerified
      : toBool(existing.email_verified);
  const nowIso = new Date().toISOString();

  await db.transaction(async (tx) => {
    await tx.execute(
      "UPDATE users SET status = $1, email_verified = $2, updated_at = $3 WHERE id = $4",
      [status, emailVerified, nowIso, customerId]
    );
    if (status === "suspended") {
      await tx.execute(
        "UPDATE sessions SET revoked_at = $1 WHERE user_id = $2 AND revoked_at IS NULL",
        [nowIso, customerId]
      );
    }
  });
  return true;
}

export async function listAdminUsers(
  db: DatabaseClient
): Promise<SafeUserProfile[]> {
  const rows = await db.query<Record<string, unknown>>(
    "SELECT * FROM users WHERE account_type = 'admin' ORDER BY created_at ASC"
  );
  return rows.map(mapUserRow);
}

export async function createAdminUser(
  db: DatabaseClient,
  input: {
    name: string;
    email: string;
    password: string;
    role: Exclude<UserRole, "customer">;
  }
): Promise<SafeUserProfile> {
  const name = sanitizePlainText(input.name, 100);
  const email = sanitizePlainText(input.email, 254).toLowerCase();
  if (!name || !isValidEmail(email)) {
    throw new AuthError("INVALID_INPUT", "Valid name and email are required.", 400);
  }
  const pwErr = validatePasswordStrength(input.password);
  if (pwErr) {
    throw new AuthError("WEAK_PASSWORD", pwErr, 400);
  }
  if (!isAdminRole(input.role)) {
    throw new AuthError("INVALID_ROLE", "Invalid administrator role.", 400);
  }

  const existing = await db.queryOne<{ id: string }>(
    "SELECT id FROM users WHERE email = $1",
    [email]
  );
  if (existing) {
    throw new AuthError("EMAIL_EXISTS", "Email already registered.", 409);
  }

  const id = randomUUID();
  const nowIso = new Date().toISOString();
  await db.execute(
    `INSERT INTO users (
      id, email, name, password_hash, role, account_type, status,
      email_verified, created_at, updated_at
    ) VALUES ($1,$2,$3,$4,$5,'admin','active',$6,$7,$8)`,
    [id, email, name, hashPassword(input.password), input.role, true, nowIso, nowIso]
  );

  const row = await db.queryOne<Record<string, unknown>>(
    "SELECT * FROM users WHERE id = $1",
    [id]
  );
  return mapUserRow(row!);
}

export async function updateAdminUserRoleStatus(
  db: DatabaseClient,
  userId: string,
  updates: {
    role?: Exclude<UserRole, "customer">;
    status?: AccountStatus;
  }
): Promise<boolean> {
  const existing = await db.queryOne<Record<string, unknown>>(
    "SELECT role, status FROM users WHERE id = $1 AND account_type = 'admin'",
    [userId]
  );
  if (!existing) return false;
  const role = updates.role ?? (existing.role as Exclude<UserRole, "customer">);
  const status = updates.status ?? (existing.status as AccountStatus);
  const nowIso = new Date().toISOString();

  await db.transaction(async (tx) => {
    await tx.execute(
      "UPDATE users SET role = $1, status = $2, updated_at = $3 WHERE id = $4",
      [role, status, nowIso, userId]
    );
    if (status === "suspended") {
      await tx.execute(
        "UPDATE sessions SET revoked_at = $1 WHERE user_id = $2 AND revoked_at IS NULL",
        [nowIso, userId]
      );
    }
  });
  return true;
}

export async function listCustomerProjects(
  db: DatabaseClient,
  customerUserId: string
): Promise<CustomerProjectSummary[]> {
  const rows = await db.query<Record<string, unknown>>(
    `SELECT p.*, w.slug AS website_slug, w.name AS website_name,
            EXISTS(SELECT 1 FROM reviews r WHERE r.project_id = p.id AND r.customer_user_id = p.customer_user_id) AS has_review
     FROM projects p
     LEFT JOIN websites w ON w.id = p.website_id
     WHERE p.customer_user_id = $1
     ORDER BY p.created_at DESC`,
    [customerUserId]
  );

  return rows.map((row) => ({
    id: String(row.id),
    title: String(row.title),
    projectType: String(row.project_type),
    websiteId: row.website_id ? String(row.website_id) : null,
    websiteSlug: row.website_slug ? String(row.website_slug) : null,
    websiteName: row.website_name ? String(row.website_name) : null,
    quotationId: row.quotation_id ? String(row.quotation_id) : null,
    status: row.status as ProjectStatus,
    completedAt: row.completed_at ? String(row.completed_at) : null,
    createdAt: String(row.created_at),
    hasReview: toBool(row.has_review),
  }));
}

export async function listAllProjectsAdmin(db: DatabaseClient): Promise<
  Array<
    CustomerProjectSummary & {
      customerUserId: string;
      customerName: string;
      customerEmail: string;
    }
  >
> {
  const rows = await db.query<Record<string, unknown>>(
    `SELECT p.*, u.name AS customer_name, u.email AS customer_email,
            w.slug AS website_slug, w.name AS website_name,
            EXISTS(SELECT 1 FROM reviews r WHERE r.project_id = p.id) AS has_review
     FROM projects p
     JOIN users u ON u.id = p.customer_user_id
     LEFT JOIN websites w ON w.id = p.website_id
     ORDER BY p.created_at DESC`
  );

  return rows.map((row) => ({
    id: String(row.id),
    customerUserId: String(row.customer_user_id),
    customerName: String(row.customer_name),
    customerEmail: String(row.customer_email),
    title: String(row.title),
    projectType: String(row.project_type),
    websiteId: row.website_id ? String(row.website_id) : null,
    websiteSlug: row.website_slug ? String(row.website_slug) : null,
    websiteName: row.website_name ? String(row.website_name) : null,
    quotationId: row.quotation_id ? String(row.quotation_id) : null,
    status: row.status as ProjectStatus,
    completedAt: row.completed_at ? String(row.completed_at) : null,
    createdAt: String(row.created_at),
    hasReview: toBool(row.has_review),
  }));
}

export async function createProjectAdmin(
  db: DatabaseClient,
  input: {
    customerUserId: string;
    websiteId?: string | null;
    quotationId?: string | null;
    title: string;
    projectType: string;
    status?: ProjectStatus;
  }
): Promise<string> {
  const id = randomUUID();
  const nowIso = new Date().toISOString();
  const status: ProjectStatus = input.status ?? "in_progress";
  const completedAt = status === "completed" ? nowIso : null;

  await db.execute(
    `INSERT INTO projects (
      id, customer_user_id, website_id, quotation_id, title,
      project_type, status, completed_at, created_at, updated_at
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
    [
      id,
      input.customerUserId,
      input.websiteId ?? null,
      input.quotationId ?? null,
      sanitizePlainText(input.title, 160),
      sanitizePlainText(input.projectType, 100),
      status,
      completedAt,
      nowIso,
      nowIso,
    ]
  );

  return id;
}

export async function updateProjectStatusAdmin(
  db: DatabaseClient,
  projectId: string,
  status: ProjectStatus
): Promise<boolean> {
  const nowIso = new Date().toISOString();
  const completedAt = status === "completed" ? nowIso : null;
  const res = await db.execute(
    `UPDATE projects
     SET status = $1, completed_at = COALESCE($2, completed_at), updated_at = $3
     WHERE id = $4`,
    [status, completedAt, nowIso, projectId]
  );
  return res.rowCount > 0;
}
