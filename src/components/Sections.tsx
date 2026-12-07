import type { ContentPage, MediaImage } from "@/lib/types";
import { renderMarkdown } from "@/lib/markdown";
import { Picture } from "./Picture";

/** Abschnittsweise Darstellung einer redaktionellen Seite (Allgemeines, Nützliche Infos, Rechtliches). */
export function SectionNav({ page }: { page: ContentPage }) {
  return (
    <nav aria-label="Themen" className="sticky top-[var(--header-h)] z-30 -mx-5 border-b border-moss-800/10 bg-cream/90 backdrop-blur sm:-mx-8">
      <ul className="flex gap-1 overflow-x-auto px-5 py-3 [scrollbar-width:none] sm:px-8" role="list">
        {page.sections.map((s) => (
          <li key={s.id} className="shrink-0">
            <a href={`#${s.id}`} className="block rounded-full px-3.5 py-1.5 text-sm text-moss-900 hover:bg-moss-100">{s.title}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function StorySections({ page, images }: { page: ContentPage; images: Map<string, MediaImage> }) {
  return (
    <div className="space-y-24 py-16 sm:py-24">
      {page.sections.map((s, i) => {
        const img = s.imageId ? images.get(s.imageId) : undefined;
        return (
          <section key={s.id} id={s.id} className="scroll-mt-36" aria-labelledby={`${s.id}-t`}>
            <div className={`grid items-center gap-10 ${img ? "lg:grid-cols-2" : ""}`}>
              {img && (
                <Picture
                  image={img}
                  sizes="(min-width:1024px) 45vw, 100vw"
                  className={`block overflow-hidden rounded-3xl ${i % 2 ? "lg:order-2" : ""}`}
                  imgClassName="aspect-[4/3] w-full object-cover"
                />
              )}
              <div className={img ? "" : "mx-auto max-w-3xl"}>
                <p className="eyebrow">{String(i + 1).padStart(2, "0")}</p>
                <h2 id={`${s.id}-t`} className="h-display mt-2 text-3xl text-moss-950 sm:text-4xl">{s.title}</h2>
                <div className="prose-irl mt-5" dangerouslySetInnerHTML={{ __html: renderMarkdown(s.body) }} />
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}

export function CardSections({ page, images }: { page: ContentPage; images: Map<string, MediaImage> }) {
  return (
    <div className="grid gap-6 py-14 md:grid-cols-2 xl:grid-cols-3">
      {page.sections.map((s) => {
        const img = s.imageId ? images.get(s.imageId) : undefined;
        return (
          <section key={s.id} id={s.id} className="scroll-mt-36 overflow-hidden rounded-2xl bg-white shadow-[0_1px_2px_rgba(20,34,25,.05),0_10px_30px_-16px_rgba(20,34,25,.2)]" aria-labelledby={`${s.id}-t`}>
            {img && <Picture image={img} sizes="(min-width:1280px) 33vw, (min-width:768px) 50vw, 100vw" imgClassName="aspect-[16/9] w-full object-cover" />}
            <div className="p-6 sm:p-7">
              <h2 id={`${s.id}-t`} className="font-serif text-2xl text-moss-950">{s.title}</h2>
              <div className="prose-irl mt-3 text-[0.98rem]" dangerouslySetInnerHTML={{ __html: renderMarkdown(s.body) }} />
            </div>
          </section>
        );
      })}
    </div>
  );
}

export function LegalSections({ page }: { page: ContentPage }) {
  return (
    <div className="mx-auto max-w-3xl space-y-10 py-16">
      {page.intro && <div className="prose-irl" dangerouslySetInnerHTML={{ __html: renderMarkdown(page.intro) }} />}
      {page.sections.map((s) => (
        <section key={s.id} id={s.id} aria-labelledby={`${s.id}-t`}>
          <h2 id={`${s.id}-t`} className="font-serif text-2xl text-moss-950">{s.title}</h2>
          {/* Zeilenumbrüche (z. B. Anschrift) bleiben erhalten */}
          <div className="prose-irl mt-3" dangerouslySetInnerHTML={{ __html: renderMarkdown(s.body.replace(/\n(?!\n|-|\d+\.)/g, "  \n").replace(/  \n/g, "<<BR>>")).replace(/&lt;&lt;BR&gt;&gt;/g, "<br>") }} />
        </section>
      ))}
    </div>
  );
}
