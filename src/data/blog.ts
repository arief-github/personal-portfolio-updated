import fs from "fs/promises";
import matter from "gray-matter";
import path from "path";
import { cache } from "react";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { getWikiPost, getWikiPosts } from "./wiki";

const CONTENT_DIR = path.join(process.cwd(), "content");

export interface BlogMetadata {
  title: string;
  publishedAt: string;
  summary: string;
  author?: string;
  tags?: string[];
  [key: string]: unknown;
}

export interface PostSummary {
  slug: string;
  metadata: BlogMetadata;
}

export interface Post extends PostSummary {
  source: string;
}

/**
 * The processor is built once and frozen. Constructing it instantiates the
 * shiki highlighter behind rehype-pretty-code, which is by far the most
 * expensive part of the pipeline and does not need to be repeated per post.
 */
let processor: ReturnType<typeof buildProcessor> | undefined;

function buildProcessor() {
  return unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypePrettyCode, {
      // https://rehype-pretty.pages.dev/#usage
      theme: {
        light: "github-light",
        dark: "github-dark",
      },
      keepBackground: false,
    })
    .use(rehypeStringify)
    .freeze();
}

export async function markdownToHTML(markdown: string) {
  processor ??= buildProcessor();
  const file = await processor.process(markdown);
  return file.toString();
}

function normalizeTags(metadata: BlogMetadata): BlogMetadata {
  const { tags } = metadata;

  if (!tags) {
    metadata.tags = [];
  } else if (typeof tags === "string") {
    metadata.tags = (tags as string).split(",").map((tag) => tag.trim());
  } else if (Array.isArray(tags)) {
    metadata.tags = tags.map((tag) =>
      typeof tag === "string" ? tag.trim() : tag
    );
  }

  return metadata;
}

/*
 * A single slug is requested from several places per build — generateMetadata
 * and the page body at minimum — so both the frontmatter read and the HTML
 * render are memoised. Promises are cached rather than values so concurrent
 * callers share one parse.
 *
 * Caching is disabled outside production because the dev server keeps this
 * module alive across edits and would serve stale content.
 */
const CACHE_ENABLED = process.env.NODE_ENV === "production";
const sourceCache = new Map<string, Promise<ParsedSource>>();
const htmlCache = new Map<string, Promise<string>>();

interface ParsedSource {
  metadata: BlogMetadata;
  rawContent: string;
}

async function readSource(slug: string): Promise<ParsedSource> {
  const source = await fs.readFile(path.join(CONTENT_DIR, `${slug}.mdx`), "utf-8");
  const { content: rawContent, data } = matter(source);
  return { metadata: normalizeTags(data as BlogMetadata), rawContent };
}

function getSource(slug: string): Promise<ParsedSource> {
  if (!CACHE_ENABLED) return readSource(slug);

  let cached = sourceCache.get(slug);
  if (!cached) {
    cached = readSource(slug);
    sourceCache.set(slug, cached);
  }
  return cached;
}

async function getLocalPosts(): Promise<PostSummary[]> {
  const entries = await fs.readdir(CONTENT_DIR);
  return Promise.all(
    entries
      .filter((file) => path.extname(file) === ".mdx")
      .map(async (file) => {
        const slug = path.basename(file, ".mdx");
        return { slug, metadata: (await getSource(slug)).metadata };
      })
  );
}

/**
 * The wiki is the source of blog posts. A local `.mdx` post is listed only
 * until a note with the same title is published in the wiki, so posts can move
 * to the vault one at a time.
 */
const loadPosts = cache(async () => {
  const [wiki, local] = await Promise.all([getWikiPosts(), getLocalPosts()]);
  const taken = new Set(
    wiki.flatMap((post) => [post.slug, post.metadata.title.toLowerCase()])
  );
  return {
    wiki,
    local: local.filter(
      (post) =>
        !taken.has(post.slug) && !taken.has(post.metadata.title.toLowerCase())
    ),
  };
});

/** Everything except the rendered body. Use this for list and metadata paths. */
export async function getBlogPostsMetadata(): Promise<PostSummary[]> {
  const { wiki, local } = await loadPosts();
  return [...wiki, ...local].map(({ slug, metadata }) => ({ slug, metadata }));
}

export async function getPostMetadata(
  slug: string
): Promise<PostSummary | undefined> {
  return (await getBlogPostsMetadata()).find((post) => post.slug === slug);
}

/** Full post including rendered HTML. Only the article page needs this. */
export async function getPost(slug: string): Promise<Post | undefined> {
  const { wiki, local } = await loadPosts();

  const wikiPost = wiki.find((post) => post.slug === slug);
  if (wikiPost) return getWikiPost(wikiPost, wiki);

  if (!local.some((post) => post.slug === slug)) return undefined;

  const { metadata, rawContent } = await getSource(slug);
  let html = CACHE_ENABLED ? htmlCache.get(slug) : undefined;
  if (!html) {
    html = markdownToHTML(rawContent);
    if (CACHE_ENABLED) htmlCache.set(slug, html);
  }
  return { source: await html, metadata, slug };
}
