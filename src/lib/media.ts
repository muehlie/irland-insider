import type { MediaImage } from "./types";

export const MEDIA_BASE = "/media";

export function mediaUrl(img: Pick<MediaImage, "id">, width: number, ext: "avif" | "webp") {
  return `${MEDIA_BASE}/${img.id}/${width}.${ext}`;
}

export function srcSet(img: MediaImage, ext: "avif" | "webp") {
  return img.widths.map((w) => `${mediaUrl(img, w, ext)} ${w}w`).join(", ");
}

export function bestWidth(img: MediaImage, target: number) {
  return img.widths.find((w) => w >= target) ?? img.widths[img.widths.length - 1];
}
