"use client";
import { useState } from "react";
import { ImagePicker, type PickImage } from "./ImagePicker";

/** Bildauswahl für klassische Formulare (Wert als hidden input). */
export function ImageField({ name, images, initial, preferPlaceId }: { name: string; images: PickImage[]; initial: string | null; preferPlaceId?: string }) {
  const [v, setV] = useState<string[]>(initial ? [initial] : []);
  const sorted = preferPlaceId ? [...images].sort((a, b) => Number(b.placeId === preferPlaceId) - Number(a.placeId === preferPlaceId)) : images;
  return (
    <>
      <input type="hidden" name={name} value={v[0] ?? ""} />
      <ImagePicker images={sorted} value={v} onChange={setV} label="Vorschaubild wählen" />
    </>
  );
}
