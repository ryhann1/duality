import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

/** Uploaded images live OUTSIDE /public so they also work with `next start` (served by app/uploads/[...path]). */
export const UPLOAD_ROOT = path.join(process.cwd(), "uploads");
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB
export type UploadKind = "covers" | "screenshots";

export class UploadError extends Error {}

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** Detect the real file type from its bytes (never trust the filename or the browser's MIME type). */
function detectExt(buf: Buffer): "jpg" | "png" | "webp" | null {
  if (buf.length > 12 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf.length > 12 && buf.subarray(0, 8).equals(PNG)) return "png";
  if (buf.length > 12 && buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") return "webp";
  return null;
}

/** Validate + store one image. Returns the public URL path, e.g. /uploads/covers/<uuid>.jpg */
export async function saveImage(file: File, kind: UploadKind): Promise<string> {
  if (file.size > MAX_IMAGE_BYTES) {
    throw new UploadError(`"${file.name}" is larger than 4 MB.`);
  }
  const buf = Buffer.from(await file.arrayBuffer());
  const ext = detectExt(buf);
  if (!ext) throw new UploadError(`"${file.name}" must be a JPG, PNG, or WebP image.`);

  const name = `${randomUUID()}.${ext}`;
  const dir = path.join(UPLOAD_ROOT, kind);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), buf);
  return `/uploads/${kind}/${name}`;
}

const URL_RE = /^\/uploads\/(covers|screenshots)\/[a-f0-9-]{36}\.(jpg|png|webp)$/;

/** Delete a previously stored image (ignores anything that is not one of our upload URLs). */
export async function deleteUpload(url: string | null | undefined) {
  if (!url || !URL_RE.test(url)) return;
  try {
    await unlink(path.join(UPLOAD_ROOT, url.replace(/^\/uploads\//, "")));
  } catch {
    /* already gone */
  }
}
