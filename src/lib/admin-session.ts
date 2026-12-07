import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { SESSION_COOKIE, verifySessionToken } from "./auth";

const scryptAsync = promisify(scrypt) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

export async function isAdmin() {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

/** In jeder Server Action aufrufen – zusätzlich zum Schutz durch den Proxy. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

export const DEV_PASSWORD = "irland";

export function loginMode(): "hash" | "dev" | "disabled" {
  if (process.env.ADMIN_PASSWORD_HASH) return "hash";
  return process.env.NODE_ENV === "production" ? "disabled" : "dev";
}

/** Format: scrypt$<salt-hex>$<hash-hex>  (erzeugt mit npm run hash-password) */
export async function checkPassword(password: string) {
  const mode = loginMode();
  if (mode === "dev") return password === DEV_PASSWORD;
  if (mode === "disabled") return false;
  const [algo, saltHex, hashHex] = (process.env.ADMIN_PASSWORD_HASH ?? "").split("$");
  if (algo !== "scrypt" || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = await scryptAsync(password, Buffer.from(saltHex, "hex"), expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
