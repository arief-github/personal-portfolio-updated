"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { shrinkImage } from "./shrink-image";
import { errorClass } from "./styles";

interface Props {
  name: string;
  label: string;
  defaultValue: string;
  /** Vault paths that can be picked. */
  images: string[];
  baseUrl: string;
  error?: string;
  onFile: (file: File | null) => void;
}

export function ImageField({ name, label, defaultValue, images, baseUrl, error, onFile }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [path, setPath] = useState(defaultValue);
  const [preview, setPreview] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const [unreadable, setUnreadable] = useState(false);

  useEffect(() => {
    if (preview) return () => URL.revokeObjectURL(preview);
  }, [preview]);

  function choose(nextPath: string) {
    setPath(nextPath);
    setPreview(null);
    setUnreadable(false);
    setPicking(false);
    onFile(null);
  }

  async function upload(source: File | undefined) {
    if (!source) return;
    try {
      const { file } = await shrinkImage(source);
      choose("");
      setPreview(URL.createObjectURL(file));
      onFile(file);
    } catch {
      setUnreadable(true);
    }
  }

  const shown = preview ?? (path && (/^https?:/.test(path) ? path : baseUrl + encodeURI(path)));
  const message = unreadable ? "Gambar tidak terbaca. Gunakan JPG, PNG, atau WebP." : error;

  return (
    <div role="group" aria-label={label} className="space-y-2">
      <span className="text-sm font-medium">{label}</span>
      <input type="hidden" name={name} value={path} />
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        aria-label={`Unggah ${label}`}
        className="hidden"
        onChange={(event) => {
          upload(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      <div className="flex items-center gap-3">
        <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted text-xs text-muted-foreground">
          {shown ? (
            // eslint-disable-next-line @next/next/no-img-element -- a preview, not a page image
            <img src={shown} alt="" className="size-full object-contain" />
          ) : (
            "Kosong"
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => input.current?.click()}>
            Unggah
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-expanded={picking}
            onClick={() => setPicking(!picking)}
          >
            Pilih yang ada
          </Button>
          {shown && (
            <Button type="button" variant="ghost" size="sm" onClick={() => choose("")}>
              Kosongkan
            </Button>
          )}
        </div>
      </div>
      {picking && (
        <ul className="grid max-h-64 grid-cols-4 gap-2 overflow-y-auto rounded-md border p-2 sm:grid-cols-6">
          {images.map((image) => (
            <li key={image}>
              <button
                type="button"
                title={image}
                aria-label={image.replace(/^assets\//, "")}
                onClick={() => choose(image)}
                className={cn(
                  "aspect-square w-full overflow-hidden rounded border bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  image === path && "ring-2 ring-ring"
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={baseUrl + encodeURI(image)} alt="" loading="lazy" className="size-full object-contain" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {message && <p className={errorClass}>{message}</p>}
    </div>
  );
}
