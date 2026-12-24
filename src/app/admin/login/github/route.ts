import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_LOGIN } from "@/admin/config";
import { cookieOptions, githubApp } from "@/admin/session";

export const dynamic = "force-dynamic";

/**
 * Sends the user to GitHub. GitHub returns to the app's first callback URL, the
 * public site, unless the login starts on localhost.
 */
export function GET(request: NextRequest) {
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
  // Not from `nextUrl`, which can hold the server's own address instead.
  const host = request.headers.get("host") ?? "";
  if (/^localhost(:\d+)?$/.test(host)) {
    url.searchParams.set("redirect_uri", `http://${host}/admin/callback`);
  }
  return NextResponse.redirect(url);
}
