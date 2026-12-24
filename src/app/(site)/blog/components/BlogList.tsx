"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import BlurFade from "@/components/magicui/blur-fade";
import { BlogMetadata } from "@/data/blog";

const BLUR_FADE_DELAY = 0.04;

interface Post {
  slug: string;
  metadata: BlogMetadata;
}

interface BlogListProps {
  posts: Post[];
}

function HighlightMatch({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>;

  const parts = text.split(new RegExp(`(${query})`, "gi"));
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === query.toLowerCase() ? (
          <mark key={i} className="bg-yellow-200 text-black rounded px-0.5">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

export default function BlogList({ posts }: BlogListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<
    "date-desc" | "date-asc" | "alpha-asc" | "alpha-desc"
  >("date-desc");
  const [visibleCount, setVisibleCount] = useState(5);

  useEffect(() => {
    setVisibleCount(5);
  }, [searchQuery, selectedTags, sortBy]);

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + 5);
  };

  // Extract all unique tags
  const allTags = useMemo(() => {
    const tags = new Set<string>();
    posts.forEach((post) => {
      post.metadata.tags?.forEach((tag) => tags.add(tag));
    });
    return Array.from(tags).sort();
  }, [posts]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const filteredAndSortedPosts = useMemo(() => {
    let result = posts;

    // Filter by Search Query
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (post) =>
          post.metadata.title.toLowerCase().includes(q) ||
          post.metadata.summary.toLowerCase().includes(q) ||
          post.metadata.tags?.some((t) => t.toLowerCase().includes(q)),
      );
    }

    // Filter by Tags
    if (selectedTags.length > 0) {
      result = result.filter((post) =>
        selectedTags.some((tag) => post.metadata.tags?.includes(tag)),
      );
    }

    // Sort
    result = [...result].sort((a, b) => {
      switch (sortBy) {
        case "date-desc":
          return (
            new Date(b.metadata.publishedAt).getTime() -
            new Date(a.metadata.publishedAt).getTime()
          );
        case "date-asc":
          return (
            new Date(a.metadata.publishedAt).getTime() -
            new Date(b.metadata.publishedAt).getTime()
          );
        case "alpha-asc":
          return a.metadata.title.localeCompare(b.metadata.title);
        case "alpha-desc":
          return b.metadata.title.localeCompare(a.metadata.title);
        default:
          return 0;
      }
    });

    return result;
  }, [posts, searchQuery, selectedTags, sortBy]);

  return (
    <div className="flex flex-col md:flex-row gap-8">
      {/* Sidebar for Filters & Sorting */}
      <aside className="w-full md:w-64 shrink-0 space-y-6">
        <div>
          <h2 className="font-medium text-lg mb-3 tracking-tight">Search</h2>
          <input
            aria-label="Search articles or tags"
            type="text"
            placeholder="Search articles or tags..."
            className="w-full px-3 py-2 border rounded-md bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-zinc-800 focus:border-zinc-800 dark:focus:ring-zinc-200 dark:focus:border-zinc-200 text-foreground"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div>
          <h2 className="font-medium text-lg mb-3 tracking-tight">Sort By</h2>
          <select
            aria-label="Sort articles"
            className="w-full px-3 py-2 border rounded-md bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-zinc-800 focus:border-zinc-800 dark:focus:ring-zinc-200 dark:focus:border-zinc-200 appearance-none text-foreground"
            value={sortBy}
            onChange={(e) =>
              setSortBy(
                e.target.value as
                  | "date-desc"
                  | "date-asc"
                  | "alpha-asc"
                  | "alpha-desc",
              )
            }
          >
            <option value="date-desc">Latest</option>
            <option value="date-asc">Oldest</option>
            <option value="alpha-asc">Title (A-Z)</option>
            <option value="alpha-desc">Title (Z-A)</option>
          </select>
        </div>

        <div>
          <h2 className="font-medium text-lg mb-3 tracking-tight">Tags</h2>
          <div className="flex flex-wrap gap-2">
            {allTags.map((tag) => {
              const isSelected = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={`px-3 py-1 text-xs rounded-full border transition-colors ${
                    isSelected
                      ? "bg-foreground text-background border-foreground"
                      : "hover:bg-muted text-foreground"
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1">
        {filteredAndSortedPosts.length === 0 ? (
          <p className="text-muted-foreground">
            No posts found matching your criteria.
          </p>
        ) : (
          filteredAndSortedPosts.slice(0, visibleCount).map((post, id) => (
            <BlurFade delay={BLUR_FADE_DELAY * 2 + id * 0.05} key={post.slug}>
              <Link
                className="flex flex-col space-y-2 mb-6 p-4 rounded-lg hover:bg-muted/50 transition-colors border border-transparent hover:border-border -mx-4"
                href={`/blog/${post.slug}`}
              >
                <div className="w-full flex flex-col">
                  <h3 className="font-medium tracking-tight text-lg">
                    <HighlightMatch
                      text={post.metadata.title}
                      query={searchQuery}
                    />
                  </h3>
                  <p className="text-sm text-muted-foreground mb-2 mt-1">
                    {post.metadata.publishedAt}
                  </p>
                  <p className="text-sm text-foreground/80">
                    <HighlightMatch
                      text={post.metadata.summary}
                      query={searchQuery}
                    />
                  </p>
                  {post.metadata.tags && post.metadata.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {post.metadata.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded"
                        >
                          <HighlightMatch text={tag} query={searchQuery} />
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </Link>
            </BlurFade>
          ))
        )}

        {filteredAndSortedPosts.length > visibleCount && (
          <div className="text-center mt-8">
            <button
              onClick={handleLoadMore}
              className="rounded-xl bg-foreground px-4 py-1 text-background transition"
            >
              Load More
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
