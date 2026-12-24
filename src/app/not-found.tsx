import { SiteShell } from "@/components/site-shell";
import Link from "next/link";

export default function NotFound() {
  return (
    <SiteShell>
      <main className="flex min-h-[60dvh] flex-col items-center justify-center gap-2 text-center">
        <h1 className="text-3xl font-bold tracking-tighter">404</h1>
        <p className="text-muted-foreground">This page could not be found.</p>
        <Link href="/" className="text-sm underline underline-offset-4">
          Back to home
        </Link>
      </main>
    </SiteShell>
  );
}
