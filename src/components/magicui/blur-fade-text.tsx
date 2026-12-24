import { cn } from "@/lib/utils";
import type { CSSProperties } from "react";

interface BlurFadeTextProps {
  text: string;
  as?: "h1" | "p" | "span";
  className?: string;
  duration?: number;
  characterDelay?: number;
  delay?: number;
  yOffset?: number;
  animateByCharacter?: boolean;
}

const fadeVars = (
  delay: number,
  duration: number,
  yOffset: number
): CSSProperties =>
  ({
    "--bf-duration": `${duration}s`,
    "--bf-delay": `${delay}s`,
    "--bf-y-from": `${yOffset}px`,
    "--bf-y-to": `${-yOffset}px`,
    "--bf-blur": "8px",
  }) as CSSProperties;

/**
 * Server component. This renders the hero copy, which is the LCP candidate, so
 * it must not depend on framer-motion: a JS-driven fade cannot start until the
 * bundle has downloaded and hydrated, and an element at opacity 0 does not
 * count as painted for LCP.
 */
const BlurFadeText = ({
  text,
  as: Tag = "span",
  className,
  duration = 0.4,
  characterDelay = 0.03,
  delay = 0,
  yOffset = 8,
  animateByCharacter = false,
}: BlurFadeTextProps) => {
  if (animateByCharacter) {
    return (
      <div className="flex">
        {Array.from(text).map((char, i) => (
          <span
            key={i}
            className={cn("blur-fade inline-block", className)}
            style={{
              ...fadeVars(delay + i * characterDelay, duration, yOffset),
              width: char.trim() === "" ? "0.2em" : "auto",
            }}
          >
            {char}
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className="flex">
      <Tag
        className={cn("blur-fade blur-fade-visible inline-block", className)}
        style={fadeVars(delay, duration, yOffset)}
      >
        {text}
      </Tag>
    </div>
  );
};

export default BlurFadeText;
