import { getPostMetadata } from "@/data/blog";
import { getPortfolio } from "@/data/portfolio";
import { OG_SIZE, renderOgImage } from "@/lib/og-image";
import { notFound } from "next/navigation";

export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: { slug: string } }) {
  const [post, { profile }] = await Promise.all([
    getPostMetadata(params.slug),
    getPortfolio(),
  ]);
  if (!post) notFound();

  return renderOgImage({
    title: post.metadata.title,
    subtitle: (post.metadata.tags ?? []).slice(0, 5).join("  ·  "),
    footer: `${profile.name}  ·  ${new URL(profile.url).host}`,
  });
}
