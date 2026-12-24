import { Icons } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ProjectVideo } from "@/components/project-video";
import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import Markdown from "react-markdown";

interface Props {
  title: string;
  href?: string;
  description: string;
  dates: string;
  tags: readonly string[];
  link?: string;
  image?: string;
  video?: string;
  poster?: string;
  links?: readonly {
    icon: "globe" | "github";
    type: string;
    href: string;
  }[];
  className?: string;
}

/**
 * Server component: `react-markdown` runs at build time and only its HTML
 * output reaches the browser. Rendering it on the client pulled the whole
 * remark/micromark stack (~135 kB) into the homepage bundle to format a couple
 * of short sentences.
 */
export function ProjectCard({
  title,
  href,
  description,
  dates,
  tags,
  link,
  image,
  video,
  poster,
  links,
  className,
}: Props) {
  return (
    <Card
      className={
        "flex flex-col overflow-hidden border hover:shadow-lg transition-all duration-300 ease-out h-full"
      }
    >
      {video && <ProjectVideo src={video} poster={poster} title={title} />}
      {image && (
        <Link
          href={href || "#"}
          className={cn("block cursor-pointer", className)}
        >
          <Image
            src={image}
            alt={title}
            width={500}
            height={300}
            // Two-up grid inside a max-w-2xl body: ~320px per card on desktop.
            sizes="(min-width: 640px) 320px, 92vw"
            loading="lazy"
            className="h-40 w-full overflow-hidden object-cover object-top"
          />
        </Link>
      )}
      <CardHeader className="px-2">
        <div className="space-y-1">
          <CardTitle className="mt-1 text-base">
            <Link href={href || "#"} className="hover:underline">
              {title}
            </Link>
          </CardTitle>
          <time className="font-sans text-xs">{dates}</time>
          <div className="hidden font-sans text-xs underline print:visible">
            {link?.replace("https://", "").replace("www.", "").replace("/", "")}
          </div>
          <Markdown className="prose max-w-full text-pretty font-sans text-xs text-muted-foreground dark:prose-invert">
            {description}
          </Markdown>
        </div>
      </CardHeader>
      <CardContent className="mt-auto flex flex-col px-2">
        {tags && tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {tags?.map((tag) => (
              <Badge
                className="px-1 py-0 text-[10px]"
                variant="secondary"
                key={tag}
              >
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
      <CardFooter className="px-2 pb-2">
        {links && links.length > 0 && (
          <div className="flex flex-row flex-wrap items-start gap-1">
            {links?.map((link, idx) => {
              const Icon = Icons[link.icon];
              return (
                <Link href={link?.href} key={idx} target="_blank">
                  <Badge key={idx} className="flex gap-2 px-2 py-1 text-[10px]">
                    <Icon className="size-3" />
                    {link.type}
                  </Badge>
                </Link>
              );
            })}
          </div>
        )}
      </CardFooter>
    </Card>
  );
}
