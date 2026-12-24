import Image from "next/image";
import { cn } from "@/lib/utils";

interface Props {
  /** Address of a vault image, or a local preview (`blob:`) of a new one. */
  src: string;
  /** Largest side on screen, in CSS pixels. */
  size: number;
  className?: string;
}

/** Small preview. The vault holds photos of up to 2 MB, so they are resized first. */
export function Thumbnail({ src, size, className }: Props) {
  const isVaultPhoto = src.startsWith("https://raw.githubusercontent.com/") && !/\.svg\?/.test(src);
  return (
    <Image
      src={src}
      alt=""
      width={size}
      height={size}
      unoptimized={!isVaultPhoto}
      className={cn("bg-muted", className)}
    />
  );
}
