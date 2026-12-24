import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/admin/actions";
import { COLLECTIONS } from "@/admin/collections";
import { csrfToken, requireSession } from "@/admin/session";
import { CsrfProvider } from "@/components/admin/csrf";
import { LogoutButton } from "@/components/admin/logout-button";
import { ProgressBar } from "@/components/admin/progress-bar";
import { ToastProvider } from "@/components/admin/toast";
import { ModeToggle } from "@/components/mode-toggle";
import { buttonVariants } from "@/components/ui/button";

const LINKS = [
  { href: "/admin", label: "Ringkasan" },
  { href: "/admin/profile", label: "Profil" },
  { href: "/admin/gallery", label: "Galeri" },
  ...Object.entries(COLLECTIONS).map(([key, { label }]) => ({ href: `/admin/${key}`, label })),
];

export default function PanelLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const csrf = csrfToken(requireSession());

  return (
    <CsrfProvider token={csrf}>
      <noscript>
        <p className="mb-4 rounded-md border px-3 py-2 text-sm">
          JavaScript dimatikan di browser ini, jadi halaman admin tidak akan selesai dimuat. Aktifkan
          JavaScript untuk alamat ini, lalu muat ulang.
        </p>
      </noscript>
      <Suspense>
        <ProgressBar />
      </Suspense>
      <header className="mb-8 space-y-3 border-b pb-3">
        <div className="flex items-center gap-1">
          <span className="mr-auto font-semibold">Admin portfolio</span>
          <a href="/" className={buttonVariants({ variant: "ghost", size: "sm" })}>
            Lihat web
          </a>
          <form action={logout}>
            <LogoutButton />
          </form>
          <ModeToggle className={buttonVariants({ variant: "ghost", size: "icon" })} />
        </div>
        <nav aria-label="Admin" className="-mx-3 flex flex-wrap">
          {LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              {label}
            </Link>
          ))}
        </nav>
      </header>
      <main>
        <ToastProvider>{children}</ToastProvider>
      </main>
    </CsrfProvider>
  );
}
