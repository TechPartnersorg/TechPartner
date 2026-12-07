import { randomUUID } from "node:crypto";
import type {
  AdminReviewRecord,
  PublicReview,
  ReviewModerationStatus,
  ReviewSummary,
} from "../../types.ts";
import {
  parsePositiveInt,
  sanitizeOptionalHttpUrl,
  sanitizePlainText,
} from "../../validation.ts";
import { toBool, type DatabaseClient } from "../db/client.ts";

export class ReviewPolicyError extends Error {
  readonly code: string;
  readonly status: number;
  constructor(code: string, message: string, status = 400) {
    super(message);
    this.name = "ReviewPolicyError";
    this.code = code;
    this.status = status;
  }
}

export async function listApprovedReviews(
  db: DatabaseClient,
  options?: { websiteSlug?: string; limit?: number }
): Promise<PublicReview[]> {
  const limit = options?.limit ?? 30;
  const rows = options?.websiteSlug
    ? await db.query<Record<string, unknown>>(
        `SELECT r.id, r.website_id, r.project_id, r.author_display_name,
                r.rating, r.title, r.comment, r.review_image_url,
                r.is_verified_customer, r.admin_response, r.responded_at,
                r.created_at,
                w.slug AS website_slug, w.name AS website_name,
                p.title AS project_title
         FROM reviews r
         LEFT JOIN websites w ON w.id = r.website_id
         LEFT JOIN projects p ON p.id = r.project_id
         WHERE r.moderation_status = 'approved' AND w.slug = $1
         ORDER BY r.created_at DESC
         LIMIT $2`,
        [options.websiteSlug, limit]
      )
    : await db.query<Record<string, unknown>>(
        `SELECT r.id, r.website_id, r.project_id, r.author_display_name,
                r.rating, r.title, r.comment, r.review_image_url,
                r.is_verified_customer, r.admin_response, r.responded_at,
                r.created_at,
                w.slug AS website_slug, w.name AS website_name,
                p.title AS project_title
         FROM reviews r
         LEFT JOIN websites w ON w.id = r.website_id
         LEFT JOIN projects p ON p.id = r.project_id
         WHERE r.moderation_status = 'approved'
         ORDER BY r.created_at DESC
         LIMIT $1`,
        [limit]
      );

  // Notice: customer email / userId are NEVER selected or exposed publicly
  return rows.map((row) => ({
    id: String(row.id),
    websiteId: row.website_id ? String(row.website_id) : null,
    websiteSlug: row.website_slug ? String(row.website_slug) : null,
    websiteName: row.website_name ? String(row.website_name) : null,
    projectId: row.project_id ? String(row.project_id) : null,
    projectTitle: row.project_title ? String(row.project_title) : null,
    authorDisplayName: String(row.author_display_name),
    rating: Number(row.rating),
    title: String(row.title),
    comment: String(row.comment),
    reviewImageUrl: row.review_image_url ? String(row.review_image_url) : null,
    isVerifiedCustomer: toBool(row.is_verified_customer),
    adminResponse: row.admin_response ? String(row.admin_response) : null,
    respondedAt: row.responded_at ? String(row.responded_at) : null,
    createdAt: String(row.created_at),
  }));
}

export async function getApprovedReviewSummary(
  db: DatabaseClient,
  websiteSlug?: string
): Promise<ReviewSummary> {
  const reviews = await listApprovedReviews(db, { websiteSlug, limit: 500 });
  const dist: Record<1 | 2 | 3 | 4 | 5, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };
  let sum = 0;
  let verifiedCount = 0;

  for (const r of reviews) {
    const rating = Math.min(5, Math.max(1, Math.round(r.rating))) as
      | 1
      | 2
      | 3
      | 4
      | 5;
    dist[rating] += 1;
    sum += rating;
    if (r.isVerifiedCustomer) verifiedCount += 1;
  }

  return {
    averageRating:
      reviews.length > 0 ? Math.round((sum / reviews.length) * 10) / 10 : 0,
    totalApproved: reviews.length,
    verifiedCount,
    ratingDistribution: dist,
  };
}

export async function submitCustomerReview(
  db: DatabaseClient,
  input: {
    customerUserId: string;
    customerName: string;
    projectId?: string | null;
    websiteSlug?: string | null;
    rating: unknown;
    title: string;
    comment: string;
    reviewImageUrl?: string | null;
  }
): Promise<{ id: string; moderationStatus: ReviewModerationStatus; isVerifiedCustomer: boolean }> {
  const rating = parsePositiveInt(input.rating, 0, 0, 5);
  if (rating < 1 || rating > 5) {
    throw new ReviewPolicyError(
      "INVALID_RATING",
      "Rating must be an integer between 1 and 5.",
      400
    );
  }

  const title = sanitizePlainText(input.title, 120);
  const comment = sanitizePlainText(input.comment, 2000);
  const reviewImageUrl = sanitizeOptionalHttpUrl(input.reviewImageUrl);

  if (title.length < 3) {
    throw new ReviewPolicyError(
      "INVALID_TITLE",
      "Please enter a review headline (at least 3 characters).",
      400
    );
  }
  if (comment.length < 15) {
    throw new ReviewPolicyError(
      "INVALID_COMMENT",
      "Please share at least 15 characters describing your experience.",
      400
    );
  }

  // Verify completed project ownership strictly on the server
  let matchedProject: {
    id: string;
    website_id: string | null;
    status: string;
  } | null = null;

  if (input.projectId) {
    matchedProject = await db.queryOne<{
      id: string;
      website_id: string | null;
      status: string;
    }>(
      "SELECT id, website_id, status FROM projects WHERE id = $1 AND customer_user_id = $2",
      [input.projectId, input.customerUserId]
    );
    if (!matchedProject) {
      throw new ReviewPolicyError(
        "PROJECT_NOT_FOUND",
        "Referenced project was not found for your account.",
        403
      );
    }
    if (matchedProject.status !== "completed") {
      throw new ReviewPolicyError(
        "PROJECT_NOT_COMPLETED",
        "Reviews can only be submitted once the project is marked completed.",
        403
      );
    }
  } else {
    // Check if customer has any completed project (matching website if given)
    let websiteIdFromSlug: string | null = null;
    if (input.websiteSlug) {
      const site = await db.queryOne<{ id: string }>(
        "SELECT id FROM websites WHERE slug = $1",
        [input.websiteSlug]
      );
      if (!site) {
        throw new ReviewPolicyError(
          "INVALID_WEBSITE",
          "Referenced website edition was not found.",
          400
        );
      }
      websiteIdFromSlug = site.id;
    }

    matchedProject = websiteIdFromSlug
      ? await db.queryOne<{
          id: string;
          website_id: string | null;
          status: string;
        }>(
          `SELECT id, website_id, status FROM projects
           WHERE customer_user_id = $1 AND website_id = $2 AND status = 'completed'
           ORDER BY completed_at DESC LIMIT 1`,
          [input.customerUserId, websiteIdFromSlug]
        )
      : await db.queryOne<{
          id: string;
          website_id: string | null;
          status: string;
        }>(
          `SELECT id, website_id, status FROM projects
           WHERE customer_user_id = $1 AND status = 'completed'
           ORDER BY completed_at DESC LIMIT 1`,
          [input.customerUserId]
        );

    if (!matchedProject) {
      throw new ReviewPolicyError(
        "VERIFIED_PROJECT_REQUIRED",
        "Only customers with a completed project or order can submit a review.",
        403
      );
    }
  }

  let resolvedWebsiteId = matchedProject.website_id;
  if (!resolvedWebsiteId && input.websiteSlug) {
    const site = await db.queryOne<{ id: string }>(
      "SELECT id FROM websites WHERE slug = $1",
      [input.websiteSlug]
    );
    resolvedWebsiteId = site?.id ?? null;
  }

  // Prevent duplicate review for the same project
  const existingDuplicate = await db.queryOne<{ id: string }>(
    "SELECT id FROM reviews WHERE customer_user_id = $1 AND project_id = $2",
    [input.customerUserId, matchedProject.id]
  );
  if (existingDuplicate) {
    throw new ReviewPolicyError(
      "DUPLICATE_REVIEW",
      "You have already submitted a review for this project.",
      409
    );
  }

  const nowIso = new Date().toISOString();
  const id = randomUUID();
  const displayName = sanitizePlainText(input.customerName, 80) || "Verified Client";

  await db.execute(
    `INSERT INTO reviews (
      id, customer_user_id, project_id, website_id, author_display_name,
      rating, title, comment, review_image_url, is_verified_customer,
      moderation_status, admin_response, responded_at, responded_by_user_id,
      created_at, updated_at
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'pending',NULL,NULL,NULL,$11,$12)`,
    [
      id,
      input.customerUserId,
      matchedProject.id,
      resolvedWebsiteId,
      displayName,
      rating,
      title,
      comment,
      reviewImageUrl,
      true,
      nowIso,
      nowIso,
    ]
  );

  return {
    id,
    moderationStatus: "pending",
    isVerifiedCustomer: true,
  };
}

export async function listReviewsAdmin(
  db: DatabaseClient,
  status?: ReviewModerationStatus
): Promise<AdminReviewRecord[]> {
  const where = status ? "WHERE r.moderation_status = $1" : "";
  const params = status ? [status] : [];

  const rows = await db.query<Record<string, unknown>>(
    `SELECT r.*, u.email AS customer_email,
            w.slug AS website_slug, w.name AS website_name,
            p.title AS project_title
     FROM reviews r
     JOIN users u ON u.id = r.customer_user_id
     LEFT JOIN websites w ON w.id = r.website_id
     LEFT JOIN projects p ON p.id = r.project_id
     ${where}
     ORDER BY r.created_at DESC`,
    params
  );

  return rows.map((row) => ({
    id: String(row.id),
    customerUserId: String(row.customer_user_id),
    customerEmail: row.customer_email ? String(row.customer_email) : undefined,
    websiteId: row.website_id ? String(row.website_id) : null,
    websiteSlug: row.website_slug ? String(row.website_slug) : null,
    websiteName: row.website_name ? String(row.website_name) : null,
    projectId: row.project_id ? String(row.project_id) : null,
    projectTitle: row.project_title ? String(row.project_title) : null,
    authorDisplayName: String(row.author_display_name),
    rating: Number(row.rating),
    title: String(row.title),
    comment: String(row.comment),
    reviewImageUrl: row.review_image_url ? String(row.review_image_url) : null,
    isVerifiedCustomer: toBool(row.is_verified_customer),
    moderationStatus: row.moderation_status as ReviewModerationStatus,
    adminResponse: row.admin_response ? String(row.admin_response) : null,
    respondedAt: row.responded_at ? String(row.responded_at) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  }));
}

export async function moderateReviewAdmin(
  db: DatabaseClient,
  input: {
    reviewId: string;
    moderationStatus?: ReviewModerationStatus;
    isVerifiedCustomer?: boolean;
    adminResponse?: string | null;
    actorUserId: string;
  }
): Promise<boolean> {
  const existing = await db.queryOne<Record<string, unknown>>(
    "SELECT * FROM reviews WHERE id = $1",
    [input.reviewId]
  );
  if (!existing) return false;

  const nowIso = new Date().toISOString();
  const nextStatus =
    input.moderationStatus ?? (existing.moderation_status as ReviewModerationStatus);
  const nextVerified =
    input.isVerifiedCustomer !== undefined
      ? input.isVerifiedCustomer
      : toBool(existing.is_verified_customer);

  const hasResponseUpdate = input.adminResponse !== undefined;
  const cleanedResponse = hasResponseUpdate
    ? sanitizePlainText(input.adminResponse ?? "", 1200) || null
    : (existing.admin_response as string | null);
  const respondedAt = hasResponseUpdate
    ? cleanedResponse
      ? nowIso
      : null
    : (existing.responded_at as string | null);
  const respondedBy = hasResponseUpdate
    ? cleanedResponse
      ? input.actorUserId
      : null
    : (existing.responded_by_user_id as string | null);

  const res = await db.execute(
    `UPDATE reviews
     SET moderation_status = $1,
         is_verified_customer = $2,
         admin_response = $3,
         responded_at = $4,
         responded_by_user_id = $5,
         updated_at = $6
     WHERE id = $7`,
    [
      nextStatus,
      nextVerified,
      cleanedResponse,
      respondedAt,
      respondedBy,
      nowIso,
      input.reviewId,
    ]
  );

  return res.rowCount > 0;
}
