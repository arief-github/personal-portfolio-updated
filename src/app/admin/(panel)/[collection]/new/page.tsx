import { notFound } from "next/navigation";
import { findCollection } from "@/admin/collections";
import { listImages, openVault } from "@/admin/vault";
import { CreateNoteForm } from "@/components/admin/forms";
import { AdminPage } from "@/components/admin/admin-page";

export default async function NewNotePage({ params }: { params: { collection: string } }) {
  const collection = findCollection(params.collection) ?? notFound();
  const { vault } = await openVault();

  return (
    <AdminPage title={`Tambah ${collection.singular}`}>
      <CreateNoteForm
        collection={params.collection}
        fields={collection.fields}
        body={collection.body}
        values={{}}
        images={listImages(vault)}
        published
        backHref={`/admin/${params.collection}`}
      />
    </AdminPage>
  );
}
