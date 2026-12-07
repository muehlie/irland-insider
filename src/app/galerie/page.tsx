import type { Metadata } from "next";
import Link from "next/link";
import { Gallery } from "@/components/Gallery";
import { SimpleHeader } from "@/components/PageHero";
import { getContext, toGalleryItems } from "@/lib/queries";
import { GA, regionGa } from "@/lib/irish";

export const metadata: Metadata = {
  title: "Bildergalerie",
  description: "Fotos aus Irland – sortiert nach Reisen, Orten und Kategorien wie Landschaften, Küsten, Klöster und Straßen.",
  alternates: { canonical: "/galerie" },
};

type Props = { searchParams: Promise<{ reise?: string; ort?: string; kategorie?: string }> };

export default async function GalleryPage({ searchParams }: Props) {
  const sp = await searchParams;
  const ctx = await getContext();
  const trip = ctx.trips.find((t) => t.slug === sp.reise);
  const place = ctx.db.places.find((p) => p.slug === sp.ort);
  const category = sp.kategorie;

  const images = ctx.publicImages
    .filter((i) => (trip ? i.tripId === trip.id : true))
    .filter((i) => (place ? i.placeId === place.id : true))
    .filter((i) => (category ? i.categories.includes(category) : true));

  const usedCategories = [...new Set(ctx.publicImages.flatMap((i) => i.categories))].sort((a, b) => a.localeCompare(b, "de"));
  const placesWithImages = ctx.db.places.filter((p) => ctx.publicImages.some((i) => i.placeId === p.id));

  const href = (patch: Record<string, string | undefined>) => {
    const q = new URLSearchParams();
    const next = { reise: sp.reise, ort: sp.ort, kategorie: sp.kategorie, ...patch };
    for (const [k, v] of Object.entries(next)) if (v) q.set(k, v);
    const s = q.toString();
    return s ? `/galerie?${s}` : "/galerie";
  };

  const Chip = ({ active, to, children }: { active: boolean; to: string; children: React.ReactNode }) => (
    <Link
      href={to}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={`rounded-full border px-3.5 py-1.5 text-[0.9375rem] transition-[transform,background-color,border-color,color] duration-150 ease-out active:scale-[0.97] ${
        active ? "border-atlantic bg-atlantic text-mist" : "border-ink/15 text-ink hover:border-ink/50"
      }`}
    >
      {children}
    </Link>
  );

  return (
    <main>
      <SimpleHeader
        ga={place ? regionGa(place.region) ?? GA.gallery : GA.gallery}
        kicker={place ? place.region : `${ctx.publicImages.length} Fotos`}
        title={place ? place.name : trip ? trip.title : "Irland in Bildern"}
        intro={place ? place.description : "Alle Fotos meiner Reisen. Filtere nach Reise, Ort oder Thema – ein Klick öffnet das Bild in voller Größe."}
      />
      <section className="pb-28">
        <div className="container-page">
          <div className="divide-y divide-ink/10 border-y border-ink/15" role="group" aria-label="Filter">
            <div className="flex flex-wrap items-center gap-2 py-3.5">
              <span className="label w-24">Reise</span>
              <Chip active={!trip} to={href({ reise: undefined })}>Alle</Chip>
              {ctx.trips.map((t) => (
                <Chip key={t.id} active={trip?.id === t.id} to={href({ reise: t.slug })}>{t.title}</Chip>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2 py-3.5">
              <span className="label w-24">Kategorie</span>
              <Chip active={!category} to={href({ kategorie: undefined })}>Alle</Chip>
              {usedCategories.map((c) => (
                <Chip key={c} active={category === c} to={href({ kategorie: c })}>{c}</Chip>
              ))}
            </div>
            <details className="group py-3.5" open={!!place}>
              <summary className="label cursor-pointer list-none">
                <span className="inline-flex items-center gap-2">Orte <span className="transition-transform duration-200 ease-[var(--ease-out)] group-open:rotate-90">›</span></span>
              </summary>
              <div className="mt-3 flex flex-wrap gap-2 sm:pl-[6.5rem]">
                <Chip active={!place} to={href({ ort: undefined })}>Alle Orte</Chip>
                {placesWithImages.map((p) => (
                  <Chip key={p.id} active={place?.id === p.id} to={href({ ort: p.slug })}>{p.name}</Chip>
                ))}
              </div>
            </details>
          </div>

          <p className="mt-8 text-[0.9375rem] tabular-nums text-ink-soft" aria-live="polite">{images.length} {images.length === 1 ? "Bild" : "Bilder"}</p>
          <div className="mt-4">
            {images.length > 0 ? <Gallery images={toGalleryItems(ctx, images)} layout="masonry" /> : <p className="py-16 text-center font-serif text-lg text-ink-soft">Keine Bilder für diese Auswahl. Nimm einen Filter heraus, um mehr zu sehen.</p>}
          </div>
        </div>
      </section>
    </main>
  );
}
