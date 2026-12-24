import Link from "next/link";
import { COLLECTIONS, GALLERY_PATH, PROFILE_PATH } from "@/admin/collections";
import { latestPublishRun, type PublishRun } from "@/admin/github";
import { inCollection, openVault } from "@/admin/vault";
import { PageHeader } from "@/components/admin/page-header";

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

export default async function DashboardPage({ searchParams }: { searchParams: { status?: string } }) {
  const { token, vault } = await openVault();
  const run = await latestPublishRun(token);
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
    <>
      <PageHeader title="Ringkasan" status={searchParams.status} />
      {run && (
        <p className="mb-6 text-sm">
          <span className="font-medium">Penerbitan terakhir:</span> {describe(run)}{" "}
          <a href={run.html_url} target="_blank" rel="noreferrer" className="underline underline-offset-4">
            Lihat proses
          </a>
        </p>
      )}
      <ul className="grid gap-3 sm:grid-cols-2">
        {sections.map(({ href, label, detail }) => (
          <li key={href}>
            <Link
              href={href}
              prefetch={false}
              className="block rounded-lg border p-4 transition-colors hover:bg-accent"
            >
              <span className="block font-medium">{label}</span>
              <span className="text-sm text-muted-foreground">{detail}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
