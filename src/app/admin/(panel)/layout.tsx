import Link from "next/link";
import { logout } from "@/admin/actions";
import { COLLECTIONS } from "@/admin/collections";
import { csrfToken, requireSession } from "@/admin/session";
import { CsrfProvider } from "@/components/admin/csrf";
import { ModeToggle } from "@/components/mode-toggle";
import { Button, buttonVariants } from "@/components/ui/button";

const LINKS = [
  { href: "/admin", label: "Ringkasan" },
  { href: "/admin/profile", label: "Profil" },
  { href: "/admin/gallery", label: "Galeri" },
  ...Object.entries(COLLECTIONS).map(([key, { label }]) => ({ href: `/admin/${key}`, label })),
];

export default function PanelLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const csrf = csrfToken(requireSession());

  return (
    <>
      <header className="mb-8 space-y-3 border-b pb-3">
        <div className="flex items-center gap-1">
          <span className="mr-auto font-semibold">Admin portfolio</span>
          <a href="/" className={buttonVariants({ variant: "ghost", size: "sm" })}>
            Lihat web
          </a>
          <form action={logout}>
            <input type="hidden" name="csrf" value={csrf} />
            <Button variant="ghost" size="sm">
              Keluar
            </Button>
          </form>
          <ModeToggle className={buttonVariants({ variant: "ghost", size: "icon" })} />
        </div>
        <nav aria-label="Admin" className="-mx-3 flex flex-wrap">
          {LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              prefetch={false}
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              {label}
            </Link>
          ))}
        </nav>
      </header>
      <main>
        <CsrfProvider value={csrf}>{children}</CsrfProvider>
      </main>
    </>
  );
}
