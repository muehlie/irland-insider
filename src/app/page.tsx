import Link from "next/link";
import { HeroJourney } from "@/components/HeroJourney";
import { TripRow } from "@/components/TripCard";
import { Gallery } from "@/components/Gallery";
import { Picture } from "@/components/Picture";
import { Fingerposts, type Sign } from "@/components/Fingerposts";
import { Favorites } from "@/components/Favorites";
import { getContext, toGalleryItems, tripsForPlace, coverOf, visiblePlaces } from "@/lib/queries";
import { renderMarkdown } from "@/lib/markdown";
import { GA } from "@/lib/irish";

export const revalidate = 3600;

/** Optional: Pfad zu einem eigenen Anflug-Video (z. B. "/hero/flight.mp4"), das per Scroll gesteuert wird. */
const HERO_VIDEO: string | null = null;

export default async function HomePage() {
  const ctx = await getContext();
  const { db, trips } = ctx;
  const latest = trips.slice(0, 3);
  const impressions = toGalleryItems(ctx, ctx.publicImages.filter((i) => i.featured).slice(0, 10));
  const welcome = db.pages.home;
  const favorites = db.places.filter((p) => p.favorite);
  const welcomeImages = ctx.publicImages.filter((i) => i.featured);
  const welcomeMain = welcomeImages.find((i) => i.height > i.width) ?? welcomeImages.find((i) => i.categories.includes("Geschichte")) ?? welcomeImages[0];
  const welcomeSmall = welcomeImages.find((i) => i.id !== welcomeMain?.id && i.categories.includes("Tiere")) ?? welcomeImages[1];
  const placeName = (id: string | null | undefined) => (id ? ctx.placeById.get(id)?.name : undefined);
  const landscape = ctx.publicImages.find((i) => i.width > i.height && i.categories.includes("Straßen")) ?? ctx.publicImages.find((i) => i.width > i.height && i.categories.includes("Landschaften"));

  const signs: Sign[] = [
    { href: "/reiseblog", ga: GA.blog, title: "Reiseblog", count: trips.length, unit: ["Reise", "Reisen"] },
    { href: "/galerie", ga: GA.gallery, title: "Galerie", count: ctx.publicImages.length, unit: ["Foto", "Fotos"] },
    { href: "/karte", ga: GA.map, title: "Karte", count: visiblePlaces(ctx).length, unit: ["Ort", "Orte"] },
    { href: "/allgemeines", ga: GA.general, title: "Allgemeines", count: db.pages.allgemeines.sections.length, unit: ["Thema", "Themen"] },
    { href: "/nuetzliche-infos", ga: GA.info, title: "Nützliche Infos", count: db.pages.infos.sections.length, unit: ["Tipp", "Tipps"] },
  ];

  return (
    <main>
      <HeroJourney videoSrc={HERO_VIDEO} />

      {/* Willkommen */}
      <section id="willkommen" className="relative scroll-mt-0 py-24 sm:py-36">
        <div className="container-page grid gap-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-24">
          <div>
            <p lang="ga" className="ga text-[clamp(2.5rem,6vw,5.25rem)] leading-[0.95] text-atlantic-light">{GA.welcome}</p>
            <p className="mt-4 text-[0.9375rem] text-ink-soft">{GA.welcomeDe} – der irische Willkommensgruß</p>
            <h2 className="h-section mt-14 text-[clamp(1.9rem,3.2vw,2.75rem)] text-ink">{welcome.title || "Willkommen"}</h2>
            <div className="prose-irl mt-6 max-w-[34rem] text-[1.2rem]" dangerouslySetInnerHTML={{ __html: renderMarkdown(welcome.intro) }} />
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/reiseblog" className="btn-primary">Zu den Reisen</Link>
              <Link href="/galerie" className="btn-ghost">Alle Fotos</Link>
            </div>
          </div>
          <div className="relative self-start sm:mb-20 lg:pt-10">
            {welcomeMain && (
              <figure className="ml-auto w-full sm:w-[80%]">
                <Picture image={welcomeMain} sizes="(min-width:1024px) 38vw, 90vw" className="reveal block overflow-hidden rounded-[3px]" imgClassName="aspect-[4/5] w-full object-cover" />
                {placeName(welcomeMain.placeId) && <figcaption className="mt-2.5 text-[0.875rem] text-ink-soft">{placeName(welcomeMain.placeId)}</figcaption>}
              </figure>
            )}
            {welcomeSmall && (
              <figure className="absolute -bottom-20 left-0 hidden w-[40%] sm:block">
                <Picture image={welcomeSmall} sizes="240px" className="reveal block overflow-hidden rounded-[3px] shadow-[0_0_0_8px_var(--color-mist)]" imgClassName="aspect-square w-full object-cover" />
                {placeName(welcomeSmall.placeId) && <figcaption className="mt-2.5 text-[0.875rem] text-ink-soft">{placeName(welcomeSmall.placeId)}</figcaption>}
              </figure>
            )}
          </div>
        </div>
      </section>

      {/* Neueste Reisen */}
      <section className="pb-24 sm:pb-32" aria-labelledby="neueste-reisen">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-6 pb-10">
            <div>
              <p lang="ga" className="ga text-lg text-atlantic-light">{GA.latest}</p>
              <h2 id="neueste-reisen" className="h-display mt-2 text-[clamp(2.5rem,5vw,4.5rem)] text-ink">Neueste Reisen</h2>
            </div>
            <Link href="/reiseblog" className="btn-ghost">Alle Reiseberichte</Link>
          </div>
          <div className="border-b border-ink/15">
            {latest.map((t, i) => (
              <TripRow key={t.id} trip={t} index={i} cover={coverOf(ctx, t.coverImageId)} />
            ))}
          </div>
        </div>
      </section>

      {/* Impressionen */}
      <section className="bg-limestone/60 py-24 sm:py-32" aria-labelledby="impressionen">
        <div className="container-page flex flex-wrap items-end justify-between gap-6">
          <div>
            <p lang="ga" className="ga text-lg text-atlantic-light">{GA.photos}</p>
            <h2 id="impressionen" className="h-display mt-2 text-[clamp(2.5rem,5vw,4.5rem)] text-ink">Impressionen</h2>
          </div>
          <p className="max-w-sm font-serif text-lg text-ink-soft">Momente, die ich mit nach Hause genommen habe. Ein Klick öffnet das Bild in voller Größe.</p>
        </div>
        <div className="mt-12">
          <Gallery images={impressions} layout="strip" />
        </div>
      </section>

      {/* Lieblingsorte */}
      <section className="contours relative overflow-hidden bg-atlantic py-24 text-mist sm:py-32" aria-labelledby="lieblingsorte">
        <div className="container-page">
          <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p lang="ga" className="ga text-lg text-gorse">{GA.favorites}</p>
              <h2 id="lieblingsorte" className="h-display mt-2 max-w-3xl text-[clamp(2.5rem,5vw,4.5rem)]">Orte, die mir ans Herz gewachsen sind</h2>
            </div>
            <Link href="/karte" className="btn-gorse">Zur interaktiven Karte</Link>
          </div>
          <Favorites
            places={favorites.map((p) => {
              const trip = tripsForPlace(ctx, p)[0];
              return { id: p.id, name: p.name, region: p.region, lat: p.lat, lng: p.lng, href: trip ? `/reiseblog/${trip.slug}#ort-${p.slug}` : `/galerie?ort=${p.slug}` };
            })}
          />
        </div>
      </section>

      {/* Wegweiser */}
      <Fingerposts signs={signs} image={landscape} ga={GA.where} title="Wohin soll die Reise gehen?" />
    </main>
  );
}
