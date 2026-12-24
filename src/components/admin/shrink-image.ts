const MAX_SIDE = 1600;

/**
 * Shrinks a photo in the browser. Drawing it again also removes its metadata,
 * such as the place where it was taken, before it reaches the public repository.
 */
export async function shrinkImage(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const encode = (type: string) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.82));
  let blob = await encode("image/webp");
  // Safari cannot write WebP and returns PNG, which is far too large for photos.
  if (blob?.type !== "image/webp" && file.type !== "image/png") blob = await encode("image/jpeg");
  if (!blob) throw new Error("Could not encode the image");

  return {
    file: new File([blob], "image", { type: blob.type }),
    width: canvas.width,
    height: canvas.height,
  };
}
