/**
 * Sliding-window rate limiter (in-memory).
 *
 * Good for a single instance and as a first line of defence on serverless.
 * For multi-region production traffic, back this with a shared store
 * (Upstash Redis, Vercel KV) using the same interface.
 */
type Bucket = number[];

const store: Map<string, Bucket> = (globalThis as { __rlStore?: Map<string, Bucket> }).__rlStore ?? new Map();
(globalThis as { __rlStore?: Map<string, Bucket> }).__rlStore = store;

const MAX_KEYS = 10_000;

export type RateLimitResult = { ok: boolean; remaining: number; retryAfter: number };

export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()): RateLimitResult {
  const cutoff = now - windowMs;
  const hits = (store.get(key) ?? []).filter((t) => t > cutoff);

  if (hits.length >= limit) {
    store.set(key, hits);
    const retryAfter = Math.max(1, Math.ceil((hits[0] + windowMs - now) / 1000));
    return { ok: false, remaining: 0, retryAfter };
  }

  hits.push(now);
  store.set(key, hits);

  // Bound memory: evict oldest keys when the map grows too large.
  if (store.size > MAX_KEYS) {
    const overflow = store.size - MAX_KEYS;
    let i = 0;
    for (const k of store.keys()) {
      if (i++ >= overflow) break;
      store.delete(k);
    }
  }

  return { ok: true, remaining: limit - hits.length, retryAfter: 0 };
}

export function resetRateLimits() {
  store.clear();
}
