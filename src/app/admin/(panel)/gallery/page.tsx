import { notFound } from "next/navigation";
import { GALLERY_PATH } from "@/admin/collections";
import { parseGallery } from "@/admin/notes";
import { listImages, openVault, readNote } from "@/admin/vault";
import { GalleryForm } from "@/components/admin/gallery-form";
import { AdminPage } from "@/components/admin/admin-page";

export default async function GalleryPage() {
  const { token, vault } = await openVault();
  const note = await readNote(token, vault, GALLERY_PATH);
  if (!note) notFound();

  return (
    <AdminPage title="Galeri">
      <GalleryForm
        key={note.sha}
        sha={note.sha}
        photos={parseGallery(note.body)}
        images={listImages(vault)}
      />
    </AdminPage>
  );
}
