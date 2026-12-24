"use client";

import { Children, useState, type ReactNode } from "react";

interface LoadMoreListProps {
  /** `<li>` elements, rendered on the server. */
  children: ReactNode;
  pageSize: number;
}

/** Holds only the pagination state, so list items ship no JavaScript. */
export function LoadMoreList({ children, pageSize }: LoadMoreListProps) {
  const [page, setPage] = useState(1);
  const items = Children.toArray(children);
  const visible = items.slice(0, page * pageSize);

  return (
    <>
      <ul className="mb-4 ml-4 divide-y divide-dashed border-l">{visible}</ul>
      {visible.length < items.length && (
        <div className="text-center mt-4">
          <button
            onClick={() => setPage((prev) => prev + 1)}
            className="rounded-xl bg-foreground px-4 py-1 text-background transition"
          >
            Load More
          </button>
        </div>
      )}
    </>
  );
}
