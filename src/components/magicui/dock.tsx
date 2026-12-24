"use client";

import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import React, { useCallback, useEffect, useRef } from "react";

export interface DockProps extends VariantProps<typeof dockVariants> {
  className?: string;
  magnification?: number;
  distance?: number;
  children: React.ReactNode;
}

const DEFAULT_MAGNIFICATION = 60;
const DEFAULT_DISTANCE = 140;
const BASE_SIZE = 40;

const dockVariants = cva(
  "mx-auto w-max h-full p-2 flex items-end rounded-full border"
);

/**
 * Pointer-driven magnification without framer-motion.
 *
 * Icon centres are measured once on mount and on resize rather than per frame:
 * the dock is `position: fixed`, so scrolling cannot move it, and measuring
 * while an icon is already magnified would feed its own output back in. During
 * a pointer move we therefore only do arithmetic plus a CSS variable write, and
 * the easing is left to a CSS transition.
 */
const Dock = React.forwardRef<HTMLDivElement, DockProps>(
  (
    {
      className,
      children,
      magnification = DEFAULT_MAGNIFICATION,
      distance = DEFAULT_DISTANCE,
      ...props
    },
    forwardedRef
  ) => {
    const rootRef = useRef<HTMLDivElement | null>(null);
    const iconsRef = useRef<{ el: HTMLElement; center: number }[]>([]);
    const frameRef = useRef<number | null>(null);

    const measure = useCallback(() => {
      const root = rootRef.current;
      if (!root) return;
      iconsRef.current = Array.from(
        root.querySelectorAll<HTMLElement>("[data-dock-icon]")
      ).map((el) => {
        const rect = el.getBoundingClientRect();
        return { el, center: rect.left + rect.width / 2 };
      });
    }, []);

    useEffect(() => {
      measure();
      window.addEventListener("resize", measure);
      return () => {
        window.removeEventListener("resize", measure);
        if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      };
    }, [measure]);

    const paint = useCallback(
      (mouseX: number) => {
        for (const { el, center } of iconsRef.current) {
          const proximity = Math.max(
            0,
            1 - Math.abs(mouseX - center) / distance
          );
          const size = BASE_SIZE + (magnification - BASE_SIZE) * proximity;
          el.style.setProperty("--dock-icon-size", `${size}px`);
        }
      },
      [distance, magnification]
    );

    const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
      const mouseX = event.clientX;
      if (frameRef.current !== null) return;
      frameRef.current = requestAnimationFrame(() => {
        frameRef.current = null;
        paint(mouseX);
      });
    };

    const handlePointerLeave = () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
      for (const { el } of iconsRef.current) {
        el.style.setProperty("--dock-icon-size", `${BASE_SIZE}px`);
      }
    };

    const setRefs = (node: HTMLDivElement | null) => {
      rootRef.current = node;
      if (typeof forwardedRef === "function") {
        forwardedRef(node);
      } else if (forwardedRef) {
        forwardedRef.current = node;
      }
    };

    return (
      <div
        ref={setRefs}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        {...props}
        className={cn(dockVariants({ className }))}
      >
        {children}
      </div>
    );
  }
);

Dock.displayName = "Dock";

export interface DockIconProps {
  className?: string;
  children?: React.ReactNode;
}

const DockIcon = ({ className, children, ...props }: DockIconProps) => {
  return (
    <div
      data-dock-icon=""
      style={{ width: `var(--dock-icon-size, ${BASE_SIZE}px)` }}
      className={cn(
        "flex aspect-square cursor-pointer items-center justify-center rounded-full transition-[width] duration-150 ease-out motion-reduce:transition-none",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

DockIcon.displayName = "DockIcon";

export { Dock, DockIcon, dockVariants };
