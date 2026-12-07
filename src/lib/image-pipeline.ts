import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { MEDIA_DIR } from "./db";

export const TARGET_WIDTHS = [480, 960, 1600, 2400];

/**
 * Verarbeitet ein hochgeladenes Bild:
 * - dreht es gemäß EXIF, entfernt alle Metadaten (inkl. GPS!)
 * - erzeugt AVIF- und WebP-Varianten in mehreren Breiten
 */
export async function processImage(input: Buffer, id: string) {
  const base = sharp(input, { failOn: "none" }).rotate();
  const meta = await base.metadata();
  const swap = (meta.orientation ?? 1) >= 5;
  const origW = (swap ? meta.height : meta.width) ?? 0;
  const origH = (swap ? meta.width : meta.height) ?? 0;
  if (!origW || !origH) throw new Error("Bild konnte nicht gelesen werden");
  const maxW = Math.min(origW, 2400);
  const widths = [...TARGET_WIDTHS.filter((w) => w < maxW), maxW];
  const dir = path.join(MEDIA_DIR, id);
  await fs.mkdir(dir, { recursive: true });
  for (const w of widths) {
    const resized = base.clone().resize({ width: w, withoutEnlargement: true });
    await resized.clone().avif({ quality: 52, effort: 4 }).toFile(path.join(dir, `${w}.avif`));
    await resized.clone().webp({ quality: 78 }).toFile(path.join(dir, `${w}.webp`));
  }
  const { dominant } = await base.clone().resize(32).stats();
  const color = `rgb(${dominant.r}, ${dominant.g}, ${dominant.b})`;
  return { width: maxW, height: Math.round((origH * maxW) / origW), widths, color };
}

/** Löscht die Varianten eines einzelnen Bildes (nur im Medienordner, nur gültige IDs). */
export async function removeImageFiles(id: string) {
  if (!/^[a-z0-9_-]{6,40}$/i.test(id)) return;
  const dir = path.join(MEDIA_DIR, id);
  if (path.dirname(dir) !== MEDIA_DIR) return;
  await fs.rm(dir, { recursive: true, force: true });
}
