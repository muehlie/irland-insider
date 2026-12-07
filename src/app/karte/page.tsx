import type { Metadata } from "next";
import { SimpleHeader } from "@/components/PageHero";
import { IrelandMap, type MapPlace } from "@/components/IrelandMap";
import { getContext, imagesForPlace, tripsForPlace, visiblePlaces } from "@/lib/queries";
import { mediaUrl } from "@/lib/media";
import { GA } from "@/lib/irish";

export const metadata: Metadata = {
  title: "Irland-Karte",
  description: "Interaktive Karte aller Orte, die ich in Irland besucht und fotografiert habe – mit Fotos und Links zu den Reiseberichten.",
  alternates: { canonical: "/karte" },
};

type Props = { searchParams: Promise<{ ort?: string }> };

export default async function MapPage({ searchParams }: Props) {
  const { ort } = await searchParams;
  const ctx = await getContext();
  const places: MapPlace[] = visiblePlaces(ctx).map((p) => {
    const imgs = imagesForPlace(ctx, p);
    const cover = (p.coverImageId && ctx.imageById.get(p.coverImageId)) || imgs[0];
    return {
      id: p.id,
      slug: p.slug,
      name: p.name,
      region: p.region,
      lat: p.lat,
      lng: p.lng,
      description: p.description,
      categories: p.categories,
      thumb: cover ? mediaUrl(cover, cover.widths[0], "webp") : null,
      thumbAlt: cover?.alt ?? "",
      imageCount: imgs.length,
      trips: tripsForPlace(ctx, p).map((t) => ({ slug: t.slug, title: t.title })),
    };
  });

  return (
    <main>
      <SimpleHeader ga={GA.map} kicker={`${places.length} Orte`} title="Meine Orte in Irland" intro="Jeder Punkt ist ein Ort, an dem ich unterwegs war und fotografiert habe. Filtere nach Reise, Region oder Thema." />
      <section className="pb-28">
        <div className="container-page">
          <IrelandMap places={places} initialSlug={ort} />
        </div>
      </section>
    </main>
  );
}
