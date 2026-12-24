import { notFound } from "next/navigation";
import { findCollection } from "@/admin/collections";
import { imageBaseUrl, listImages, openVault } from "@/admin/vault";
import { CreateNoteForm } from "@/components/admin/forms";
import { PageHeader } from "@/components/admin/page-header";

export default async function NewNotePage({ params }: { params: { collection: string } }) {
  const collection = findCollection(params.collection) ?? notFound();
  const { vault } = await openVault();

  return (
    <>
      <PageHeader title={`Tambah ${collection.singular}`} />
      <CreateNoteForm
        collection={params.collection}
        fields={collection.fields}
        body={collection.body}
        values={{}}
        images={listImages(vault)}
        imageBaseUrl={imageBaseUrl(vault)}
        published
        backHref={`/admin/${params.collection}`}
      />
    </>
  );
}
