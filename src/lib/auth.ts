import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "komo_admin";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7;

function getSecret(): string {
  return (
    process.env.ADMIN_SECRET ||
    process.env.DATABASE_URL ||
    "komo-en-kasa-local-session-secret"
  );
}

/** Create an HMAC-signed stateless admin session token valid for 7 days. */
export function createSessionToken(): string {
  const exp = Date.now() + SESSION_TTL_MS;
  const payload = `${exp}.${crypto.randomBytes(16).toString("hex")}`;
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | null | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [expStr, nonce, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Date.now()) return false;

  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(`${expStr}.${nonce}`)
    .digest("hex");
  try {
    const a = Buffer.from(sig, "hex");
    const b = Buffer.from(expected, "hex");
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  try {
    const jar = await cookies();
    const token = jar.get(ADMIN_COOKIE)?.value;
    return verifySessionToken(token);
  } catch {
    return false;
  }
}
