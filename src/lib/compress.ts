// Shrinks a photo on the phone to 500 KB or less before upload (PRD: mobile and low data).
export async function compressImage(file: File, maxBytes = 500 * 1024): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  let scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  let quality = 0.85;
  for (let i = 0; i < 8; i++) {
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", quality));
    if (blob && blob.size <= maxBytes) return blob;
    quality = Math.max(0.4, quality - 0.1);
    scale *= 0.85;
  }
  throw new Error("Photo is too large to compress");
}
