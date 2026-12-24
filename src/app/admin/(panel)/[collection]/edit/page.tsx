import { notFound } from "next/navigation";
import { findCollection } from "@/admin/collections";
import {
  formValues,
  inCollection,
  isPublished,
  listImages,
  openVault,
  readNote,
  titleOf,
} from "@/admin/vault";
import { EditNoteForm } from "@/components/admin/forms";
import { AdminPage } from "@/components/admin/admin-page";

interface Props {
  params: { collection: string };
  searchParams: { file?: string | string[] };
}

export default async function EditNotePage({ params, searchParams }: Props) {
  const collection = findCollection(params.collection) ?? notFound();
  const { token, vault } = await openVault();
  const path = String(searchParams.file ?? "");
  const note = inCollection(collection, path) ? await readNote(token, vault, path) : null;
  if (!note || note.data.type !== collection.type) notFound();

  return (
    <AdminPage title={titleOf(note)}>
      <EditNoteForm
        key={note.sha}
        collection={params.collection}
        path={note.path}
        sha={note.sha}
        fields={collection.fields}
        body={collection.body}
        values={formValues(collection.fields, note)}
        images={listImages(vault)}
        published={isPublished(note)}
        backHref={`/admin/${params.collection}`}
      />
    </AdminPage>
  );
}
