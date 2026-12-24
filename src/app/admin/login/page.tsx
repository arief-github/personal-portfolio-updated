import { ADMIN_LOGIN, REPO } from "@/admin/config";
import { githubApp } from "@/admin/session";
import { Icons } from "@/components/icons";
import { buttonVariants } from "@/components/ui/button";

export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  account: `Hanya akun ${ADMIN_LOGIN} yang bisa masuk.`,
  state: "Silakan masuk lewat tombol di bawah.",
  github: "Login lewat GitHub gagal. Coba lagi.",
};

export default function LoginPage({ searchParams }: { searchParams: { error?: string } }) {
  const error = searchParams.error && ERRORS[searchParams.error];

  return (
    <main className="mx-auto flex min-h-[70dvh] max-w-sm flex-col justify-center gap-4 text-center">
      <h1 className="text-2xl font-bold tracking-tighter">Admin portfolio</h1>
      {error && (
        <p role="alert" className="rounded-md border px-3 py-2 text-sm">
          {error}
        </p>
      )}
      {githubApp() ? (
        // Not a <Link>: prefetching it would start a login.
        <a href="/admin/login/github" className={buttonVariants({ size: "lg" })}>
          <Icons.github className="mr-2 size-4" />
          Masuk dengan GitHub
        </a>
      ) : (
        <p className="text-sm text-muted-foreground">
          Login belum diatur. Ikuti bagian Halaman admin di{" "}
          <a className="underline" href={`https://github.com/${REPO}#halaman-admin`}>
            README
          </a>
          .
        </p>
      )}
    </main>
  );
}
