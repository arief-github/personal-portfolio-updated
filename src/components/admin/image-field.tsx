"use client";

import { useEffect, useRef, useState } from "react";
import type { VaultImage } from "@/admin/collections";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { shrinkImage } from "./shrink-image";
import { Spinner } from "./spinner";
import { errorClass } from "./styles";
import { Thumbnail } from "./thumbnail";

interface Props {
  name: string;
  label: string;
  defaultValue: string;
  /** Vault images that can be picked. */
  images: VaultImage[];
  error?: string;
  onFile: (file: File | null) => void;
}

export function ImageField({ name, label, defaultValue, images, error, onFile }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [path, setPath] = useState(defaultValue);
  const [preview, setPreview] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const [reading, setReading] = useState(false);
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
    setReading(true);
    try {
      const { file } = await shrinkImage(source);
      choose("");
      setPreview(URL.createObjectURL(file));
      onFile(file);
    } catch {
      setUnreadable(true);
    } finally {
      setReading(false);
    }
  }

  // A path that is neither in the vault nor an address has nothing to show.
  const shown =
    preview ?? images.find((image) => image.path === path)?.url ?? (/^https?:/.test(path) ? path : "");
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
          {reading ? (
            <Spinner />
          ) : shown ? (
            <Thumbnail src={shown} size={80} className="size-full object-contain" />
          ) : (
            "Kosong"
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={reading}
            onClick={() => input.current?.click()}
          >
            {reading ? "Memproses..." : "Unggah"}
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
          {(shown || path) && (
            <Button type="button" variant="ghost" size="sm" onClick={() => choose("")}>
              Kosongkan
            </Button>
          )}
        </div>
      </div>
      {picking && (
        <ul className="grid max-h-64 grid-cols-4 gap-2 overflow-y-auto rounded-md border p-2 duration-200 animate-in fade-in slide-in-from-top-1 motion-reduce:animate-none sm:grid-cols-6">
          {images.map((image) => (
            <li key={image.path}>
              <button
                type="button"
                title={image.path}
                aria-label={image.path.replace(/^assets\//, "")}
                onClick={() => choose(image.path)}
                className={cn(
                  "aspect-square w-full overflow-hidden rounded border bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  image.path === path && "ring-2 ring-ring"
                )}
              >
                <Thumbnail src={image.url} size={96} className="size-full object-contain" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {message && <p className={errorClass}>{message}</p>}
    </div>
  );
}
