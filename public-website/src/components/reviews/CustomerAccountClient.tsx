"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, LogOut, ShieldCheck, Star } from "lucide-react";
import type { CustomerProjectSummary, SafeUserProfile } from "@/types/studio";
import { Badge } from "@/components/ui/Badge";
import { StudioButton } from "@/components/ui/Button";

export function CustomerAccountClient() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<SafeUserProfile | null>(null);
  const [projects, setProjects] = useState<CustomerProjectSummary[]>([]);

  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authBusy, setAuthBusy] = useState(false);

  // Review state
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewImageUrl, setReviewImageUrl] = useState("");
  const [reviewStatus, setReviewStatus] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [reviewBusy, setReviewBusy] = useState(false);

  const refreshSession = async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = (await res.json()) as {
        user: SafeUserProfile | null;
        projects: CustomerProjectSummary[];
      };
      setUser(data.user);
      setProjects(data.projects || []);
      const firstEligible = (data.projects || []).find(
        (p) => p.status === "completed" && !p.hasReview
      );
      if (firstEligible) setSelectedProjectId(firstEligible.id);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then(
        (data: {
          user: SafeUserProfile | null;
          projects: CustomerProjectSummary[];
        }) => {
          if (!active) return;
          setUser(data.user);
          setProjects(data.projects || []);
          const firstEligible = (data.projects || []).find(
            (p) => p.status === "completed" && !p.hasReview
          );
          if (firstEligible) setSelectedProjectId(firstEligible.id);
        }
      )
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthBusy(true);
    try {
      const endpoint =
        mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "register" ? { name, email, password } : { email, password }
        ),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setAuthError(data.error || "Authentication failed.");
        return;
      }
      setPassword("");
      await refreshSession();
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setProjects([]);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewStatus(null);
    setReviewBusy(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: selectedProjectId || undefined,
          rating,
          title: reviewTitle,
          comment: reviewComment,
          reviewImageUrl: reviewImageUrl.trim() || undefined,
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setReviewStatus({
          ok: false,
          message: data.error || "Unable to submit review.",
        });
        return;
      }
      setReviewStatus({
        ok: true,
        message:
          data.message ||
          "Review submitted for moderation and will publish once approved.",
      });
      setReviewTitle("");
      setReviewComment("");
      setReviewImageUrl("");
      await refreshSession();
    } finally {
      setReviewBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="h-64 animate-pulse rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface)]" />
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md rounded-[1.75rem] border border-[var(--border)] bg-[var(--background-elevated)] p-6 shadow-[var(--shadow-card)] sm:p-8">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-4">
          <Badge variant="accent">Customer Portal</Badge>
          <div className="inline-flex rounded-full border border-[var(--border)] bg-[var(--surface)] p-1 text-xs">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setAuthError("");
              }}
              className={`rounded-full px-3 py-1 font-medium ${
                mode === "login"
                  ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                  : "text-[var(--muted)]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setAuthError("");
              }}
              className={`rounded-full px-3 py-1 font-medium ${
                mode === "register"
                  ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                  : "text-[var(--muted)]"
              }`}
            >
              Register
            </button>
          </div>
        </div>

        <h2 className="mt-5 text-xl font-semibold text-[var(--foreground)]">
          {mode === "login" ? "Client Sign In" : "Create Customer Account"}
        </h2>
        <p className="mt-1.5 text-xs text-[var(--muted)]">
          Verified clients can track project completion and submit authentic reviews.
        </p>

        <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
          {mode === "register" && (
            <div>
              <label
                htmlFor="cust-name"
                className="mb-1 block text-xs font-semibold text-[var(--muted)]"
              >
                Full Name
              </label>
              <input
                id="cust-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 text-sm text-[var(--foreground)]"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="cust-email"
              className="mb-1 block text-xs font-semibold text-[var(--muted)]"
            >
              Email Address
            </label>
            <input
              id="cust-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 text-sm text-[var(--foreground)]"
            />
          </div>

          <div>
            <label
              htmlFor="cust-password"
              className="mb-1 block text-xs font-semibold text-[var(--muted)]"
            >
              Password (8+ characters with letters &amp; numbers)
            </label>
            <input
              id="cust-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 text-sm text-[var(--foreground)]"
            />
          </div>

          {authError && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-600 dark:text-red-300"
            >
              {authError}
            </div>
          )}

          <StudioButton
            type="submit"
            disabled={authBusy}
            variant="accent"
            size="lg"
            className="w-full"
          >
            <span>
              {authBusy
                ? "Please wait..."
                : mode === "login"
                  ? "Sign In"
                  : "Create Customer Account"}
            </span>
          </StudioButton>
        </form>
      </div>
    );
  }

  const eligibleProjects = projects.filter(
    (p) => p.status === "completed" && !p.hasReview
  );

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-5">
        <div className="rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)] p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <Badge variant="accent">
                <ShieldCheck className="h-3 w-3" />
                <span>Authenticated Customer</span>
              </Badge>
              <h2 className="mt-3 text-xl font-semibold text-[var(--foreground)]">
                {user.name}
              </h2>
              <p className="text-xs text-[var(--muted)]">{user.email}</p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--muted)] hover:text-[var(--foreground)]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>

          <div className="mt-6 border-t border-[var(--border)] pt-5">
            <h3 className="text-sm font-semibold text-[var(--foreground)]">
              Your Studio Projects ({projects.length})
            </h3>
            {projects.length === 0 ? (
              <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">
                No completed projects are linked to this account yet. Once an inquiry is
                confirmed and completed by the studio team, your verified project will
                appear here for review submission.
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {projects.map((proj) => (
                  <li
                    key={proj.id}
                    className="rounded-xl border border-[var(--border)] bg-[var(--surface)]/75 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--foreground)]">
                        {proj.title}
                      </span>
                      <Badge
                        variant={
                          proj.status === "completed" ? "accent" : "default"
                        }
                      >
                        {proj.status.replace("_", " ")}
                      </Badge>
                    </div>
                    <p className="mt-1 text-[11px] text-[var(--muted)]">
                      {proj.projectType}
                      {proj.hasReview ? " · Review submitted" : ""}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <div className="lg:col-span-7">
        <div className="rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)] p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-[var(--foreground)]">
            Submit a Verified Customer Review
          </h2>
          <p className="mt-1.5 text-xs text-[var(--muted)]">
            Only customers with a completed project can submit a review. One review is
            permitted per project and enters moderation before public listing.
          </p>

          {eligibleProjects.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/65 p-5 text-xs leading-relaxed text-[var(--muted)]">
              <CheckCircle2 className="mb-2 h-5 w-5 text-[var(--accent-strong)]" />
              You currently have no unreviewed completed projects linked to this account.
            </div>
          ) : (
            <form onSubmit={handleReviewSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="rev-project"
                  className="mb-1.5 block text-xs font-semibold text-[var(--muted)]"
                >
                  Completed Project
                </label>
                <select
                  id="rev-project"
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 text-sm text-[var(--foreground)]"
                >
                  {eligibleProjects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                      {p.websiteName ? ` (${p.websiteName})` : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-semibold text-[var(--muted)]">
                  Star Rating
                </span>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
                        star <= rating
                          ? "border-[var(--border-accent)] bg-[var(--accent-soft)] text-[var(--accent-strong)]"
                          : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]"
                      }`}
                    >
                      <Star
                        className={`h-4 w-4 ${star <= rating ? "fill-current" : ""}`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="rev-title"
                  className="mb-1.5 block text-xs font-semibold text-[var(--muted)]"
                >
                  Review Headline
                </label>
                <input
                  id="rev-title"
                  type="text"
                  required
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="Summarize your experience"
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 text-sm text-[var(--foreground)]"
                />
              </div>

              <div>
                <label
                  htmlFor="rev-comment"
                  className="mb-1.5 block text-xs font-semibold text-[var(--muted)]"
                >
                  Review Description
                </label>
                <textarea
                  id="rev-comment"
                  rows={4}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share honest feedback about design quality, delivery communication, and performance..."
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 text-sm text-[var(--foreground)]"
                />
              </div>

              <div>
                <label
                  htmlFor="rev-image"
                  className="mb-1.5 block text-xs font-semibold text-[var(--muted)]"
                >
                  Optional Screenshot URL (HTTPS)
                </label>
                <input
                  id="rev-image"
                  type="url"
                  value={reviewImageUrl}
                  onChange={(e) => setReviewImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 text-sm text-[var(--foreground)]"
                />
              </div>

              {reviewStatus && (
                <div
                  role="status"
                  className={`rounded-xl border px-4 py-3 text-xs ${
                    reviewStatus.ok
                      ? "border-[var(--border-accent)] bg-[var(--accent-soft)] text-[var(--foreground)]"
                      : "border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-300"
                  }`}
                >
                  {reviewStatus.message}
                </div>
              )}

              <StudioButton
                type="submit"
                disabled={reviewBusy}
                variant="accent"
                size="lg"
                className="w-full sm:w-auto"
              >
                <span>{reviewBusy ? "Submitting..." : "Submit Review for Moderation"}</span>
              </StudioButton>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
