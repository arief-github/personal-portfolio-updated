"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef } from "react";

/**
 * Draws the mermaid diagrams of the current article. The library is large, so
 * it is downloaded only when a diagram is about to scroll into view. Until
 * then, and when a diagram has a syntax error, its source text stays visible.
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
        if (!cancelled) element.innerHTML = svg;
      } catch (error) {
        console.error("Mermaid diagram could not be drawn", error);
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          draw(entry.target as HTMLElement);
        }
      },
      { rootMargin: "200px" }
    );
    document
      .querySelectorAll<HTMLElement>("pre.mermaid")
      .forEach((element) => observer.observe(element));

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [resolvedTheme]);

  return null;
}
