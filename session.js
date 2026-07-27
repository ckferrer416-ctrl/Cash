import crypto from "crypto";

// Session tokens are a signed, base64url JSON payload: <payload>.<hmac>
// No external auth library needed - just Node's built-in crypto.
// Set SESSION_SECRET in your environment for production (see .env.example).
// A dev-only fallback is used so `npm run dev` works out of the box.

const SECRET =
  process.env.SESSION_SECRET ||
  "dev-only-insecure-secret-change-me-before-deploying";

const MAX_AGE_SECONDS = 60 * 60 * 8; // 8-hour session, matches a typical work shift

function base64url(input) {
  return Buffer.from(input).toString("base64url");
}

function sign(payloadB64) {
  return crypto.createHmac("sha256", SECRET).update(payloadB64).digest("base64url");
}

export function createSessionToken(payload) {
  const body = {
    ...payload,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS,
  };
  const payloadB64 = base64url(JSON.stringify(body));
  const signature = sign(payloadB64);
  return `${payloadB64}.${signature}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== "string" || !token.includes(".")) return null;
  const [payloadB64, signature] = token.split(".");
  const expected = sign(payloadB64);
  const sigBuf = Buffer.from(signature || "");
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  let payload;
  try {
    payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
  } catch {
    return null;
  }
  if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
  return payload;
}

export const SESSION_COOKIE_NAME = "cash_session";
export const SESSION_MAX_AGE = MAX_AGE_SECONDS;
