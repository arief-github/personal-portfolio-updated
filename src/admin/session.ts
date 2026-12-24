import "server-only";
import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_USER_ID } from "./config";

const SESSION_COOKIE = "admin_session";
/** Used when GitHub does not say when the token expires. */
const DEFAULT_LIFETIME_SECONDS = 8 * 60 * 60;

export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  // "strict" would drop the cookie on the way back from the GitHub login page.
  sameSite: "lax",
  path: "/admin",
} as const;

export interface Session {
  userId: number;
  /** GitHub token of the signed-in user, limited to what the GitHub App may do. */
  token: string;
  /** Milliseconds since the epoch. */
  expiresAt: number;
}

export function githubApp() {
  const clientId = process.env.GITHUB_APP_CLIENT_ID;
  const clientSecret = process.env.GITHUB_APP_CLIENT_SECRET;
  return clientId && clientSecret ? { clientId, clientSecret } : null;
}

function encryptionKey() {
  const app = githubApp();
  if (!app) return null;
  return Buffer.from(hkdfSync("sha256", app.clientSecret, "", "admin-session", 32));
}

function encrypt(session: Session, key: Buffer) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const data = Buffer.concat([cipher.update(JSON.stringify(session)), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64url");
}

function decrypt(value: string, key: Buffer): Session | null {
  try {
    const raw = Buffer.from(value, "base64url");
    const decipher = createDecipheriv("aes-256-gcm", key, raw.subarray(0, 12), {
      authTagLength: 16,
    });
    decipher.setAuthTag(raw.subarray(12, 28));
    const data = Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]);
    return JSON.parse(data.toString("utf8"));
  } catch {
    // Tampered with, or encrypted with an older client secret.
    return null;
  }
}

export function startSession(token: string, lifetimeSeconds = DEFAULT_LIFETIME_SECONDS) {
  const key = encryptionKey();
  if (!key) throw new Error("GitHub App is not configured");
  const session: Session = {
    userId: ADMIN_USER_ID,
    token,
    expiresAt: Date.now() + lifetimeSeconds * 1000,
  };
  cookies().set(SESSION_COOKIE, encrypt(session, key), {
    ...cookieOptions,
    maxAge: lifetimeSeconds,
  });
}

export function endSession() {
  cookies().delete({ name: SESSION_COOKIE, path: cookieOptions.path });
}

export function getSession(): Session | null {
  const value = cookies().get(SESSION_COOKIE)?.value;
  const key = encryptionKey();
  if (!value || !key) return null;
  const session = decrypt(value, key);
  if (!session || session.userId !== ADMIN_USER_ID || session.expiresAt <= Date.now()) {
    return null;
  }
  return session;
}

/**
 * For pages. Call it in every page: a layout does not run again when the user
 * moves between pages. Server actions use `getSession` and report the problem,
 * so that a form keeps what was typed.
 */
export function requireSession(): Session {
  return getSession() ?? redirect("/admin/login");
}
