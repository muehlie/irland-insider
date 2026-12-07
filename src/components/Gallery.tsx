"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MediaImage } from "@/lib/types";
import { mediaUrl, srcSet, bestWidth } from "@/lib/media";

export type GalleryItem = MediaImage & { placeName?: string; tripTitle?: string };

type Props = {
  images: GalleryItem[];
  layout?: "masonry" | "grid" | "feature" | "strip";
  sizes?: string;
};

function Img({ img, sizes, className }: { img: GalleryItem; sizes: string; className: string }) {
  return (
    <picture>
      <source type="image/avif" srcSet={srcSet(img, "avif")} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(img, "webp")} sizes={sizes} />
      <img
        src={mediaUrl(img, bestWidth(img, 960), "webp")}
        alt={img.alt}
        width={img.width}
        height={img.height}
        loading="lazy"
        decoding="async"
        draggable={false}
        style={{ backgroundColor: img.color }}
        className={className}
      />
    </picture>
  );
}

/** Horizontaler Bilderstreifen in voller Breite, mit Einrasten, Pfeiltasten und Fortschrittslinie. */
function Strip({ images, onOpen }: { images: GalleryItem[]; onOpen: (i: number, el: HTMLElement) => void }) {
  const track = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const sync = useCallback(() => {
    const t = track.current;
    if (!t) return;
    const max = t.scrollWidth - t.clientWidth;
    const p = max > 0 ? t.scrollLeft / max : 1;
    if (bar.current) bar.current.style.transform = `scaleX(${Math.max(0.04, p)})`;
    setEdges((e) => {
      const next = { start: t.scrollLeft < 8, end: t.scrollLeft > max - 8 };
      return e.start === next.start && e.end === next.end ? e : next;
    });
  }, []);

  useEffect(() => {
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, [sync]);

  const go = (d: number) => track.current?.scrollBy({ left: d * track.current.clientWidth * 0.7, behavior: "smooth" });

  return (
    <div>
      <ul
        ref={track}
        onScroll={sync}
        role="list"
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-2 [scrollbar-width:none] sm:gap-6 [&::-webkit-scrollbar]:hidden"
        style={{ paddingInline: "max(1.25rem, calc((100vw - 88rem) / 2 + 3rem))", scrollPaddingInline: "max(1.25rem, calc((100vw - 88rem) / 2 + 3rem))" }}
      >
        {images.map((img, i) => (
          <li key={img.id} className="shrink-0 snap-start">
            <figure>
              <button
                type="button"
                onClick={(e) => onOpen(i, e.currentTarget)}
                className="group block overflow-hidden rounded-[3px] bg-limestone"
                style={{ height: "clamp(280px, 60vh, 600px)", aspectRatio: `${img.width} / ${img.height}` }}
                aria-label={`Bild vergrößern: ${img.alt}`}
              >
                <Img img={img} sizes="(min-width:1024px) 50vw, 85vw" className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.03]" />
              </button>
              <figcaption className="mt-3 flex max-w-[min(34rem,80vw)] gap-3 text-[0.9375rem]">
                <span className="tabular-nums text-ink-soft">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  {img.placeName && <span className="font-semibold text-ink">{img.placeName}</span>}
                  {img.placeName && img.caption && <span className="text-ink-soft"> – </span>}
                  {img.caption && <span className="font-serif text-ink-soft">{img.caption}</span>}
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <div className="container-page mt-8 flex items-center gap-6">
        <span className="relative h-[2px] flex-1 overflow-hidden bg-ink/12" aria-hidden="true">
          <span ref={bar} className="absolute inset-0 origin-left bg-ink transition-transform duration-200 ease-out" style={{ transform: "scaleX(.04)" }} />
        </span>
        <div className="flex gap-2">
          <button type="button" onClick={() => go(-1)} disabled={edges.start} aria-label="Zurück" className="grid h-12 w-12 place-items-center rounded-full border border-ink/20 transition-[transform,opacity,border-color] duration-150 ease-out hover:border-ink/60 active:scale-95 disabled:opacity-30">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <button type="button" onClick={() => go(1)} disabled={edges.end} aria-label="Weiter" className="grid h-12 w-12 place-items-center rounded-full border border-ink/20 transition-[transform,opacity,border-color] duration-150 ease-out hover:border-ink/60 active:scale-95 disabled:opacity-30">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
      </div>
    </div>
  );
}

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
  const defaultSizes = sizes ?? "(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw";

  const gridClass =
    layout === "masonry"
      ? "columns-1 gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5"
      : layout === "feature"
        ? "grid grid-cols-2 gap-2 md:grid-cols-4 md:grid-rows-2 [&>*:first-child]:col-span-2 [&>*:first-child]:row-span-2"
        : "grid grid-cols-2 gap-2 md:grid-cols-3";

  return (
    <>
      {layout === "strip" ? (
        <Strip images={images} onOpen={open} />
      ) : (
        <ul className={gridClass} role="list">
          {images.map((img, i) => (
            <li key={img.id} className="break-inside-avoid">
              <button
                type="button"
                onClick={(e) => open(i, e.currentTarget)}
                className={`group relative block w-full overflow-hidden rounded-[3px] bg-limestone text-left ${layout === "masonry" ? "reveal" : "h-full"}`}
                aria-label={`Bild vergrößern: ${img.alt}`}
              >
                <Img
                  img={img}
                  sizes={defaultSizes}
                  className={`w-full transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.03] ${layout === "masonry" ? "h-auto" : "aspect-[4/3] h-full object-cover"}`}
                />
                {(img.caption || img.placeName) && (
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-atlantic-deep/80 to-transparent p-4 pt-12 text-[0.9375rem] text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                    {img.placeName && <span className="block font-semibold">{img.placeName}</span>}
                    <span className="font-serif text-white/85">{img.caption}</span>
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      <dialog
        ref={dialog}
        onClose={close}
        onClick={(e) => e.target === e.currentTarget && close()}
        aria-label="Bildansicht"
        className="m-0 h-[100dvh] max-h-none w-screen max-w-none bg-transparent p-0 text-mist backdrop:bg-atlantic-deep/95 backdrop:backdrop-blur-md"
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
            <div className="flex items-center justify-between px-4 py-3 sm:px-6">
              <span aria-live="polite" className="text-[0.9375rem] tabular-nums text-mist/60">
                <span className="text-mist">{String(index! + 1).padStart(2, "0")}</span> / {String(images.length).padStart(2, "0")}
              </span>
              <button type="button" onClick={close} className="grid h-11 w-11 place-items-center rounded-full transition-[transform,background-color] duration-150 ease-out hover:bg-white/10 active:scale-95" aria-label="Schließen" autoFocus>
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>
            <figure className="relative flex min-h-0 flex-1 animate-[lightbox-in_220ms_var(--ease-out)] flex-col items-center justify-center px-2 sm:px-20" onClick={(e) => e.target === e.currentTarget && close()}>
              <picture className="contents">
                <source type="image/avif" srcSet={srcSet(current, "avif")} sizes="100vw" />
                <source type="image/webp" srcSet={srcSet(current, "webp")} sizes="100vw" />
                <img
                  key={current.id}
                  src={mediaUrl(current, current.widths[current.widths.length - 1], "webp")}
                  alt={current.alt}
                  className="max-h-full min-h-0 max-w-full rounded-[3px] object-contain shadow-[0_30px_80px_-20px_rgba(0,0,0,.6)]"
                  style={{ backgroundColor: current.color }}
                />
              </picture>
              <figcaption className="max-w-2xl px-4 pb-6 pt-5 text-center">
                {current.placeName && <span className="block font-semibold">{current.placeName}</span>}
                <span className="font-serif text-mist/80">{current.caption || current.alt}</span>
                {current.tripTitle && <span className="mt-1 block text-[0.8125rem] text-surf">{current.tripTitle}</span>}
              </figcaption>
            </figure>
            {images.length > 1 && (
              <>
                <button type="button" onClick={() => step(-1)} aria-label="Vorheriges Bild" className="absolute left-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-white/20 transition-[transform,background-color] duration-150 ease-out hover:bg-white/10 active:scale-95 sm:grid">
                  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M15 5l-7 7 7 7" /></svg>
                </button>
                <button type="button" onClick={() => step(1)} aria-label="Nächstes Bild" className="absolute right-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-white/20 transition-[transform,background-color] duration-150 ease-out hover:bg-white/10 active:scale-95 sm:grid">
                  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M9 5l7 7-7 7" /></svg>
                </button>
              </>
            )}
          </div>
        )}
        <style>{`@keyframes lightbox-in{from{opacity:0;transform:scale(.97)}to{opacity:1;transform:none}}`}</style>
      </dialog>
    </>
  );
}
