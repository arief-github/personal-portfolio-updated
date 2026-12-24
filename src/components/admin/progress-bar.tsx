"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

/** Answers a click on an admin link at once, until the next page starts to show. */
export function ProgressBar() {
  const location = `${usePathname()}?${useSearchParams()}`;
  const [loading, setLoading] = useState(false);

  useEffect(() => setLoading(false), [location]);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      const link = (event.target as Element).closest?.("a");
      if (!link || link.target || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const url = new URL(link.href);
      const isAdminPage = url.origin === window.location.origin && url.pathname.startsWith("/admin");
      if (isAdminPage && url.href !== window.location.href) setLoading(true);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  if (!loading) return null;
  return (
    <div
      role="progressbar"
      aria-label="Memuat halaman"
      className="fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden"
    >
      <div className="progress-bar h-full bg-primary" />
    </div>
  );
}
