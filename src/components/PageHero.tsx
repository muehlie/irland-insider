import type { MediaImage } from "@/lib/types";
import { Picture } from "./Picture";

/** Großer Seitenkopf mit Foto (transparenter Header darüber via data-hero). */
export function PageHero({ eyebrow, title, intro, image, children }: { eyebrow?: string; title: string; intro?: string; image?: MediaImage; children?: React.ReactNode }) {
  return (
    <section data-hero className="relative isolate flex min-h-[62svh] items-end overflow-hidden bg-moss-950 pb-14 pt-32 text-white sm:min-h-[70svh]">
      {image && <Picture image={image} priority sizes="100vw" className="absolute inset-0 -z-10" imgClassName="h-full w-full object-cover" />}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-moss-950/85 via-moss-950/25 to-moss-950/35" />
      <div className="container-page">
        {eyebrow && <p className="eyebrow text-gold-light">{eyebrow}</p>}
        <h1 className="h-display mt-3 max-w-4xl text-4xl sm:text-6xl">{title}</h1>
        {intro && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/85">{intro}</p>}
        {children}
      </div>
    </section>
  );
}

export function SimpleHeader({ eyebrow, title, intro }: { eyebrow?: string; title: string; intro?: string }) {
  return (
    <header className="texture-linen pb-12 pt-36">
      <div className="container-page">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="h-display mt-3 text-4xl text-moss-950 sm:text-6xl">{title}</h1>
        {intro && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-stone-soft">{intro}</p>}
      </div>
    </header>
  );
}
