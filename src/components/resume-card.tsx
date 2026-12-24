"use client";

import { clsx } from "clsx";
import { ChevronRightIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";

interface ResumeCardProps {
  logoUrl: string;
  altText: string;
  title: string;
  subtitle?: string;
  href?: string;
  period: string;
  description?: string;
}

export const ResumeCard = React.memo(function ResumeCard({
  logoUrl,
  altText,
  title,
  subtitle,
  href,
  period,
  description,
}: ResumeCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement, MouseEvent>) => {
    if (description) {
      e.preventDefault();
      setIsExpanded(!isExpanded);
    }
  };

  return (
    <Link
      href={href || "#"}
      className="block cursor-pointer"
      onClick={handleClick}
    >
      <div className="flex rounded-lg bg-card text-card-foreground">
        <div className="flex-none">
          <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full border dark:bg-foreground">
            {logoUrl ? (
              <Image
                src={logoUrl}
                alt={altText}
                width={48}
                height={48}
                className="size-full object-contain"
              />
            ) : (
              altText[0]
            )}
          </div>
        </div>
        <div className="flex-grow ml-4 items-center flex-col group">
          <div className="flex flex-col">
            <div className="flex items-center justify-between gap-x-2 text-base">
              <h3 className="inline-flex items-center justify-center font-semibold leading-none text-xs sm:text-sm">
                {title}
                <ChevronRightIcon
                  className={clsx(
                    "size-4 translate-x-0 transform opacity-0 transition-all duration-300 ease-out group-hover:translate-x-1 group-hover:opacity-100",
                    isExpanded ? "rotate-90" : "rotate-0"
                  )}
                />
              </h3>
              <div className="text-xs sm:text-sm tabular-nums text-muted-foreground text-right">
                {period}
              </div>
            </div>
            {subtitle && <div className="font-sans text-xs">{subtitle}</div>}
          </div>
          {description && (
            // grid-rows 0fr -> 1fr animates to the content's natural height
            // without JS, replacing framer-motion's animated `height: auto`.
            <div
              className={clsx(
                "grid transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                isExpanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              )}
            >
              <div className="overflow-hidden mt-2 text-xs sm:text-sm">
                {description}
              </div>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
});
