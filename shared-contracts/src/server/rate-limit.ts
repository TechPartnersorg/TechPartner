import type { DatabaseClient } from "./db/client.ts";

export type RateLimitCheckResult = {
  allowed: boolean;
  remaining: number;
  resetAt: string;
};

export async function checkRateLimit(
  db: DatabaseClient,
  options: {
    bucketKey: string;
    limit: number;
    windowSeconds: number;
  }
): Promise<RateLimitCheckResult> {
  const now = new Date();
  const nowIso = now.toISOString();
  const nextResetIso = new Date(
    now.getTime() + options.windowSeconds * 1000
  ).toISOString();

  return db.transaction(async (tx) => {
    const existing = await tx.queryOne<{ count: number; reset_at: string }>(
      "SELECT count, reset_at FROM rate_limits WHERE bucket_key = $1",
      [options.bucketKey]
    );

    if (!existing || existing.reset_at <= nowIso) {
      await tx.execute(
        `INSERT INTO rate_limits (bucket_key, count, reset_at)
         VALUES ($1, 1, $2)
         ON CONFLICT (bucket_key) DO UPDATE SET count = 1, reset_at = $2`,
        [options.bucketKey, nextResetIso]
      );
      return {
        allowed: true,
        remaining: Math.max(0, options.limit - 1),
        resetAt: nextResetIso,
      };
    }

    if (existing.count >= options.limit) {
      return {
        allowed: false,
        remaining: 0,
        resetAt: existing.reset_at,
      };
    }

    const updatedCount = existing.count + 1;
    await tx.execute(
      "UPDATE rate_limits SET count = $1 WHERE bucket_key = $2",
      [updatedCount, options.bucketKey]
    );

    return {
      allowed: true,
      remaining: Math.max(0, options.limit - updatedCount),
      resetAt: existing.reset_at,
    };
  });
}
