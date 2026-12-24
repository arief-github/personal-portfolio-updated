"use client";

import { PlayIcon } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

interface ProjectVideoProps {
  src: string;
  poster?: string;
  title: string;
}

type NetworkInformation = {
  saveData?: boolean;
  effectiveType?: string;
};

/**
 * Autoplaying a card preview costs a decode + composite for the whole time it
 * is on screen. Only spend that budget where the device plausibly has it;
 * everywhere else the user opts in by pressing play.
 */
function canAutoplay() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return false;
  }
  if (!window.matchMedia("(min-width: 640px)").matches) {
    return false;
  }
  const connection = (
    navigator as Navigator & { connection?: NetworkInformation }
  ).connection;
  if (connection?.saveData) {
    return false;
  }
  if (connection?.effectiveType && connection.effectiveType !== "4g") {
    return false;
  }
  return true;
}

export function ProjectVideo({ src, poster, title }: ProjectVideoProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // The decision runs after mount so the server and the first client render
  // agree on the placeholder.
  useEffect(() => {
    if (isPlaying || !canAutoplay()) return;

    const element = containerRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsPlaying(true);
          observer.disconnect();
        }
      },
      { rootMargin: "100px" }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [isPlaying]);

  return (
    <div ref={containerRef} className="relative h-40 w-full bg-muted">
      {isPlaying ? (
        <video
          src={src}
          poster={poster || undefined}
          autoPlay
          loop
          muted
          playsInline
          preload="none"
          className="pointer-events-none mx-auto h-40 w-full object-cover object-top"
        />
      ) : (
        <button
          type="button"
          onClick={() => setIsPlaying(true)}
          aria-label={`Play ${title} preview`}
          className="group/video absolute inset-0 flex h-40 w-full items-center justify-center"
        >
          {poster && (
            <Image
              src={poster}
              alt=""
              fill
              sizes="(min-width: 640px) 320px, 92vw"
              loading="lazy"
              className="object-cover object-top"
            />
          )}
          <span className="relative flex size-10 items-center justify-center rounded-full bg-background/80 shadow-sm ring-1 ring-border transition-transform group-hover/video:scale-110">
            <PlayIcon className="size-4 translate-x-[1px] fill-foreground text-foreground" />
          </span>
        </button>
      )}
    </div>
  );
}
