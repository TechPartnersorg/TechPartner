type RateLimitBucket = {
  count: number;
  resetAtMs: number;
};

const buckets = new Map<string, RateLimitBucket>();

export type RateLimitCheckResult = {
  allowed: boolean;
  remaining: number;
  resetAt: string;
};

export function checkInMemoryRateLimit(options: {
  bucketKey: string;
  limit: number;
  windowSeconds: number;
}): RateLimitCheckResult {
  const nowMs = Date.now();
  const windowMs = options.windowSeconds * 1000;

  if (buckets.size > 2000) {
    for (const [key, entry] of buckets.entries()) {
      if (entry.resetAtMs <= nowMs) {
        buckets.delete(key);
      }
    }
  }

  const existing = buckets.get(options.bucketKey);
  if (!existing || existing.resetAtMs <= nowMs) {
    const resetAtMs = nowMs + windowMs;
    buckets.set(options.bucketKey, { count: 1, resetAtMs });
    return {
      allowed: true,
      remaining: Math.max(0, options.limit - 1),
      resetAt: new Date(resetAtMs).toISOString(),
    };
  }

  if (existing.count >= options.limit) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: new Date(existing.resetAtMs).toISOString(),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, options.limit - existing.count),
    resetAt: new Date(existing.resetAtMs).toISOString(),
  };
}
