// Best-effort request limiter. Counters live in this server instance's memory, so on
// a serverless host each instance counts separately: it stops casual abuse, but a
// hard limit needs a shared store (e.g. Upstash) or the host's firewall rules.
const MAX_TRACKED_CLIENTS = 5000;

export function createRateLimiter(limit: number, windowMs: number) {
  const attempts = new Map<string, { count: number; resetAt: number }>();

  // Counts one attempt for `clientKey` and reports whether it is over the limit.
  return function isRateLimited(clientKey: string): boolean {
    const now = Date.now();
    const entry = attempts.get(clientKey);
    if (!entry || entry.resetAt <= now) {
      if (attempts.size >= MAX_TRACKED_CLIENTS) {
        for (const [key, value] of attempts) if (value.resetAt <= now) attempts.delete(key);
        if (attempts.size >= MAX_TRACKED_CLIENTS) attempts.clear();
      }
      attempts.set(clientKey, { count: 1, resetAt: now + windowMs });
      return false;
    }
    entry.count += 1;
    return entry.count > limit;
  };
}

export function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

// Browsers send Origin on cross-site POSTs; a mismatch means another site is calling us.
export function isCrossSite(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host !== request.headers.get("host");
  } catch {
    return true;
  }
}
