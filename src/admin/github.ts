import "server-only";
import { ADMIN_LOGIN, ADMIN_USER_ID, BRANCH, REPO, VAULT, WORKFLOW } from "./config";

export class GitHubError extends Error {
  constructor(
    readonly status: number,
    path: string,
    detail: string
  ) {
    super(`GitHub ${status} on ${path}: ${detail}`);
  }
}

export async function github<T>(
  token: string,
  path: string,
  init: { method?: string; body?: unknown } = {}
): Promise<T> {
  const response = await fetch(`https://api.github.com${path}`, {
    method: init.method,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "User-Agent": "portfolio-admin",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    cache: "no-store",
  });
  if (!response.ok) {
    throw new GitHubError(response.status, path, (await response.text()).slice(0, 300));
  }
  return response.json();
}

/** The vault as it is in one commit. Paths are relative to the vault folder. */
export interface VaultTree {
  commit: string;
  tree: string;
  /** Path to blob sha. */
  files: Map<string, string>;
}

export async function readTree(token: string): Promise<VaultTree> {
  const ref = await github<{ object: { sha: string } }>(
    token,
    `/repos/${REPO}/git/ref/heads/${BRANCH}`
  );
  const commit = ref.object.sha;
  const [{ tree }, listing] = await Promise.all([
    github<{ tree: { sha: string } }>(token, `/repos/${REPO}/git/commits/${commit}`),
    github<{ tree: { path: string; type: string; sha: string }[]; truncated: boolean }>(
      token,
      `/repos/${REPO}/git/trees/${commit}?recursive=1`
    ),
  ]);
  if (listing.truncated) throw new Error("The repository is too large to list");

  const prefix = `${VAULT}/`;
  return {
    commit,
    tree: tree.sha,
    files: new Map(
      listing.tree
        .filter((entry) => entry.type === "blob" && entry.path.startsWith(prefix))
        .map((entry) => [entry.path.slice(prefix.length), entry.sha])
    ),
  };
}

export async function readText(token: string, sha: string): Promise<string> {
  const blob = await github<{ content: string }>(token, `/repos/${REPO}/git/blobs/${sha}`);
  return Buffer.from(blob.content, "base64").toString("utf8");
}

export interface Change {
  /** Relative to the vault folder. */
  path: string;
  /** Text, file bytes, or null to delete the file. */
  content: string | Buffer | null;
}

/** Saves all changes as one commit, so that a note never goes live without its image. */
export async function commit(
  token: string,
  base: VaultTree,
  message: string,
  changes: Change[]
) {
  const tree = await Promise.all(
    changes.map(async ({ path, content }) => {
      const entry = { path: `${VAULT}/${path}`, mode: "100644", type: "blob" };
      if (content === null) return { ...entry, sha: null };
      if (typeof content === "string") return { ...entry, content };
      const blob = await github<{ sha: string }>(token, `/repos/${REPO}/git/blobs`, {
        method: "POST",
        body: { content: content.toString("base64"), encoding: "base64" },
      });
      return { ...entry, sha: blob.sha };
    })
  );
  const newTree = await github<{ sha: string }>(token, `/repos/${REPO}/git/trees`, {
    method: "POST",
    body: { base_tree: base.tree, tree },
  });
  const newCommit = await github<{ sha: string }>(token, `/repos/${REPO}/git/commits`, {
    method: "POST",
    body: {
      message,
      tree: newTree.sha,
      parents: [base.commit],
      // The no-reply address keeps the real one out of the public history.
      author: {
        name: ADMIN_LOGIN,
        email: `${ADMIN_USER_ID}+${ADMIN_LOGIN}@users.noreply.github.com`,
      },
    },
  });
  // Without `force`, GitHub refuses this when the branch moved in the meantime.
  await github(token, `/repos/${REPO}/git/refs/heads/${BRANCH}`, {
    method: "PATCH",
    body: { sha: newCommit.sha, force: false },
  });
}

/** How many commits changed the vault since the given time, up to `max`. */
export async function countRecentCommits(token: string, since: Date, max: number) {
  const query = new URLSearchParams({
    sha: BRANCH,
    path: VAULT,
    since: since.toISOString(),
    per_page: String(max),
  });
  const commits = await github<unknown[]>(token, `/repos/${REPO}/commits?${query}`);
  return commits.length;
}

export interface PublishRun {
  status: string;
  conclusion: string | null;
  html_url: string;
  updated_at: string;
}

/** The latest run of the workflow that publishes the vault. */
export async function latestPublishRun(token: string): Promise<PublishRun | null> {
  try {
    const { workflow_runs } = await github<{ workflow_runs: PublishRun[] }>(
      token,
      `/repos/${REPO}/actions/workflows/${WORKFLOW}/runs?branch=${BRANCH}&per_page=1`
    );
    return workflow_runs[0] ?? null;
  } catch (error) {
    // The status is only a convenience, so the dashboard works without it.
    console.warn(error);
    return null;
  }
}
