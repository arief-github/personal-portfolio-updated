import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_USER_ID } from "@/admin/config";
import { github } from "@/admin/github";
import { cookieOptions, githubApp, startSession } from "@/admin/session";

export const dynamic = "force-dynamic";

function redirectTo(path: string) {
  // Relative, because the server may not know its public address.
  return new NextResponse(null, { status: 302, headers: { Location: path } });
}

export async function GET(request: NextRequest) {
  const app = githubApp();
  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const verifier = cookies().get("admin_login")?.value;
  cookies().delete({ name: "admin_login", path: cookieOptions.path });

  const expected = verifier && createHash("sha256").update(verifier).digest("base64url");
  // After installing the app, GitHub also comes here, without our state.
  if (!app || !code || !verifier || state !== expected) return redirectTo("/admin/login?error=state");

  try {
    const response = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: app.clientId,
        client_secret: app.clientSecret,
        code,
        code_verifier: verifier,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    // GitHub answers 200 with an `error` field when the code is not accepted.
    const result: { access_token?: string; expires_in?: number; error?: string } =
      await response.json();
    if (!result.access_token) throw new Error(`GitHub login failed: ${result.error}`);

    const user = await github<{ id: number }>(result.access_token, "/user");
    if (user.id !== ADMIN_USER_ID) return redirectTo("/admin/login?error=account");

    startSession(result.access_token, result.expires_in);
    return redirectTo("/admin");
  } catch (error) {
    console.error(error);
    return redirectTo("/admin/login?error=github");
  }
}
