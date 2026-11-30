export const digitsOnly = (s: string) => s.replace(/\D/g, "");

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Downscale and re-encode as JPEG so phone photos stay under the API body limit. */
export async function toCompressedDataUrl(file: Blob, maxDim = 1600, quality = 0.82): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", quality);
}

export type ContactKind = "email" | "web" | "phone";

/** Legal-aid contacts can be a phone number, an email or a website. Work out which, and build the right link. */
export function contactInfo(contact: string): { kind: ContactKind; href: string } {
  const c = contact.trim();
  if (c.includes("@")) return { kind: "email", href: `mailto:${c}` };
  if (/[a-z]/i.test(c) && c.includes(".") && !/^\+?[\d\s()-]+$/.test(c)) {
    return { kind: "web", href: /^https?:\/\//i.test(c) ? c : `https://${c}` };
  }
  return { kind: "phone", href: `tel:${c.replace(/[^\d+]/g, "")}` };
}