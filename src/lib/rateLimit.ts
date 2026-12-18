/**
 * Sliding Window In-Memory Rate Limiter (MED-03)
 * Protects server actions and endpoints against brute force, credential guessing, and request floods.
 */

interface RateLimitRecord {
  timestamps: number[];
}

const rateLimitStore = new Map<string, RateLimitRecord>();

/**
 * Checks if a request key has exceeded its allowed limit within windowMs.
 */
export function checkRateLimit(
  key: string,
  limit: number = 10,
  windowMs: number = 60000
): { allowed: boolean; remaining: number; resetMs: number } {
  const now = Date.now();

  // Lazy pruning to keep memory bounded in serverless/Workers isolates
  if (rateLimitStore.size > 500) {
    for (const [k, rec] of rateLimitStore.entries()) {
      rec.timestamps = rec.timestamps.filter((ts) => now - ts < 300000);
      if (rec.timestamps.length === 0) {
        rateLimitStore.delete(k);
      }
    }
  }
  let record = rateLimitStore.get(key);

  if (!record) {
    record = { timestamps: [] };
    rateLimitStore.set(key, record);
  }

  // Remove timestamps outside the active window
  record.timestamps = record.timestamps.filter((ts) => now - ts < windowMs);

  if (record.timestamps.length >= limit) {
    const oldest = record.timestamps[0];
    const resetMs = Math.max(0, windowMs - (now - oldest));
    return {
      allowed: false,
      remaining: 0,
      resetMs,
    };
  }

  record.timestamps.push(now);

  return {
    allowed: true,
    remaining: limit - record.timestamps.length,
    resetMs: windowMs,
  };
}
