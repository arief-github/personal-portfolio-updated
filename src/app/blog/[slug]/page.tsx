import { getBlogPostsMetadata, getPost, getPostMetadata } from "@/data/blog";
import { getPortfolio } from "@/data/portfolio";
import { formatDate } from "@/lib/utils";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import MermaidDiagrams from "../components/MermaidDiagrams";
import SuggestedReads from "../components/SuggestedReads";

export async function generateStaticParams() {
  const posts = await getBlogPostsMetadata();
  return posts.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: {
    slug: string;
  };
}): Promise<Metadata | undefined> {
  // Metadata never needs the rendered body.
  const [post, { profile }] = await Promise.all([
    getPostMetadata(params.slug),
    getPortfolio(),
  ]);
  if (!post) return undefined;

  const {
    title,
    publishedAt: publishedTime,
    summary: description,
    image,
  } = post.metadata;
  const ogImage = image
    ? `${profile.url}${image}`
    : `${profile.url}/og?title=${title}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      publishedTime,
      url: `${profile.url}/blog/${post.slug}`,
      images: [
        {
          url: ogImage,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function Blog({
  params,
}: {
  params: {
    slug: string;
  };
}) {
  const [post, { profile }] = await Promise.all([
    getPost(params.slug),
    getPortfolio(),
  ]);

  if (!post) {
    notFound();
  }

  return (
    <section id="blog">
      <Link 
        href="/blog" 
        className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to blog
      </Link>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.metadata.title,
            datePublished: post.metadata.publishedAt,
            dateModified: post.metadata.publishedAt,
            description: post.metadata.summary,
            image: post.metadata.image
              ? `${profile.url}${post.metadata.image}`
              : `${profile.url}/og?title=${post.metadata.title}`,
            url: `${profile.url}/blog/${post.slug}`,
            author: {
              "@type": "Person",
              name: profile.name,
            },
          }),
        }}
      />
      <h1 className="title font-medium text-2xl tracking-tighter max-w-[650px]">
        {post.metadata.title}
      </h1>
      <div className="flex justify-between items-center mt-2 mb-8 text-sm max-w-[650px]">
        <Suspense fallback={<p className="h-5" />}>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            {formatDate(post.metadata.publishedAt)} {post.metadata.author}
          </p>
        </Suspense>
      </div>
      <article
        className="prose dark:prose-invert"
        dangerouslySetInnerHTML={{ __html: post.source }}
      ></article>
      {post.source.includes('<pre class="mermaid">') && <MermaidDiagrams />}
      <SuggestedReads currentSlug={params.slug} />
    </section>
  );
}
