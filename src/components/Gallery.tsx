"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MediaImage } from "@/lib/types";
import { mediaUrl, srcSet, bestWidth } from "@/lib/media";

export type GalleryItem = MediaImage & { placeName?: string; tripTitle?: string };

type Props = {
  images: GalleryItem[];
  layout?: "masonry" | "grid" | "feature";
  sizes?: string;
};

/** Bildergalerie mit barrierearmer Lightbox (Tastatur, Wischen, Fokus-Rückgabe). */
export function Gallery({ images, layout = "masonry", sizes }: Props) {
  const [index, setIndex] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const touchX = useRef<number | null>(null);

  const open = (i: number, el: HTMLElement) => {
    opener.current = el;
    setIndex(i);
  };
  const close = useCallback(() => setIndex(null), []);
  const step = useCallback((d: number) => setIndex((i) => (i === null ? i : (i + d + images.length) % images.length)), [images.length]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (index !== null && !d.open) d.showModal();
    if (index === null && d.open) {
      d.close();
      opener.current?.focus();
    }
  }, [index]);

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, step]);

  const current = index !== null ? images[index] : null;

  const gridClass =
    layout === "masonry"
      ? "columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4"
      : layout === "feature"
        ? "grid grid-cols-2 gap-3 md:grid-cols-4 md:grid-rows-2 [&>*:first-child]:col-span-2 [&>*:first-child]:row-span-2"
        : "grid grid-cols-2 gap-3 md:grid-cols-3";

  return (
    <>
      <ul className={gridClass} role="list">
        {images.map((img, i) => (
          <li key={img.id} className="break-inside-avoid">
            <button
              type="button"
              onClick={(e) => open(i, e.currentTarget)}
              className="group relative block w-full overflow-hidden rounded-xl bg-moss-100 text-left"
              aria-label={`Bild vergrößern: ${img.alt}`}
            >
              <picture>
                <source type="image/avif" srcSet={srcSet(img, "avif")} sizes={sizes ?? "(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"} />
                <source type="image/webp" srcSet={srcSet(img, "webp")} sizes={sizes ?? "(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"} />
                <img
                  src={mediaUrl(img, bestWidth(img, 960), "webp")}
                  alt={img.alt}
                  width={img.width}
                  height={img.height}
                  loading="lazy"
                  decoding="async"
                  style={{ backgroundColor: img.color }}
                  className={`w-full transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04] ${
                    layout === "masonry" ? "h-auto" : "aspect-[4/3] h-full object-cover"
                  }`}
                />
              </picture>
              {(img.caption || img.placeName) && (
                <span className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-black/65 to-transparent p-4 pt-10 text-sm text-white opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                  {img.placeName && <span className="block text-[11px] tracking-[0.18em] uppercase text-gold-light">{img.placeName}</span>}
                  {img.caption}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        onClose={close}
        onClick={(e) => e.target === e.currentTarget && close()}
        aria-label="Bildansicht"
        className="m-0 h-[100dvh] max-h-none w-screen max-w-none bg-transparent p-0 backdrop:bg-moss-950/95 backdrop:backdrop-blur-sm"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}
      >
        {current && (
          <div className="flex h-full flex-col" onClick={(e) => e.target === e.currentTarget && close()}>
            <div className="flex items-center justify-between px-4 py-3 text-sm text-cream/70 sm:px-6">
              <span aria-live="polite">
                {index! + 1} / {images.length}
              </span>
              <button type="button" onClick={close} className="grid h-11 w-11 place-items-center rounded-full text-cream hover:bg-white/10" aria-label="Schließen" autoFocus>
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>
            <figure className="relative flex min-h-0 flex-1 flex-col items-center justify-center px-2 sm:px-16" onClick={(e) => e.target === e.currentTarget && close()}>
              <picture className="contents">
                <source type="image/avif" srcSet={srcSet(current, "avif")} sizes="100vw" />
                <source type="image/webp" srcSet={srcSet(current, "webp")} sizes="100vw" />
                <img
                  key={current.id}
                  src={mediaUrl(current, current.widths[current.widths.length - 1], "webp")}
                  alt={current.alt}
                  className="max-h-full min-h-0 max-w-full rounded-md object-contain shadow-2xl animate-[fadein_.4s_ease]"
                  style={{ backgroundColor: current.color }}
                />
              </picture>
              <figcaption className="mt-4 max-w-2xl px-4 pb-6 text-center text-cream/85">
                {current.placeName && <span className="eyebrow mr-2 text-gold-light">{current.placeName}</span>}
                {current.caption || current.alt}
                {current.tripTitle && <span className="mt-1 block text-xs text-cream/50">{current.tripTitle}</span>}
              </figcaption>
            </figure>
            {images.length > 1 && (
              <>
                <button type="button" onClick={() => step(-1)} aria-label="Vorheriges Bild" className="absolute left-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full text-cream/80 hover:bg-white/10 sm:grid">
                  <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M15 5l-7 7 7 7" /></svg>
                </button>
                <button type="button" onClick={() => step(1)} aria-label="Nächstes Bild" className="absolute right-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full text-cream/80 hover:bg-white/10 sm:grid">
                  <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 5l7 7-7 7" /></svg>
                </button>
              </>
            )}
          </div>
        )}
        <style>{`@keyframes fadein{from{opacity:0;transform:scale(.985)}to{opacity:1;transform:none}}`}</style>
      </dialog>
    </>
  );
}
