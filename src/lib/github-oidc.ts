import "server-only";
import { createPublicKey, verify, type JsonWebKey } from "node:crypto";

const ISSUER = "https://token.actions.githubusercontent.com";
/** Allowed difference between GitHub's clock and ours. */
const CLOCK_SKEW_SECONDS = 60;

/** What the token must say, for example which repository and workflow asked for it. */
export type ExpectedClaims = Record<string, string>;

function parsePart(part: string) {
  return JSON.parse(Buffer.from(part, "base64url").toString("utf8"));
}

/**
 * Checks an OpenID Connect token that GitHub signs for a running workflow, so
 * the workflow can prove who it is without a shared secret.
 * https://docs.github.com/en/actions/reference/security/oidc
 */
export async function isWorkflowToken(token: string, expected: ExpectedClaims): Promise<boolean> {
  try {
    const [header, payload, signature, ...rest] = token.split(".");
    if (!signature || rest.length > 0) return false;

    const { alg, kid } = parsePart(header);
    const claims = parsePart(payload);
    const now = Date.now() / 1000;
    if (alg !== "RS256" || claims.iss !== ISSUER) return false;
    if (!(claims.exp > now - CLOCK_SKEW_SECONDS) || claims.nbf > now + CLOCK_SKEW_SECONDS) return false;
    if (Object.entries(expected).some(([name, value]) => claims[name] !== value)) return false;

    // Only now, so that made-up tokens cause no request to GitHub.
    const response = await fetch(`${ISSUER}/.well-known/jwks`, { cache: "no-store" });
    if (!response.ok) throw new Error(`GitHub keys responded ${response.status}`);
    const { keys }: { keys: (JsonWebKey & { kid: string })[] } = await response.json();
    const key = keys.find((candidate) => candidate.kid === kid);
    if (!key) return false;

    return verify(
      "RSA-SHA256",
      Buffer.from(`${header}.${payload}`),
      createPublicKey({ key, format: "jwk" }),
      Buffer.from(signature, "base64url")
    );
  } catch (error) {
    console.error("Could not check the workflow token:", error);
    return false;
  }
}
