import BlurFade from "@/components/magicui/blur-fade";
import { getBlogPostsMetadata } from "@/data/blog";
import BlogList from "./components/BlogList";

export const metadata = {
  title: "Blog",
  description: "My thoughts on software development, life, and more.",
};

const BLUR_FADE_DELAY = 0.04;

export default async function BlogPage() {
  const posts = await getBlogPostsMetadata();

  return (
    <section>
      <BlurFade delay={BLUR_FADE_DELAY}>
        <h1 className="font-medium text-2xl mb-8 tracking-tighter">My Tech Blog</h1>
      </BlurFade>
      <BlogList posts={posts} />
    </section>
  );
}
