import { readFile } from "node:fs/promises";
import path from "node:path";
import { connection } from "next/server";
import { UPLOAD_ROOT } from "@/lib/uploads";

const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };
const NAME_RE = /^[a-f0-9-]{36}\.(jpg|png|webp)$/;

// Serves files from /uploads/<covers|screenshots>/<uuid>.<ext>
export async function GET(_req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  await connection(); // always handled at request time (files are added while the app runs)
  const { path: segs } = await ctx.params;
  const notFound = () => new Response("Not found", { status: 404 });

  if (segs.length !== 2) return notFound();
  const [kind, name] = segs;
  if ((kind !== "covers" && kind !== "screenshots") || !NAME_RE.test(name)) return notFound();

  try {
    const buf = await readFile(path.join(UPLOAD_ROOT, kind, name));
    return new Response(new Uint8Array(buf), {
      headers: {
        "Content-Type": TYPES[name.split(".").pop()!],
        "Cache-Control": "public, max-age=31536000, immutable", // file names are unique (uuid)
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return notFound();
  }
}
