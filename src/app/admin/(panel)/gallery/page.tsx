import { notFound } from "next/navigation";
import { GALLERY_PATH } from "@/admin/collections";
import { parseGallery } from "@/admin/notes";
import { imageBaseUrl, openVault, readNote } from "@/admin/vault";
import { GalleryForm } from "@/components/admin/gallery-form";
import { PageHeader } from "@/components/admin/page-header";

export default async function GalleryPage() {
  const { token, vault } = await openVault();
  const note = await readNote(token, vault, GALLERY_PATH);
  if (!note) notFound();

  return (
    <>
      <PageHeader title="Galeri" />
      <GalleryForm
        key={note.sha}
        sha={note.sha}
        photos={parseGallery(note.body)}
        imageBaseUrl={imageBaseUrl(vault)}
      />
    </>
  );
}
