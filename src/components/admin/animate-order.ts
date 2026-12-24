import { flushSync } from "react-dom";

/**
 * Lets the rows of a list glide to their new place after `update` reorders or
 * removes some. Rows need stable keys. Not done with view transitions, because
 * those ignore clicks on the rows until the animation ends.
 */
export function animateOrder(list: HTMLElement | null, update: () => void) {
  if (!list || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return update();

  const before = new Map(
    Array.from(list.children, (row) => [row, row.getBoundingClientRect().top] as const)
  );
  flushSync(update);
  for (const row of Array.from(list.children)) {
    const from = before.get(row);
    if (from === undefined) continue;
    // Without this, the place of a row that still moves would be measured wrong.
    row.getAnimations().forEach((animation) => animation.cancel());
    const distance = from - row.getBoundingClientRect().top;
    if (distance) {
      row.animate([{ transform: `translateY(${distance}px)` }, { transform: "none" }], {
        duration: 200,
        easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
      });
    }
  }
}
