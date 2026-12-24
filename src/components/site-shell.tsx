import Navbar from "@/components/navbar";

/** Column and navigation of the public pages. The admin pages have their own. */
export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-2xl px-6 py-12 sm:py-24">
      {children}
      <Navbar />
    </div>
  );
}
