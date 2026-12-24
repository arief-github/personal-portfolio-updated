"use client";

import type { ComponentProps } from "react";
import { createNote, deleteNote, updateNote, updateProfile } from "@/admin/actions";
import { NoteForm } from "./note-form";

/*
 * The actions are called here with plain arguments, not bound in the pages:
 * bound arguments are encrypted per build, and every save starts a new Vercel
 * build. A form left open during that build could no longer be saved.
 */

type FormProps = Omit<ComponentProps<typeof NoteForm>, "onSave" | "onDelete">;

export function CreateNoteForm({ collection, ...props }: FormProps & { collection: string }) {
  return <NoteForm {...props} onSave={(proof, form) => createNote(proof, collection, form)} />;
}

export function EditNoteForm({
  collection,
  path,
  sha,
  ...props
}: FormProps & { collection: string; path: string; sha: string }) {
  return (
    <NoteForm
      {...props}
      onSave={(proof, form) => updateNote(proof, collection, path, sha, form)}
      onDelete={(proof) => deleteNote(proof, collection, path, sha)}
    />
  );
}

export function ProfileForm({ sha, ...props }: FormProps & { sha: string }) {
  return <NoteForm {...props} onSave={(proof, form) => updateProfile(proof, sha, form)} />;
}
