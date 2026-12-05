import "server-only";
import { db } from "@/lib/db";

/**
 * Fixed-window rate limiting backed by the database, so it works across serverless instances.
 * `hit` counts one attempt and reports whether the limit is exceeded; `peek` only reads.
 */

export async function peekRateLimit(key: string, limit: number): Promise<boolean> {
  const row = await db.rateLimit.findUnique({ where: { key } });
  return Boolean(row && row.resetAt > new Date() && row.count >= limit);
}

/** Registers an attempt. Returns true when this attempt is over the limit. */
export async function hitRateLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowMs);
  const row = await db.rateLimit.findUnique({ where: { key } });
  if (!row || row.resetAt <= now) {
    await db.rateLimit.upsert({
      where: { key },
      create: { key, count: 1, resetAt },
      update: { count: 1, resetAt },
    });
    return false;
  }
  const updated = await db.rateLimit.update({ where: { key }, data: { count: { increment: 1 } } });
  return updated.count > limit;
}

export async function clearRateLimit(key: string): Promise<void> {
  await db.rateLimit.deleteMany({ where: { key } });
}
