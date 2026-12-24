import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ADMIN_LOGIN } from "@/admin/config";
import { cookieOptions, githubApp } from "@/admin/session";

export const dynamic = "force-dynamic";

/** Sends the user to GitHub. GitHub returns to the app's callback URL, /admin/callback. */
export function GET() {
  const app = githubApp();
  if (!app) return new NextResponse(null, { status: 302, headers: { Location: "/admin/login" } });

  // The hash of the verifier is both the PKCE challenge and the state.
  const verifier = randomBytes(32).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  cookies().set("admin_login", verifier, { ...cookieOptions, maxAge: 600 });

  const url = new URL("https://github.com/login/oauth/authorize");
  url.search = new URLSearchParams({
    client_id: app.clientId,
    state: challenge,
    code_challenge: challenge,
    code_challenge_method: "S256",
    login: ADMIN_LOGIN,
    allow_signup: "false",
  }).toString();
  return NextResponse.redirect(url);
}
