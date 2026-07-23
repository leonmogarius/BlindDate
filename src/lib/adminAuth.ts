import { createHmac } from "crypto";
import { cookies } from "next/headers";

/**
 * Minimal session auth for the staff admin view (which exposes PII: full name,
 * DOB, phone, and the real unmasked photo). Not a substitute for real auth in a
 * large org, but adequate for a small team behind a shared password.
 *
 * Set ADMIN_PASSWORD in .env.local. The session cookie carries an HMAC token
 * derived from it (never the raw password), is HttpOnly, and is checked on every
 * admin API call.
 */

export const COOKIE_NAME = "bv_admin";
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "bonaventura";

export function sessionToken(): string {
  return createHmac("sha256", ADMIN_PASSWORD).update("bv-admin-v1").digest("hex");
}

export function sessionCookie(token: string): string {
  return `${COOKIE_NAME}=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=2592000`;
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return store.get(COOKIE_NAME)?.value === sessionToken();
}
