import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { io } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { clearRateLimit, hitRateLimit, peekRateLimit } from "@/lib/rate-limit";

/**
 * Single super-admin. Credentials come from env (ADMIN_PASSWORD), the session is a
 * stateless HMAC-signed cookie (SESSION_SECRET). Every admin page, server action and
 * route handler must call requireAdmin()/isAdmin() itself; do not rely on the proxy.
 */

const COOKIE_NAME = "qorpe_admin";
const SESSION_TTL_SECONDS = 8 * 60 * 60;

function secret(): string {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) {
    throw new Error("SESSION_SECRET must be set and at least 32 characters long");
  }
  return value;
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  // Hash first so lengths match and the comparison is constant-time.
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function checkPassword(candidate: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) throw new Error("ADMIN_PASSWORD is not set");
  return safeEqual(candidate, expected);
}

export async function createSession(): Promise<void> {
  const expires = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = String(expires);
  const store = await cookies();
  store.set(COOKIE_NAME, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/aikerrim",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function destroySession(): Promise<void> {
  (await cookies()).delete({ name: COOKIE_NAME, path: "/aikerrim" });
}

export async function isAdmin(): Promise<boolean> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  if (!safeEqual(signature, sign(payload))) return false;
  const expires = Number(payload);
  await io(); // expiry depends on the current time: never evaluate it during prerendering
  return Number.isFinite(expires) && expires > Date.now() / 1000;
}

/** For pages and server actions: redirects to the login page when not signed in. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/aikerrim/login");
}

// --- Login throttling (database-backed, per client address) ---

const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;

async function loginKey(): Promise<string> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  return `login:${ip}`;
}

export async function isLoginBlocked(): Promise<boolean> {
  return peekRateLimit(await loginKey(), MAX_FAILURES);
}

export async function recordLoginFailure(): Promise<void> {
  await hitRateLimit(await loginKey(), MAX_FAILURES, WINDOW_MS);
}

export async function clearLoginFailures(): Promise<void> {
  await clearRateLimit(await loginKey());
}
