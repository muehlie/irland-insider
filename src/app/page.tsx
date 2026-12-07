import Link from "next/link";
import { HeroJourney } from "@/components/HeroJourney";
import { TripCard } from "@/components/TripCard";
import { Gallery } from "@/components/Gallery";
import { MiniMap } from "@/components/MiniMap";
import { Picture } from "@/components/Picture";
import { Divider } from "@/components/Ornament";
import { getContext, toGalleryItems, tripsForPlace, coverOf } from "@/lib/queries";
import { renderMarkdown } from "@/lib/markdown";

export const revalidate = 3600;

/** Optional: Pfad zu einem eigenen Anflug-Video (z. B. "/hero/flight.mp4"), das per Scroll gesteuert wird. */
const HERO_VIDEO: string | null = null;

export default async function HomePage() {
  const ctx = await getContext();
  const { db, trips } = ctx;
  const latest = trips.slice(0, 3);
  const impressions = toGalleryItems(ctx, ctx.publicImages.filter((i) => i.featured).slice(0, 9));
  const welcome = db.pages.home;
  const favorites = db.places.filter((p) => p.favorite);
  const welcomeImages = ctx.publicImages.filter((i) => i.featured);
  const welcomeMain = welcomeImages.find((i) => i.height > i.width) ?? welcomeImages.find((i) => i.categories.includes("Geschichte")) ?? welcomeImages[0];
  const welcomeSmall = welcomeImages.find((i) => i.id !== welcomeMain?.id && i.categories.includes("Tiere")) ?? welcomeImages[1];

  const pick = (id: string | null | undefined, i: number) => coverOf(ctx, id) ?? ctx.publicImages[i];
  const discover = [
    { href: "/allgemeines", title: "Allgemeines", text: "Land und Leute, Geschichte, Musik, Sprache und Wetter.", img: pick(db.pages.allgemeines.sections.find((s) => s.imageId)?.imageId, 0) },
    { href: "/reiseblog", title: "Reiseblog", text: "Meine Reisen Tag für Tag – mit Geschichten und Fotos.", img: pick(trips[0]?.coverImageId, 1) },
    { href: "/nuetzliche-infos", title: "Nützliche Infos", text: "Anreise, Mietwagen, Linksverkehr, Unterkünfte, Pubs.", img: pick(db.pages.infos.sections.find((s) => s.imageId)?.imageId, 12) },
    { href: "/karte", title: "Karte", text: "Alle besuchten und fotografierten Orte auf einen Blick.", img: pick(favorites.find((p) => p.coverImageId)?.coverImageId, 3) },
  ];

  return (
    <main>
      <HeroJourney videoSrc={HERO_VIDEO} />

      {/* Willkommen */}
      <section id="willkommen" className="relative scroll-mt-0 bg-cream py-24 sm:py-32">
        <div className="container-page grid items-center gap-14 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="eyebrow">Céad míle fáilte</p>
            <h2 className="h-display mt-4 text-4xl text-moss-950 sm:text-5xl">{welcome.title || "Willkommen"}</h2>
            <div className="prose-irl mt-8 max-w-xl" dangerouslySetInnerHTML={{ __html: renderMarkdown(welcome.intro) }} />
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/reiseblog" className="btn-primary">Zu den Reisen</Link>
              <Link href="/galerie" className="btn-ghost">Alle Fotos</Link>
            </div>
          </div>
          <div className="relative">
            {welcomeMain && (
              <Picture image={welcomeMain} sizes="(min-width:1024px) 45vw, 100vw" className="block overflow-hidden rounded-[2rem]" imgClassName="aspect-[4/5] w-full object-cover" />
            )}
            {welcomeSmall && (
              <Picture
                image={welcomeSmall}
                sizes="240px"
                className="absolute -bottom-10 -left-6 hidden w-56 overflow-hidden rounded-2xl border-[6px] border-cream shadow-xl sm:block"
                imgClassName="aspect-square w-full object-cover"
              />
            )}
          </div>
        </div>
      </section>

      {/* Neueste Reisen */}
      <section className="texture-linen py-24 sm:py-28" aria-labelledby="neueste-reisen">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">Reiseblog</p>
              <h2 id="neueste-reisen" className="h-display mt-3 text-4xl text-moss-950 sm:text-5xl">Neueste Reisen</h2>
            </div>
            <Link href="/reiseblog" className="btn-ghost">Alle Reiseberichte</Link>
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {latest.map((t) => (
              <TripCard key={t.id} trip={t} cover={coverOf(ctx, t.coverImageId)} />
            ))}
          </div>
        </div>
      </section>

      {/* Impressionen */}
      <section className="bg-cream py-24 sm:py-28" aria-labelledby="impressionen">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <Divider />
            <h2 id="impressionen" className="h-display mt-6 text-4xl text-moss-950 sm:text-5xl">Impressionen</h2>
            <p className="mt-4 text-stone-soft">Momente, die ich mit nach Hause genommen habe. Ein Klick vergrößert das Bild.</p>
          </div>
          <div className="mt-14">
            <Gallery images={impressions} layout="masonry" />
          </div>
          <div className="mt-10 text-center">
            <Link href="/galerie" className="btn-primary">Zur Bildergalerie</Link>
          </div>
        </div>
      </section>

      {/* Lieblingsorte */}
      <section className="relative overflow-hidden bg-moss-900 py-24 text-cream sm:py-28" aria-labelledby="lieblingsorte">
        <div className="container-page grid items-center gap-14 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <p className="eyebrow text-gold-light">Lieblingsorte</p>
            <h2 id="lieblingsorte" className="h-display mt-3 text-4xl sm:text-5xl">Orte, die mir ans Herz gewachsen sind</h2>
            <ul className="mt-10 grid gap-x-8 gap-y-1 sm:grid-cols-2" role="list">
              {favorites.map((p) => {
                const trip = tripsForPlace(ctx, p)[0];
                return (
                  <li key={p.id}>
                    <Link href={trip ? `/reiseblog/${trip.slug}#ort-${p.slug}` : `/galerie?ort=${p.slug}`} className="group flex items-baseline justify-between gap-3 border-b border-cream/10 py-3">
                      <span className="font-serif text-lg group-hover:text-gold-light">{p.name}</span>
                      <span className="text-xs text-cream/50">{p.region}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <Link href="/karte" className="btn-light mt-10">Interaktive Karte öffnen</Link>
          </div>
          <div className="mx-auto w-full max-w-md">
            <MiniMap
              points={favorites.map((p) => {
                const trip = tripsForPlace(ctx, p)[0];
                return { id: p.id, name: p.name, lat: p.lat, lng: p.lng, href: trip ? `/reiseblog/${trip.slug}#ort-${p.slug}` : `/galerie?ort=${p.slug}` };
              })}
            />
          </div>
        </div>
      </section>

      {/* Irland entdecken */}
      <section className="bg-cream py-24 sm:py-28" aria-labelledby="entdecken">
        <div className="container-page">
          <p className="eyebrow">Irland entdecken</p>
          <h2 id="entdecken" className="h-display mt-3 text-4xl text-moss-950 sm:text-5xl">Wohin soll die Reise gehen?</h2>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {discover.map((d) => (
              <Link key={d.href} href={d.href} className="group card-hover relative isolate flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-2xl p-6 text-white">
                {d.img && <Picture image={d.img} sizes="(min-width:1024px) 25vw, 50vw" className="absolute inset-0 -z-10" imgClassName="h-full w-full object-cover transition-transform duration-[1.4s] group-hover:scale-105" alt="" />}
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-moss-950/90 via-moss-950/30 to-transparent" />
                <h3 className="font-serif text-2xl">{d.title}</h3>
                <p className="mt-2 text-sm text-white/80">{d.text}</p>
                <span className="mt-4 h-px w-10 bg-gold transition-all duration-500 group-hover:w-20" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
