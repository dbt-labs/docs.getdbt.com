// Sealed (encrypted and authenticated) tokens for the review layer.
// Used for the sign-in state, the hand-off from the callback host to a
// preview host, and the session cookie. AES-256-GCM, key derived from
// REVIEW_SESSION_SECRET, which every deployment of the project shares.
const crypto = require("crypto");

function key(secret) {
  return crypto.createHash("sha256").update(String(secret)).digest();
}

function seal(payload, secret, ttlSeconds) {
  if (!secret) throw new Error("missing session secret");
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key(secret), iv);
  const body = JSON.stringify({ ...payload, exp: Date.now() + ttlSeconds * 1000 });
  const data = Buffer.concat([cipher.update(body, "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64url");
}

/** Returns the payload, or null when the token is invalid, expired or the wrong type. */
function unseal(token, secret, type) {
  try {
    if (!token || !secret) return null;
    const raw = Buffer.from(String(token), "base64url");
    if (raw.length < 29) return null;
    const decipher = crypto.createDecipheriv("aes-256-gcm", key(secret), raw.subarray(0, 12));
    decipher.setAuthTag(raw.subarray(12, 28));
    const body = Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8");
    const payload = JSON.parse(body);
    if (!payload || payload.typ !== type) return null;
    if (typeof payload.exp !== "number" || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

function parseCookies(header) {
  const out = {};
  for (const part of String(header || "").split(";")) {
    const i = part.indexOf("=");
    if (i === -1) continue;
    const name = part.slice(0, i).trim();
    if (name) out[name] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

function cookie(name, value, { maxAge, secure }) {
  const parts = [`${name}=${encodeURIComponent(value)}`, "Path=/", "HttpOnly", "SameSite=Lax"];
  if (secure) parts.push("Secure");
  parts.push(`Max-Age=${maxAge}`);
  return parts.join("; ");
}

module.exports = { seal, unseal, parseCookies, cookie };
