import { ShieldAlertIcon } from "lucide-react";
import type { Metadata } from "next";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Token CSRF tidak valid" };

export default function CsrfErrorPage() {
  return (
    <main className="mx-auto flex min-h-[80dvh] max-w-md flex-col items-center justify-center gap-4 text-center">
      <ShieldAlertIcon aria-hidden="true" className="size-12 text-red-700 dark:text-red-400" />
      <p className="text-sm font-medium text-muted-foreground">Permintaan ditolak</p>
      <h1 className="text-2xl font-bold tracking-tighter">Token CSRF tidak valid</h1>
      <p className="text-sm text-muted-foreground">
        Token keamanan di tombol itu diubah atau dihapus. Tidak ada data yang
        berubah.
      </p>
      {/* Not a <Link>: a full page load brings a new token. */}
      <a href="/admin" className={buttonVariants()}>
        Kembali ke admin
      </a>
    </main>
  );
}
