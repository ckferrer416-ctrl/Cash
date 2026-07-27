import crypto from "crypto";
import { cookies } from "next/headers";
import { verifySessionToken, SESSION_COOKIE_NAME } from "./session";

// Password hashing uses Node's built-in scrypt - no bcrypt/argon2 dependency
// required. This intentionally replaces the legacy system, which stored
// passwords in plain text.

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  if (!stored || !stored.includes(":")) return false;
  const [salt, hash] = stored.split(":");
  const hashBuf = Buffer.from(hash, "hex");
  const testBuf = crypto.scryptSync(password, salt, 64);
  if (hashBuf.length !== testBuf.length) return false;
  return crypto.timingSafeEqual(hashBuf, testBuf);
}

// Read the current session in a Server Component, layout, or Route Handler.
// `cookies()` is async as of Next.js 15+ - always await it.
export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}
