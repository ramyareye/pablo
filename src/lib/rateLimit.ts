type Bucket = {
  tokens: number;
  lastRefillMs: number;
};

// Simple in-memory token bucket (best-effort per worker instance).
// For stronger guarantees across instances, use Durable Objects or KV.
const buckets = new Map<string, Bucket>();

const nowMs = () => Date.now();

export type RateLimitConfig = {
  capacity: number; // max tokens
  refillPerMs: number; // tokens per ms
};

export function consumeToken(key: string, config: RateLimitConfig) {
  const now = nowMs();
  const bucket = buckets.get(key) ?? {
    tokens: config.capacity,
    lastRefillMs: now,
  };

  const elapsed = now - bucket.lastRefillMs;
  if (elapsed > 0) {
    const refill = elapsed * config.refillPerMs;
    bucket.tokens = Math.min(config.capacity, bucket.tokens + refill);
    bucket.lastRefillMs = now;
  }

  if (bucket.tokens < 1) {
    buckets.set(key, bucket);
    const retryAfterMs = Math.ceil((1 - bucket.tokens) / config.refillPerMs);
    return { ok: false, retryAfterMs };
  }

  bucket.tokens -= 1;
  buckets.set(key, bucket);
  return { ok: true, retryAfterMs: 0 };
}

export function extractClientIp(headers: Headers) {
  const cfConnectingIp = headers.get("CF-Connecting-IP");
  if (cfConnectingIp) return cfConnectingIp;

  const xff = headers.get("X-Forwarded-For");
  if (xff) return xff.split(",")[0]?.trim() ?? "unknown";

  return "unknown";
}

