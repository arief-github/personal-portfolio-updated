import Link from "next/link";
import { findCollection } from "@/admin/collections";
import { textOf } from "@/admin/notes";
import { isPublished, noteUrl, openVault, readCollection, titleOf } from "@/admin/vault";
import { NoteList } from "@/components/admin/note-list";
import { AdminPage } from "@/components/admin/admin-page";
import { buttonVariants } from "@/components/ui/button";
import { notFound } from "next/navigation";

export default async function CollectionPage({ params }: { params: { collection: string } }) {
  const collection = findCollection(params.collection) ?? notFound();
  const { token, vault } = await openVault();
  const { notes, broken } = await readCollection(token, vault, collection);

  return (
    <AdminPage
      title={collection.label}
      action={
        <Link href={`/admin/${params.collection}/new`} className={buttonVariants()}>
          Tambah
        </Link>
      }
    >
      {broken.length > 0 && (
        <div role="alert" className="mb-4 rounded-md border px-3 py-2 text-sm">
          Property catatan ini tidak terbaca dan menggagalkan penerbitan. Perbaiki di Obsidian atau GitHub:
          <ul className="list-inside list-disc">
            {broken.map((path) => (
              <li key={path}>
                <a href={noteUrl(path)} className="underline underline-offset-4">
                  {path}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      {notes.length === 0 ? (
        <p className="text-sm text-muted-foreground">Belum ada {collection.singular}.</p>
      ) : (
        <NoteList
          // A new order or other notes start the list afresh.
          key={notes.map(({ sha }) => sha).join()}
          collection={params.collection}
          items={notes.map((note) => ({
            path: note.path,
            title: titleOf(note),
            subtitle: textOf(note.data[collection.subtitle]),
            published: isPublished(note),
          }))}
        />
      )}
    </AdminPage>
  );
}
