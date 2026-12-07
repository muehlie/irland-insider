import type { ContentPage, MediaImage } from "@/lib/types";
import { renderMarkdown } from "@/lib/markdown";
import { Picture } from "./Picture";

/** Themen-Sprungleiste einer redaktionellen Seite. */
export function SectionNav({ page }: { page: ContentPage }) {
  return (
    <nav aria-label="Themen" className="sticky top-[var(--header-h)] z-30 -mx-5 border-y border-ink/10 bg-mist/85 backdrop-blur-xl sm:-mx-8 lg:-mx-12">
      <ul className="flex gap-1 overflow-x-auto px-5 py-2.5 [scrollbar-width:none] sm:px-8 lg:px-12 [&::-webkit-scrollbar]:hidden" role="list">
        {page.sections.map((s, i) => (
          <li key={s.id} className="shrink-0">
            <a href={`#${s.id}`} className="flex items-baseline gap-2 rounded-full px-3.5 py-1.5 text-[0.9375rem] text-ink transition-colors duration-150 hover:bg-ink/[0.06]">
              <span className="text-[0.75rem] tabular-nums text-ink-soft">{String(i + 1).padStart(2, "0")}</span>
              {s.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Erzählende Abschnitte mit großen Fotos, abwechselnd links und rechts. */
export function StorySections({ page, images }: { page: ContentPage; images: Map<string, MediaImage> }) {
  return (
    <div className="py-16 sm:py-24">
      {page.sections.map((s, i) => {
        const img = s.imageId ? images.get(s.imageId) : undefined;
        const flip = i % 2 === 1;
        return (
          <section key={s.id} id={s.id} className="scroll-mt-36 border-t border-ink/12 py-14 first:border-t-0 first:pt-0 sm:py-20" aria-labelledby={`${s.id}-t`}>
            <div className={`grid gap-10 ${img ? "lg:grid-cols-12 lg:items-start lg:gap-12" : "lg:grid-cols-12"}`}>
              <div className={img ? `lg:col-span-5 ${flip ? "lg:order-2 lg:col-start-8" : ""}` : "lg:col-span-7 lg:col-start-4"}>
                <p className="text-[0.9375rem] tabular-nums text-ink-soft">{String(i + 1).padStart(2, "0")}</p>
                <h2 id={`${s.id}-t`} className="h-section mt-3 text-[clamp(2rem,3.6vw,3.25rem)] text-ink">{s.title}</h2>
                <div className="prose-irl mt-6" dangerouslySetInnerHTML={{ __html: renderMarkdown(s.body) }} />
              </div>
              {img && (
                <Picture
                  image={img}
                  sizes="(min-width:1024px) 55vw, 100vw"
                  className={`reveal block overflow-hidden rounded-[3px] lg:col-span-7 ${flip ? "lg:order-1 lg:col-start-1" : ""}`}
                  imgClassName="aspect-[4/3] w-full object-cover"
                />
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

/** Nachschlage-Abschnitte (Nützliche Infos): kompakt, in Spalten, ohne Kartenoptik. */
export function CardSections({ page, images }: { page: ContentPage; images: Map<string, MediaImage> }) {
  return (
    <div className="grid gap-x-10 py-14 md:grid-cols-2 xl:grid-cols-3">
      {page.sections.map((s, i) => {
        const img = s.imageId ? images.get(s.imageId) : undefined;
        return (
          <section key={s.id} id={s.id} className="scroll-mt-36 border-t border-ink/15 py-8" aria-labelledby={`${s.id}-t`}>
            {img && <Picture image={img} sizes="(min-width:1280px) 30vw, (min-width:768px) 45vw, 100vw" className="mb-6 block overflow-hidden rounded-[3px]" imgClassName="aspect-[16/9] w-full object-cover" />}
            <div className="flex items-baseline gap-3">
              <span className="text-[0.8125rem] tabular-nums text-ink-soft">{String(i + 1).padStart(2, "0")}</span>
              <h2 id={`${s.id}-t`} className="h-section text-[1.6rem] text-ink">{s.title}</h2>
            </div>
            <div className="prose-irl mt-4 text-[1.03rem]" dangerouslySetInnerHTML={{ __html: renderMarkdown(s.body) }} />
          </section>
        );
      })}
    </div>
  );
}

export function LegalSections({ page }: { page: ContentPage }) {
  return (
    <div className="mx-auto max-w-3xl space-y-12 pb-24 pt-4">
      {page.intro && <div className="prose-irl" dangerouslySetInnerHTML={{ __html: renderMarkdown(page.intro) }} />}
      {page.sections.map((s) => (
        <section key={s.id} id={s.id} className="border-t border-ink/12 pt-8" aria-labelledby={`${s.id}-t`}>
          <h2 id={`${s.id}-t`} className="h-section text-[1.6rem] text-ink">{s.title}</h2>
          {/* Zeilenumbrüche (z. B. Anschrift) bleiben erhalten */}
          <div className="prose-irl mt-3" dangerouslySetInnerHTML={{ __html: renderMarkdown(s.body.replace(/\n(?!\n|-|\d+\.)/g, "  \n").replace(/  \n/g, "<<BR>>")).replace(/&lt;&lt;BR&gt;&gt;/g, "<br>") }} />
        </section>
      ))}
    </div>
  );
}
