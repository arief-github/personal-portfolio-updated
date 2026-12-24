import Link from "next/link";
import { Suspense } from "react";
import { COLLECTIONS, GALLERY_PATH, PROFILE_PATH } from "@/admin/collections";
import { latestPublishRun, type PublishRun } from "@/admin/github";
import { inCollection, openVault } from "@/admin/vault";
import { AdminPage } from "@/components/admin/admin-page";

function describe(run: PublishRun) {
  if (run.status !== "completed") return "Sedang diterbitkan.";
  const time = new Date(run.updated_at).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  });
  return run.conclusion === "success"
    ? `Berhasil pada ${time} WIB.`
    : `Gagal pada ${time} WIB. Web masih menampilkan versi sebelumnya.`;
}

async function PublishStatus({ token }: { token: string }) {
  const run = await latestPublishRun(token);
  if (!run) return null;
  return (
    <p className="text-sm duration-300 animate-in fade-in motion-reduce:animate-none">
      <span className="font-medium">Penerbitan terakhir:</span> {describe(run)}{" "}
      <a href={run.html_url} target="_blank" rel="noreferrer" className="underline underline-offset-4">
        Lihat proses
      </a>
    </p>
  );
}

export default async function DashboardPage() {
  const { token, vault } = await openVault();
  const paths = Array.from(vault.files.keys());

  const sections = [
    { href: "/admin/profile", label: "Profil", detail: PROFILE_PATH },
    { href: "/admin/gallery", label: "Galeri", detail: GALLERY_PATH },
    ...Object.entries(COLLECTIONS).map(([key, collection]) => {
      // Quartz uses index.md as the page of the folder itself.
      const count = paths.filter(
        (path) => inCollection(collection, path) && !path.endsWith("/index.md")
      ).length;
      return { href: `/admin/${key}`, label: collection.label, detail: `${count} catatan` };
    }),
  ];

  return (
    <AdminPage title="Ringkasan">
      <div className="mb-6 min-h-5">
        {/* Comes from another, slower part of GitHub, so the page does not wait for it. */}
        <Suspense>
          <PublishStatus token={token} />
        </Suspense>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {sections.map(({ href, label, detail }) => (
          <li key={href}>
            <Link
              href={href}
              className="block rounded-lg border p-4 transition-colors hover:bg-accent"
            >
              <span className="block font-medium">{label}</span>
              <span className="text-sm text-muted-foreground">{detail}</span>
            </Link>
          </li>
        ))}
      </ul>
    </AdminPage>
  );
}
