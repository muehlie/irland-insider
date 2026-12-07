/**
 * Sitzungs-Token: base64url(JSON) + "." + HMAC-SHA256 – nutzt nur Web Crypto,
 * damit es sowohl im Proxy als auch in Server Actions funktioniert.
 */
export const SESSION_COOKIE = "ii_admin";
export const SESSION_MAX_AGE = 60 * 60 * 12; // 12 Stunden

const enc = new TextEncoder();

function secret() {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV !== "production") return "dev-only-insecure-secret-change-me-please-0000";
  throw new Error("SESSION_SECRET fehlt oder ist zu kurz (mind. 32 Zeichen)");
}

function b64url(bytes: Uint8Array) {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function hmac(data: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(data))));
}

export async function createSessionToken() {
  const payload = b64url(enc.encode(JSON.stringify({ exp: Date.now() + SESSION_MAX_AGE * 1000 })));
  return `${payload}.${await hmac(payload)}`;
}

export async function verifySessionToken(token: string | undefined | null) {
  if (!token) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  const expected = await hmac(payload);
  if (expected.length !== sig.length) return false;
  let diff = 0;
  for (let i = 0; i < sig.length; i++) diff |= expected.charCodeAt(i) ^ sig.charCodeAt(i);
  if (diff !== 0) return false;
  try {
    const json = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
    return typeof json.exp === "number" && json.exp > Date.now();
  } catch {
    return false;
  }
}
