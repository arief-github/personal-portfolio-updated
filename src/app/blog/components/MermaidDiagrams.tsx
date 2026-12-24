"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef } from "react";

/** Names a diagram after the heading it sits under. */
function diagramLabel(element: HTMLElement) {
  let node = element.previousElementSibling;
  while (node && !/^H[1-6]$/.test(node.tagName)) node = node.previousElementSibling;
  const heading = node?.textContent?.trim();
  return heading ? `Diagram: ${heading}` : "Diagram";
}

/**
 * Draws the mermaid diagrams of the current article. The library is large and
 * blocks the main thread while it draws, so a diagram below the first screen
 * waits until the reader starts to scroll. It is then drawn ahead of time, so
 * the change in height happens off screen. Until then, and when a diagram has a syntax error, its source text stays visible.
 */
export default function MermaidDiagrams() {
  const { resolvedTheme } = useTheme();
  const sources = useRef(new Map<HTMLElement, string>());

  useEffect(() => {
    if (!resolvedTheme) return;
    let cancelled = false;

    async function draw(element: HTMLElement) {
      const { default: mermaid } = await import("mermaid");
      if (cancelled) return;
      mermaid.initialize({
        startOnLoad: false,
        suppressErrorRendering: true,
        theme: resolvedTheme === "dark" ? "dark" : "neutral",
      });
      const source = sources.current.get(element) ?? element.textContent ?? "";
      sources.current.set(element, source);
      try {
        const id = `mermaid-${Math.random().toString(36).slice(2)}`;
        const { svg } = await mermaid.render(id, source);
        if (cancelled) return;
        element.innerHTML = svg;
        const drawing = element.querySelector("svg");
        if (drawing && !drawing.hasAttribute("aria-labelledby")) {
          drawing.setAttribute("aria-label", diagramLabel(element));
        }
      } catch (error) {
        console.error("Mermaid diagram could not be drawn", error);
      }
    }

    const pending = new Set(
      document.querySelectorAll<HTMLElement>("pre.mermaid")
    );
    let observer: IntersectionObserver | undefined;

    function observe(rootMargin: string) {
      observer?.disconnect();
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const element = entry.target as HTMLElement;
            if (!entry.isIntersecting || !pending.delete(element)) continue;
            observer?.unobserve(element);
            draw(element);
          }
        },
        { rootMargin }
      );
      pending.forEach((element) => observer?.observe(element));
    }

    const drawAhead = () => observe("800px");
    observe("0px");
    window.addEventListener("scroll", drawAhead, { once: true, passive: true });

    return () => {
      cancelled = true;
      window.removeEventListener("scroll", drawAhead);
      observer?.disconnect();
    };
  }, [resolvedTheme]);

  return null;
}
