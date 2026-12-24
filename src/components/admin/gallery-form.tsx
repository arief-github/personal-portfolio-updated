"use client";

import Link from "next/link";
import { XIcon } from "lucide-react";
import { useRef, useState } from "react";
import { updateGallery } from "@/admin/actions";
import type { Photo } from "@/admin/collections";
import { Button, buttonVariants } from "@/components/ui/button";
import { CsrfButton } from "./csrf";
import { Honeypot } from "./honeypot";
import { move, MoveButtons } from "./move-buttons";
import { shrinkImage } from "./shrink-image";
import { errorClass, inputClass } from "./styles";
import { useSave } from "./use-save";

const RATIOS = ["1/1", "4/5", "5/6", "3/4", "2/3", "9/16", "5/4", "4/3", "3/2", "16/9"];

interface Row extends Photo {
  id: string;
  file?: File;
  preview?: string;
}

function closestRatio(width: number, height: number) {
  const distance = (ratio: string) => {
    const [w, h] = ratio.split("/").map(Number);
    return Math.abs(Math.log(w / h / (width / height)));
  };
  return RATIOS.reduce((best, ratio) => (distance(ratio) < distance(best) ? ratio : best));
}

interface Props {
  sha: string;
  photos: Photo[];
  imageBaseUrl: string;
}

export function GalleryForm({ sha, photos, imageBaseUrl }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const nextId = useRef(photos.length);
  const [rows, setRows] = useState<Row[]>(() =>
    photos.map((photo, index) => ({ ...photo, id: String(index) }))
  );
  const [unreadable, setUnreadable] = useState<string[]>([]);
  const { save, pending, problem, trap } = useSave();
  // Errors arrive by position, so they go away once the rows change.
  const [checkedRows, setCheckedRows] = useState<Row[]>();
  const errors = checkedRows === rows ? problem?.fields : undefined;

  async function add(files: File[]) {
    const failed: string[] = [];
    const added: Row[] = [];
    for (const source of files) {
      try {
        const { file, width, height } = await shrinkImage(source);
        added.push({
          id: String(nextId.current++),
          src: "",
          alt: "",
          ratio: closestRatio(width, height),
          file,
          preview: URL.createObjectURL(file),
        });
      } catch {
        failed.push(source.name);
      }
    }
    setUnreadable(failed);
    setRows((current) => [...added, ...current]);
  }

  function change(id: string, values: Partial<Photo>) {
    setRows(rows.map((row) => (row.id === id ? { ...row, ...values } : row)));
  }

  function submit(button: HTMLButtonElement) {
    setCheckedRows(rows);
    const form = new FormData();
    form.set("photos", JSON.stringify(rows.map(({ src, ratio, alt }) => ({ src, ratio, alt }))));
    rows.forEach((row, index) => {
      if (row.file) form.set(`file-${index}`, row.file);
    });
    save(
      button,
      (proof) => updateGallery(proof, sha, form),
      rows.flatMap(({ file }) => file ?? [])
    );
  }

  return (
    <div className="space-y-4">
      <Honeypot ref={trap} />
      <input
        ref={input}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp"
        aria-label="Tambah foto"
        className="hidden"
        onChange={(event) => {
          add(Array.from(event.target.files ?? []));
          event.target.value = "";
        }}
      />
      <Button variant="outline" onClick={() => input.current?.click()}>
        Tambah foto
      </Button>
      {unreadable.length > 0 && (
        <p role="alert" className={errorClass}>
          Tidak terbaca: {unreadable.join(", ")}. Gunakan JPG, PNG, atau WebP.
        </p>
      )}

      <ol className="divide-y rounded-lg border">
        {rows.map((row, index) => {
          const name = `foto ${index + 1}`;
          return (
            <li key={row.id} className="flex flex-wrap items-center gap-3 p-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- a preview, not a page image */}
              <img
                src={row.preview ?? imageBaseUrl + encodeURI(row.src)}
                alt=""
                loading="lazy"
                className="size-16 rounded-md border bg-muted object-cover"
              />
              <div className="flex min-w-48 flex-1 flex-col gap-2 sm:flex-row">
                <input
                  aria-label={`Deskripsi ${name}`}
                  aria-invalid={errors?.[index] ? true : undefined}
                  placeholder="Deskripsi foto"
                  value={row.alt}
                  onChange={(event) => change(row.id, { alt: event.target.value })}
                  className={inputClass}
                />
                <select
                  aria-label={`Rasio ${name}`}
                  value={row.ratio}
                  onChange={(event) => change(row.id, { ratio: event.target.value })}
                  className={`${inputClass} sm:w-24`}
                >
                  {Array.from(new Set([...RATIOS, row.ratio])).map((ratio) => (
                    <option key={ratio}>{ratio}</option>
                  ))}
                </select>
              </div>
              <div className="flex">
                <MoveButtons
                  label={name}
                  index={index}
                  count={rows.length}
                  onMove={(step) => setRows(move(rows, index, step))}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Hapus ${name}`}
                  onClick={() => setRows(rows.filter(({ id }) => id !== row.id))}
                >
                  <XIcon className="size-4" />
                </Button>
              </div>
              {errors?.[index] && <p className={`w-full ${errorClass}`}>{errors[index]}</p>}
            </li>
          );
        })}
      </ol>

      {problem && (
        <p role="alert" className={errorClass}>
          {problem.error}
        </p>
      )}
      <div className="flex gap-2 border-t pt-5">
        <CsrfButton disabled={pending} onClick={(event) => submit(event.currentTarget)}>
          {pending ? "Menyimpan..." : "Simpan"}
        </CsrfButton>
        <Link href="/admin" className={buttonVariants({ variant: "ghost" })}>
          Batal
        </Link>
      </div>
    </div>
  );
}
