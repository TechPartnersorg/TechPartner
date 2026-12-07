import { connection, NextResponse } from "next/server";
import { sanitizeSlug } from "@wds/shared";
import {
  ensureDatabaseReady,
  getApprovedReviewSummary,
  listApprovedReviews,
  ReviewPolicyError,
  submitCustomerReview,
} from "@wds/shared/server";
import { enforcePublicRateLimit, getAuthenticatedCustomer } from "@/lib/http";

export async function GET(request: Request) {
  await connection();
  const url = new URL(request.url);
  const rawSlug = url.searchParams.get("websiteSlug");
  const websiteSlug = rawSlug ? sanitizeSlug(rawSlug, 80) : undefined;

  const db = await ensureDatabaseReady();
  const [reviews, summary] = await Promise.all([
    listApprovedReviews(db, { websiteSlug, limit: 50 }),
    getApprovedReviewSummary(db, websiteSlug),
  ]);

  return NextResponse.json({ reviews, summary });
}

export async function POST(request: Request) {
  const limited = await enforcePublicRateLimit("reviews-submit", 10, 300);
  if (limited) return limited;

  const customer = await getAuthenticatedCustomer();
  if (!customer) {
    return NextResponse.json(
      { error: "Please sign in as a verified customer to submit a review." },
      { status: 401 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  try {
    const db = await ensureDatabaseReady();
    const result = await submitCustomerReview(db, {
      customerUserId: customer.id,
      customerName: customer.name,
      projectId: typeof body.projectId === "string" ? body.projectId : null,
      websiteSlug:
        typeof body.websiteSlug === "string" ? body.websiteSlug : null,
      rating: body.rating,
      title: typeof body.title === "string" ? body.title : "",
      comment: typeof body.comment === "string" ? body.comment : "",
      reviewImageUrl:
        typeof body.reviewImageUrl === "string" ? body.reviewImageUrl : null,
    });

    return NextResponse.json(
      {
        review: result,
        message:
          "Thank you! Your review has been submitted and is pending moderation before public display.",
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof ReviewPolicyError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.status }
      );
    }
    return NextResponse.json(
      { error: "Unable to submit review right now." },
      { status: 500 }
    );
  }
}
