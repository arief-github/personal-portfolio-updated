"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { ActionResult, Field, FormValues, Proof, VaultImage } from "@/admin/collections";
import { Button, buttonVariants } from "@/components/ui/button";
import { CsrfButton } from "./csrf";
import { Honeypot } from "./honeypot";
import { ImageField } from "./image-field";
import { errorClass, hintClass, inputClass } from "./styles";
import { useSave } from "./use-save";

interface Props {
  fields: Field[];
  body: { label: string; hint?: string };
  values: FormValues;
  images: VaultImage[];
  /** Left out for notes that are always published. */
  published?: boolean;
  backHref: string;
  onSave: (proof: Proof, form: FormData) => Promise<ActionResult>;
  onDelete?: (proof: Proof) => Promise<ActionResult>;
}

/** Form for one note. Pages render the wrappers in `forms.tsx`, which know the action. */
export function NoteForm({
  fields,
  body,
  values,
  images,
  published,
  backHref,
  onSave,
  onDelete,
}: Props) {
  const form = useRef<HTMLFormElement>(null);
  const files = useRef(new Map<string, File>());
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { save, pending, problem, trap } = useSave();
  const errors = problem?.fields ?? {};

  useEffect(() => {
    form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [problem]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    files.current.forEach((file, name) => data.set(`${name}__file`, file));
    // Also set when the form is sent with the Enter key.
    const button = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    setDeleting(false);
    save(button, (proof) => onSave(proof, data), Array.from(files.current.values()));
  }

  function describe(name: string, hint?: string) {
    const ids = [errors[name] && `${name}-error`, hint && `${name}-hint`].filter(Boolean);
    return {
      id: name,
      name,
      "aria-invalid": errors[name] ? true : undefined,
      "aria-describedby": ids.join(" ") || undefined,
    };
  }

  function notes(name: string, hint?: string) {
    return (
      <>
        {errors[name] && (
          <p id={`${name}-error`} className={errorClass}>
            {errors[name]}
          </p>
        )}
        {hint && (
          <p id={`${name}-hint`} className={hintClass}>
            {hint}
          </p>
        )}
      </>
    );
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className="space-y-5">
      <Honeypot ref={trap} />
      {fields.map((field) =>
        field.type === "image" ? (
          <ImageField
            key={field.name}
            name={field.name}
            label={field.label}
            defaultValue={values[field.name] ?? ""}
            images={images}
            error={errors[field.name]}
            onFile={(file) => {
              if (file) files.current.set(field.name, file);
              else files.current.delete(field.name);
            }}
          />
        ) : (
          <div key={field.name} className="space-y-1.5">
            <label htmlFor={field.name} className="text-sm font-medium">
              {field.label}
              {field.required && <span className="font-normal text-muted-foreground"> (wajib)</span>}
            </label>
            <input
              {...describe(field.name, field.hint)}
              type={field.type === "url" ? "url" : "text"}
              required={field.required}
              defaultValue={values[field.name]}
              placeholder={field.type === "url" ? "https://" : field.placeholder}
              autoComplete="off"
              className={inputClass}
            />
            {notes(field.name, field.hint)}
          </div>
        )
      )}

      <div className="space-y-1.5">
        <label htmlFor="body" className="text-sm font-medium">
          {body.label}
        </label>
        <textarea
          {...describe("body", body.hint)}
          rows={8}
          defaultValue={values.body}
          className={inputClass}
        />
        {notes("body", body.hint)}
      </div>

      {published !== undefined && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="publish" defaultChecked={published} className="size-4" />
          Tampilkan di web
        </label>
      )}

      {problem && <p className={errorClass}>{problem.error}</p>}

      <div className="flex flex-wrap items-center gap-2 border-t pt-5">
        <CsrfButton type="submit" disabled={pending} pending={pending && !deleting}>
          {pending && !deleting ? "Menyimpan..." : "Simpan"}
        </CsrfButton>
        <Link href={backHref} className={buttonVariants({ variant: "ghost" })}>
          Batal
        </Link>
        {onDelete && (
          <div className="ml-auto flex items-center gap-2">
            {confirming ? (
              <div className="flex gap-2 duration-200 animate-in fade-in slide-in-from-right-2 motion-reduce:animate-none">
                <Button type="button" variant="ghost" onClick={() => setConfirming(false)}>
                  Jangan hapus
                </Button>
                <CsrfButton
                  type="button"
                  disabled={pending}
                  pending={pending && deleting}
                  className="bg-red-700 text-white hover:bg-red-800"
                  onClick={(event) => {
                    setDeleting(true);
                    save(event.currentTarget, onDelete);
                  }}
                >
                  {pending && deleting ? "Menghapus..." : "Ya, hapus"}
                </CsrfButton>
              </div>
            ) : (
              <Button type="button" variant="outline" onClick={() => setConfirming(true)}>
                Hapus
              </Button>
            )}
          </div>
        )}
      </div>
    </form>
  );
}
