import "server-only";
import { redirect } from "next/navigation";
import type { Collection, Field, FormValues, VaultImage } from "./collections";
import { BRANCH, REPO, VAULT } from "./config";
import { GitHubError, readText, readTree, type VaultTree } from "./github";
import { parseNote, textOf, type Note } from "./notes";
import { requireSession } from "./session";

export async function readNote(token: string, vault: VaultTree, path: string): Promise<Note | null> {
  const sha = vault.files.get(path);
  return sha ? parseNote(path, sha, await readText(token, sha)) : null;
}

export function inCollection(collection: Collection, path: string) {
  return path.startsWith(`${collection.folder}/`) && path.endsWith(".md");
}

/** Notes in the order the site shows them, plus the paths that could not be read. */
export async function readCollection(token: string, vault: VaultTree, collection: Collection) {
  const broken: string[] = [];
  const paths = Array.from(vault.files.keys()).filter((path) => inCollection(collection, path));
  const notes = await Promise.all(
    paths.map(async (path) => {
      const source = await readText(token, vault.files.get(path)!);
      try {
        return parseNote(path, vault.files.get(path)!, source);
      } catch {
        broken.push(path);
        return null;
      }
    })
  );
  const order = (note: Note) => Number(note.data.order ?? Infinity);
  return {
    broken,
    notes: notes
      .filter((note): note is Note => note?.data.type === collection.type)
      // Two notes without an order give NaN, which falls through to the path.
      .sort((a, b) => order(a) - order(b) || a.path.localeCompare(b.path)),
  };
}

export function isPublished(note: Note) {
  return note.data.publish === true || note.data.publish === "true";
}

export function titleOf(note: Note) {
  return textOf(note.data.title) || note.path.split("/").pop()!.replace(/\.md$/, "");
}

export function formValues(fields: Field[], note: Note): FormValues {
  const values = fields.map(({ name, type }) => {
    const value = note.data[name];
    if (name === "title") return [name, titleOf(note)];
    if (type === "list") return [name, Array.isArray(value) ? value.map(textOf).join(", ") : ""];
    return [name, textOf(value)];
  });
  return { ...Object.fromEntries(values), body: note.body };
}

const RAW_URL = `https://raw.githubusercontent.com/${REPO}/${BRANCH}/${VAULT}`;
export const IMAGE_PATTERN = /^assets\/.+\.(avif|gif|jpe?g|png|svg|webp)$/i;

export function listImages(vault: VaultTree): VaultImage[] {
  return Array.from(vault.files.keys())
    .filter((path) => IMAGE_PATTERN.test(path))
    .sort()
    .map((path) => toImage(vault, path));
}

function toImage(vault: VaultTree, path: string): VaultImage {
  // The sha gives a replaced image a new address, so its old preview is not reused.
  const version = vault.files.get(path)?.slice(0, 12);
  return { path, url: `${RAW_URL}/${encodeURI(path)}?v=${version}` };
}

export function noteUrl(path: string) {
  return `https://github.com/${REPO}/blob/${BRANCH}/${VAULT}/${path.split("/").map(encodeURIComponent).join("/")}`;
}

/** For pages: the signed-in user's token and the vault as it is now. */
export async function openVault() {
  const { token } = requireSession();
  try {
    return { token, vault: await readTree(token) };
  } catch (error) {
    // The user revoked the app or the token on GitHub.
    if (error instanceof GitHubError && error.status === 401) redirect("/admin/login");
    throw error;
  }
}
