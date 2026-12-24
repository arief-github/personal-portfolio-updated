import matter from "gray-matter";
import type { Photo } from "./collections";

/** Reading and writing the vault's Markdown. No network access in this file. */
export interface Note {
  path: string;
  sha: string;
  data: Record<string, unknown>;
  body: string;
}

export function parseNote(path: string, sha: string, source: string): Note {
  // Passing options keeps gray-matter from sharing one cached object.
  const { data, content } = matter(source, {});
  return { path, sha, data, body: content.trim() };
}

/** YAML turns dates such as 2024-01-15 into Date objects. */
function plain(value: unknown): unknown {
  return value instanceof Date ? value.toISOString().slice(0, 10) : value;
}

export function textOf(value: unknown): string {
  return value === undefined || value === null ? "" : String(plain(value)).trim();
}

/** Writes properties in the style the vault already uses. JSON values are valid YAML. */
export function stringifyNote(data: Record<string, unknown>, body: string): string {
  const lines = Object.entries(data).map(([key, value]) => {
    const name = /^[\w-]+$/.test(key) ? key : JSON.stringify(key);
    const json = Array.isArray(value)
      ? `[${value.map((item) => JSON.stringify(plain(item))).join(", ")}]`
      : JSON.stringify(plain(value));
    return `${name}: ${json}`;
  });
  return `---\n${lines.join("\n")}\n---\n\n${body.trim()}\n`;
}

/** Characters that Windows, Obsidian links or Quartz addresses cannot handle. */
export function noteFileName(title: string): string {
  return title
    .replace(/[\\/:*?"<>|#^[\]%]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^\.+|\.+$/g, "")
    .slice(0, 100)
    .trim();
}

// The same row format as in portfolio-content/scripts/build-json.mjs.
const PHOTO_ROW = /^\|\s*!\[\[([^\]|]+)\]\]\s*\|\s*([^|]*?)\s*\|\s*([^|]*?)\s*\|/;
const TABLE_HEAD = ["| Foto | Rasio | Alt |", "| --- | --- | --- |"];

export function parseGallery(body: string): Photo[] {
  return body.split("\n").flatMap((line) => {
    const match = line.match(PHOTO_ROW);
    return match ? [{ src: match[1], ratio: match[2], alt: match[3] }] : [];
  });
}

/** Replaces the photo rows and leaves the rest of the note alone. */
export function replaceGallery(body: string, photos: Photo[]): string {
  const rows = photos.map(({ src, ratio, alt }) => `| ![[${src}]] | ${ratio} | ${alt} |`);
  const lines = body.split("\n");
  const kept = lines.filter((line) => !PHOTO_ROW.test(line));
  const separator = kept.findIndex((line) => /^\|(\s*:?-+:?\s*\|){3,}\s*$/.test(line));
  if (separator === -1) return [...kept, "", ...TABLE_HEAD, ...rows].join("\n");
  return [...kept.slice(0, separator + 1), ...rows, ...kept.slice(separator + 1)].join("\n");
}
