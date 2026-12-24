import { clsx } from "clsx";
import type { CSSProperties, ReactNode } from "react";

interface BlurFadeProps {
  children: ReactNode;
  className?: string;
  duration?: number;
  delay?: number;
  yOffset?: number;
  blur?: string;
  /** Moves without fading, so an LCP candidate counts as painted at once. */
  keepVisible?: boolean;
}

/**
 * Server component: the entrance animation is pure CSS (see `.blur-fade` in
 * globals.css), so it costs no client JS and starts at first paint instead of
 * after hydration.
 *
 * Previously this mounted a framer-motion tree plus an IntersectionObserver per
 * instance. The observer result was discarded on every call site (`inView`
 * defaulted to false, which made `isInView` unconditionally true), so the
 * on-screen behaviour is unchanged.
 *
 * Client components render this too, so it uses `clsx` rather than `cn`, which
 * would add tailwind-merge to their bundle.
 */
const BlurFade = ({
  children,
  className,
  duration = 0.4,
  delay = 0,
  yOffset = 6,
  blur = "6px",
  keepVisible = false,
}: BlurFadeProps) => {
  return (
    <div
      className={clsx("blur-fade", keepVisible && "blur-fade-visible", className)}
      style={
        {
          "--bf-duration": `${duration}s`,
          "--bf-delay": `${0.04 + delay}s`,
          "--bf-y-from": `${yOffset}px`,
          "--bf-y-to": `${-yOffset}px`,
          "--bf-blur": blur,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
};

export default BlurFade;
