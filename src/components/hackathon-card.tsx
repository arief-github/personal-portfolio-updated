import React from "react";
import { Icons } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import Image from "next/image";

interface Props {
  title: string;
  description: string;
  dates: string;
  location: string;
  image?: string;
  links?: readonly {
    title: string;
    href: string;
  }[];
}

export const HackathonCard = React.memo(function HackathonCard({
  title,
  description,
  dates,
  location,
  image,
  links,
}: Props) {
  return (
    <li className="relative ml-10 py-4">
      <div className="absolute -left-16 top-2 flex items-center justify-center bg-white rounded-full">
        <div className="border size-12 m-auto rounded-full overflow-hidden bg-muted flex items-center justify-center">
          {image ? (
            <Image
              src={image}
              alt={title}
              width={48}
              height={48}
              loading="lazy"
              className="object-contain w-full h-full"
            />
          ) : (
            <span className="text-sm font-medium">{title[0]}</span>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col justify-start gap-1">
        {dates && (
          <time className="text-xs text-muted-foreground">{dates}</time>
        )}
        <h2 className="font-semibold leading-none">{title}</h2>
        {location && (
          <p className="text-sm text-muted-foreground">{location}</p>
        )}
        {description && (
          <span className="prose dark:prose-invert text-sm text-muted-foreground">
            {description}
          </span>
        )}
      </div>
      {links && links.length > 0 && (
        <div className="mt-2 flex flex-row flex-wrap items-start gap-2">
          {links?.map((link, idx) => (
            <Link href={link.href} key={idx}>
              <Badge title={link.title} className="flex gap-2">
                <Icons.globe className="h-4 w-4" />
                {link.title}
              </Badge>
            </Link>
          ))}
        </div>
      )}
    </li>
  );
});
