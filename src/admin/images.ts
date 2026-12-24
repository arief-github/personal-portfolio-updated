import "server-only";
import { createHash } from "node:crypto";
import { noteFileName } from "./notes";

/** The real format, from the first bytes. The name and type a browser sends prove nothing. */
function extensionOf(bytes: Buffer): string | null {
  if (bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "jpg";
  if (bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))) return "png";
  if (bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP") {
    return "webp";
  }
  return null;
}

/** Vault path and bytes of an uploaded image, or null when it is not an image we accept. */
export async function readUpload(file: File, name: string) {
  const content = Buffer.from(await file.arrayBuffer());
  const extension = extensionOf(content);
  if (!extension) return null;
  const slug = noteFileName(name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  // The hash gives a changed image a new address, so no cache serves the old one.
  const hash = createHash("sha256").update(content).digest("hex").slice(0, 8);
  return { path: `assets/uploads/${slug || "gambar"}-${hash}.${extension}`, content };
}
