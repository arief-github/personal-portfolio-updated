import "server-only";
import { unstable_cache } from "next/cache";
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

/** Without a limit, a page waits for minutes when a connection goes silent. */
const READ_TIMEOUT_MS = 6000;
/** Longer, because photos are sent along. */
const WRITE_TIMEOUT_MS = 20_000;

export async function github<T>(
  token: string,
  path: string,
  init: { method?: string; body?: unknown } = {}
): Promise<T> {
  if (init.method) return request(token, path, init, WRITE_TIMEOUT_MS);
  try {
    return await request(token, path, init, READ_TIMEOUT_MS);
  } catch (error) {
    // Reading again is harmless. A write may have worked, even without an answer.
    if (error instanceof GitHubError) throw error;
    console.warn(`GitHub did not answer on ${path}, trying again:`, error);
    return request(token, path, init, READ_TIMEOUT_MS);
  }
}

async function request<T>(
  token: string,
  path: string,
  init: { method?: string; body?: unknown },
  timeout: number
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
    signal: AbortSignal.timeout(timeout),
  });
  if (!response.ok) {
    throw new GitHubError(response.status, path, (await response.text()).slice(0, 300));
  }
  return response.json();
}

/** Files of the vault. Paths are relative to the vault folder. */
export interface VaultTree {
  /** Path to blob sha. */
  files: Map<string, string>;
}

/** The vault in one exact commit, which a new commit can build on. */
export interface VaultHead extends VaultTree {
  commit: string;
  tree: string;
}

interface Listing {
  sha: string;
  tree: { path: string; type: string; sha: string }[];
  truncated: boolean;
}

function listFiles(token: string, ref: string) {
  return github<Listing>(token, `/repos/${REPO}/git/trees/${ref}?recursive=1`);
}

function toFiles(listing: Listing) {
  if (listing.truncated) throw new Error("The repository is too large to list");
  const prefix = `${VAULT}/`;
  return new Map(
    listing.tree
      .filter((entry) => entry.type === "blob" && entry.path.startsWith(prefix))
      .map((entry) => [entry.path.slice(prefix.length), entry.sha])
  );
}

/** For showing the vault: a single request. */
export async function readTree(token: string): Promise<VaultTree> {
  return { files: toFiles(await listFiles(token, BRANCH)) };
}

/** For changing the vault: also says which commit the files belong to. */
export async function readHead(token: string): Promise<VaultHead> {
  const [branch, latest] = await Promise.all([
    github<{ commit: { sha: string; commit: { tree: { sha: string } } } }>(
      token,
      `/repos/${REPO}/branches/${BRANCH}`
    ),
    listFiles(token, BRANCH),
  ]);
  const commit = branch.commit.sha;
  const tree = branch.commit.commit.tree.sha;
  // The branch can move between the two answers. Building on a mix of both
  // would undo the other change, so then the files are listed again.
  const listing = [commit, tree].includes(latest.sha) ? latest : await listFiles(token, tree);
  return { commit, tree, files: toFiles(listing) };
}

/** Texts this server instance has read before. */
const texts = new Map<string, string>();

/**
 * Text of one version of a file. A sha always stands for the same content, so
 * it is fetched once and then kept, also for other instances.
 */
export async function readText(token: string, sha: string): Promise<string> {
  const known = texts.get(sha);
  if (known !== undefined) return known;
  const read = unstable_cache(
    async () => {
      const blob = await github<{ content: string }>(token, `/repos/${REPO}/git/blobs/${sha}`);
      return Buffer.from(blob.content, "base64").toString("utf8");
    },
    ["vault-text", sha],
    { revalidate: false }
  );
  const text = await read();
  texts.set(sha, text);
  return text;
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
  base: VaultHead,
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
