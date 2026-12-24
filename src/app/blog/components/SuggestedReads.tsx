import Link from "next/link";
import BlurFade from "@/components/magicui/blur-fade";
import { getBlogPostsMetadata } from "@/data/blog";

export default async function SuggestedReads({ currentSlug }: { currentSlug: string }) {
  const allPosts = await getBlogPostsMetadata();
  const filteredPosts = allPosts.filter((post) => post.slug !== currentSlug);
  
  // Randomly shuffle and take 3
  const shuffled = [...filteredPosts].sort(() => 0.5 - Math.random());
  const suggestions = shuffled.slice(0, 3);

  if (suggestions.length === 0) return null;

  return (
    <div className="mt-16 pt-8 border-t border-border">
      <h2 className="text-xl font-medium tracking-tight mb-6">Suggested Reads</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 auto-rows-fr">
        {suggestions.map((post, index) => (
          <BlurFade key={post.slug} delay={0.04 * index}>
            <Link
              href={`/blog/${post.slug}`}
              className="flex flex-col space-y-2 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors border border-transparent hover:border-border h-full"
            >
              <h3 className="font-medium tracking-tight text-sm line-clamp-2">
                {post.metadata.title}
              </h3>
              <p className="text-xs text-muted-foreground mt-auto pt-2">
                {post.metadata.publishedAt}
              </p>
            </Link>
          </BlurFade>
        ))}
      </div>
    </div>
  );
}
