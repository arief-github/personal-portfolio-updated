import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { BRANCH, REPO, WORKFLOW } from "@/admin/config";
import { PORTFOLIO_TAG } from "@/data/portfolio";
import { isWorkflowToken } from "@/lib/github-oidc";

export const dynamic = "force-dynamic";

/** Called by the content workflow once GitHub Pages serves the new content. */
export async function POST(request: NextRequest) {
  const token = request.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];
  const allowed =
    token &&
    (await isWorkflowToken(token, {
      aud: "portfolio-revalidate",
      repository: REPO,
      ref: `refs/heads/${BRANCH}`,
      workflow_ref: `${REPO}/.github/workflows/${WORKFLOW}@refs/heads/${BRANCH}`,
    }));
  if (!allowed) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  revalidateTag(PORTFOLIO_TAG);
  return NextResponse.json({ revalidated: true });
}
