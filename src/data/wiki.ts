import type { Element, ElementContent, Root } from "hast";
import rehypeParse from "rehype-parse";
import rehypeStringify from "rehype-stringify";
import { unified } from "unified";
import { SKIP, visit } from "unist-util-visit";
import { fetchWithRetry } from "@/lib/fetch-with-retry";
import type { Post, PostSummary } from "./blog";

/**
 * Blog articles come from the published Quartz site. Quartz already emits a
 * JSON index of every note, `static/contentIndex.json`, so no change to the
 * wiki repository is needed. That index has no dates or formatted body: dates
 * come from `sitemap.xml` and the body from the article element of the page.
 */
export const WIKI_URL = (
  process.env.WIKI_URL || "https://arief-github.github.io/programming-wiki-site"
).replace(/\/$/, "");

/** How long a page may serve old content before Next.js checks for new content. */
const REVALIDATE_SECONDS = 600;

interface ContentIndexEntry {
  title: string;
  tags: string[];
  /** Plain text of the note, HTML-escaped by Quartz. */
  content: string;
}

interface WikiPost extends PostSummary {
  /** Path of the note on the Quartz site, e.g. `Notes/Python---Slugify`. */
  wikiSlug: string;
}

/** Throws on failure so Next.js keeps serving the last good page. */
async function fetchWiki(path: string): Promise<Response> {
  const url = `${WIKI_URL}/${encodeURI(path)}`;
  const response = await fetchWithRetry(url, { next: { revalidate: REVALIDATE_SECONDS } });
  if (!response.ok) throw new Error(`${url} responded ${response.status}`);
  return response;
}

/** Maps of Content and folder pages only list other notes, so they are not articles. */
function isArticle(slug: string) {
  return slug !== "index" && !slug.startsWith("MOCs/") && !slug.endsWith("/index");
}

function toBlogSlug(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function unescapeHtml(text: string) {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&amp;/g, "&");
}

/**
 * Notes open with a heading followed by a short paragraph, so that paragraph is
 * the summary. When something else comes first (a callout, code or a table),
 * the first line that reads as a sentence is used.
 */
function summarize(content: string) {
  const lines = unescapeHtml(content)
    .split("\n")
    .map((text) => text.trim());
  const line =
    lines[1]?.length >= 30
      ? lines[1]
      : lines.find((text) => text.length >= 30 && /[.!?]$/.test(text));
  if (!line) return "";
  return line.length > 200 ? `${line.slice(0, 200).replace(/\s+\S*$/, "")}…` : line;
}

function parseSitemapDates(xml: string) {
  return Array.from(
    xml.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>(\d{4}-\d{2}-\d{2})/g),
    ([, loc, date]) => ({ loc: decodeURI(loc), date })
  );
}

export async function getWikiPosts(): Promise<WikiPost[]> {
  const [index, sitemap] = await Promise.all([
    fetchWiki("static/contentIndex.json").then(
      (response) => response.json() as Promise<Record<string, ContentIndexEntry>>
    ),
    fetchWiki("sitemap.xml").then((response) => response.text()),
  ]);
  const dates = parseSitemapDates(sitemap);
  const usedSlugs = new Set<string>();

  return Object.entries(index)
    .filter(([wikiSlug]) => isArticle(wikiSlug))
    .map(([wikiSlug, note]) => {
      // The file name is enough unless two folders hold a note of that name.
      let slug = toBlogSlug(wikiSlug.split("/").pop()!);
      if (usedSlugs.has(slug)) slug = toBlogSlug(wikiSlug);
      usedSlugs.add(slug);

      // The shortest match is the note itself: another note's URL can end the
      // same way only when it sits in a deeper folder.
      const date = dates
        .filter(({ loc }) => loc.endsWith(`/${wikiSlug}`))
        .sort((a, b) => a.loc.length - b.loc.length)[0]?.date;

      return {
        slug,
        wikiSlug,
        metadata: {
          title: unescapeHtml(note.title),
          publishedAt: date ?? "",
          summary: summarize(note.content),
          tags: note.tags,
        },
      };
    });
}

function hasClass(node: Element, name: string) {
  const classes = node.properties.className;
  return Array.isArray(classes) && classes.includes(name);
}

function textOf(node: ElementContent): string {
  if (node.type === "text") return node.value;
  return node.type === "element" ? node.children.map(textOf).join("") : "";
}

/** Takes the article out of a Quartz page and drops the parts Quartz's own scripts need. */
function extractArticle(html: string, pageUrl: string, posts: WikiPost[]): string {
  const tree = unified().use(rehypeParse).parse(html) as Root;
  let article: Element | undefined;
  visit(tree, "element", (node) => {
    if (node.tagName === "article") {
      article = node;
      return false;
    }
  });
  if (!article) throw new Error(`No <article> found in ${pageUrl}`);

  const blogSlugs = new Map(posts.map((post) => [post.wikiSlug, post.slug]));
  const resolve = (value: string) => {
    const url = new URL(value, pageUrl);
    if (!url.href.startsWith(`${WIKI_URL}/`)) return url.href;
    const wikiSlug = decodeURI(url.href.slice(WIKI_URL.length + 1).split(/[?#]/)[0]);
    const slug = blogSlugs.get(wikiSlug);
    return slug ? `/blog/${slug}${url.hash}` : url.href;
  };

  visit(article, "element", (node, index, parent) => {
    const { properties } = node;
    const isChrome =
      ["script", "button", "svg"].includes(node.tagName) || properties.role === "anchor";
    if (isChrome && parent && index !== undefined) {
      parent.children.splice(index, 1);
      return [SKIP, index];
    }

    if (node.tagName === "pre") {
      const diagram = node.children.find(
        (child): child is Element => child.type === "element" && hasClass(child, "mermaid")
      );
      if (diagram) {
        node.properties = { className: ["mermaid"] };
        node.children = [{ type: "text", value: textOf(diagram) }];
        return SKIP;
      }
    }

    if (typeof properties.href === "string" && !properties.href.startsWith("#")) {
      properties.href = resolve(properties.href);
    }
    if (typeof properties.src === "string") properties.src = resolve(properties.src);
  });

  return unified()
    .use(rehypeStringify)
    .stringify({ type: "root", children: article.children });
}

export async function getWikiPost(post: WikiPost, posts: WikiPost[]): Promise<Post> {
  const response = await fetchWiki(post.wikiSlug);
  const pageUrl = `${WIKI_URL}/${encodeURI(post.wikiSlug)}`;
  return {
    slug: post.slug,
    metadata: post.metadata,
    source: extractArticle(await response.text(), pageUrl, posts),
  };
}
