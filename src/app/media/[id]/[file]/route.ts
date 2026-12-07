import fs from "node:fs/promises";
import path from "node:path";
import { MEDIA_DIR } from "@/lib/db";

const TYPES: Record<string, string> = { avif: "image/avif", webp: "image/webp" };

/** Liefert die optimierten Bildvarianten aus dem Datenverzeichnis aus. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string; file: string }> }) {
  const { id, file } = await params;
  const m = file.match(/^(\d{2,4})\.(avif|webp)$/);
  if (!/^[a-z0-9_-]{6,40}$/i.test(id) || !m) return new Response("Not found", { status: 404 });
  try {
    const data = await fs.readFile(path.join(MEDIA_DIR, id, file));
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": TYPES[m[2]],
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
