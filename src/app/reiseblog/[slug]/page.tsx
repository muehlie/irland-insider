import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/PageHero";
import { Gallery } from "@/components/Gallery";
import { Divider } from "@/components/Ornament";
import { MiniMap } from "@/components/MiniMap";
import { getContext, toGalleryItems, coverOf } from "@/lib/queries";
import { readDb, isPublished } from "@/lib/db";
import { renderMarkdown, plainText } from "@/lib/markdown";
import { fmtRange, fmtWeekday, fmtCoord, fmtDate, siteUrl } from "@/lib/format";
import { mediaUrl, bestWidth } from "@/lib/media";
import type { Place } from "@/lib/types";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  const db = await readDb();
  return db.trips.filter((t) => isPublished(t)).map((t) => ({ slug: t.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const ctx = await getContext();
  const trip = ctx.trips.find((t) => t.slug === slug);
  if (!trip) return {};
  const cover = coverOf(ctx, trip.coverImageId);
  const description = trip.excerpt || plainText(trip.intro);
  return {
    title: trip.title,
    description,
    alternates: { canonical: `/reiseblog/${trip.slug}` },
    openGraph: {
      type: "article",
      title: trip.title,
      description,
      url: `/reiseblog/${trip.slug}`,
      publishedTime: trip.publishDate,
      modifiedTime: trip.updatedAt,
      images: cover ? [{ url: mediaUrl(cover, bestWidth(cover, 1200), "webp"), width: bestWidth(cover, 1200), alt: cover.alt }] : undefined,
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function TripPage({ params }: Props) {
  const { slug } = await params;
  const ctx = await getContext();
  const trip = ctx.trips.find((t) => t.slug === slug);
  if (!trip) notFound();

  const cover = coverOf(ctx, trip.coverImageId);
  const allPlaceIds = [...new Set(trip.days.flatMap((d) => d.placeIds))];
  const places = allPlaceIds.map((id) => ctx.placeById.get(id)).filter(Boolean) as Place[];
  const idx = ctx.trips.findIndex((t) => t.id === trip.id);
  const newer = ctx.trips[idx - 1];
  const older = ctx.trips[idx + 1];
  const usedInDays = new Set(trip.days.flatMap((d) => d.imageIds));
  const moreImages = ctx.db.images.filter((i) => i.tripId === trip.id && !usedInDays.has(i.id));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: trip.title,
    description: trip.excerpt,
    datePublished: trip.publishDate,
    dateModified: trip.updatedAt,
    image: cover ? siteUrl() + mediaUrl(cover, bestWidth(cover, 1200), "webp") : undefined,
    mainEntityOfPage: `${siteUrl()}/reiseblog/${trip.slug}`,
    contentLocation: places.map((p) => ({ "@type": "Place", name: p.name, geo: { "@type": "GeoCoordinates", latitude: p.lat, longitude: p.lng } })),
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageHero eyebrow={trip.regions.join(" · ")} title={trip.title} intro={trip.subtitle} image={cover}>
        <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-3 text-sm text-white/85">
          <div>
            <dt className="text-xs uppercase tracking-[0.18em] text-white/55">Reisezeitraum</dt>
            <dd className="mt-1"><time dateTime={trip.startDate}>{fmtRange(trip.startDate, trip.endDate)}</time></dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.18em] text-white/55">Etappen</dt>
            <dd className="mt-1">{trip.days.length} Tage</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.18em] text-white/55">Orte</dt>
            <dd className="mt-1">{places.length}</dd>
          </div>
        </dl>
      </PageHero>

      <div className="container-page grid gap-12 py-16 lg:grid-cols-[220px_minmax(0,1fr)] lg:py-24">
        {/* Inhaltsverzeichnis */}
        <aside className="hidden lg:block">
          <nav aria-label="Reisetage" className="sticky top-28">
            <p className="eyebrow mb-4">Reisetage</p>
            <ol className="space-y-1 border-l border-moss-800/15">
              {trip.days.map((d, i) => (
                <li key={d.id}>
                  <a href={`#tag-${i + 1}`} className="-ml-px block border-l border-transparent py-1.5 pl-4 text-sm text-stone-soft hover:border-gold hover:text-moss-900">
                    <span className="text-xs text-gold">Tag {i + 1}</span>
                    <span className="block leading-snug">{d.title}</span>
                  </a>
                </li>
              ))}
              {places.length > 0 && (
                <li><a href="#orte" className="-ml-px block border-l border-transparent py-1.5 pl-4 text-sm text-stone-soft hover:border-gold hover:text-moss-900">Besuchte Orte</a></li>
              )}
            </ol>
          </nav>
        </aside>

        <article className="min-w-0">
          <div className="prose-irl max-w-[68ch] text-lg first-letter:float-left first-letter:mr-3 first-letter:font-serif first-letter:text-6xl first-letter:leading-[0.9] first-letter:text-moss-800" dangerouslySetInnerHTML={{ __html: renderMarkdown(trip.intro) }} />

          {trip.days.map((d, i) => {
            const imgs = d.imageIds.map((id) => ctx.imageById.get(id)).filter(Boolean) as NonNullable<ReturnType<typeof ctx.imageById.get>>[];
            const dayPlaces = d.placeIds.map((id) => ctx.placeById.get(id)).filter(Boolean) as Place[];
            return (
              <section key={d.id} id={`tag-${i + 1}`} className="mt-20 scroll-mt-28" aria-labelledby={`tag-${i + 1}-titel`}>
                <Divider className="mb-10 !justify-start" />
                <p className="eyebrow">
                  Tag {i + 1}
                  {d.date && <span className="ml-2 font-normal normal-case tracking-normal text-stone-soft">· {fmtWeekday(d.date)}</span>}
                </p>
                <h2 id={`tag-${i + 1}-titel`} className="h-display mt-2 text-3xl text-moss-950 sm:text-4xl">{d.title}</h2>
                <div className="prose-irl mt-6 max-w-[68ch]" dangerouslySetInnerHTML={{ __html: renderMarkdown(d.body) }} />
                {imgs.length > 0 && (
                  <div className="mt-8">
                    <Gallery images={toGalleryItems(ctx, imgs)} layout={imgs.length === 1 ? "grid" : imgs.length >= 3 ? "feature" : "grid"} sizes="(min-width:1024px) 50vw, 100vw" />
                  </div>
                )}
                {dayPlaces.length > 0 && (
                  <ul className="mt-6 flex flex-wrap gap-2" role="list" aria-label="Orte dieses Tages">
                    {dayPlaces.map((p) => (
                      <li key={p.id}>
                        <a href={`#ort-${p.slug}`} className="chip hover:border-gold">
                          <svg viewBox="0 0 24 24" className="mr-1.5 h-3.5 w-3.5 text-gold" fill="currentColor"><path d="M12 2a7 7 0 00-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 00-7-7zm0 9.5A2.5 2.5 0 1112 6a2.5 2.5 0 010 5.5z" /></svg>
                          {p.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}

          {moreImages.length > 0 && (
            <section className="mt-20" aria-labelledby="weitere-bilder">
              <h2 id="weitere-bilder" className="h-display text-3xl text-moss-950">Weitere Bilder dieser Reise</h2>
              <div className="mt-8"><Gallery images={toGalleryItems(ctx, moreImages)} layout="masonry" /></div>
            </section>
          )}

          {places.length > 0 && (
            <section id="orte" className="mt-24 scroll-mt-28 rounded-3xl bg-linen p-6 sm:p-10" aria-labelledby="orte-titel">
              <h2 id="orte-titel" className="h-display text-3xl text-moss-950">Besuchte Orte</h2>
              <div className="mt-8 grid gap-10 md:grid-cols-[1fr_220px]">
                <ul className="divide-y divide-moss-800/10" role="list">
                  {places.map((p) => (
                    <li key={p.id} id={`ort-${p.slug}`} className="scroll-mt-28 py-4 target:bg-gold/10">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-serif text-xl text-moss-900">{p.name}</h3>
                        <span className="text-xs text-stone-soft">{p.region}</span>
                      </div>
                      <p className="mt-1 text-sm text-stone-soft">{p.description}</p>
                      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                        <span className="font-mono text-stone-soft">GPS {fmtCoord(p.lat, p.lng)}</span>
                        <Link href={`/karte?ort=${p.slug}`} className="text-moss-700 underline decoration-gold/60 underline-offset-2">Auf der Karte</Link>
                        <Link href={`/galerie?ort=${p.slug}`} className="text-moss-700 underline decoration-gold/60 underline-offset-2">Bilder ansehen</Link>
                      </p>
                    </li>
                  ))}
                </ul>
                <MiniMap className="mx-auto w-full max-w-[220px] self-start" points={places.map((p) => ({ id: p.id, name: p.name, lat: p.lat, lng: p.lng, href: `/karte?ort=${p.slug}` }))} />
              </div>
            </section>
          )}

          <p className="mt-16 text-sm text-stone-soft">Veröffentlicht am {fmtDate(trip.publishDate)}</p>

          <nav aria-label="Weitere Reisen" className="mt-10 grid gap-4 border-t border-moss-800/10 pt-10 sm:grid-cols-2">
            {older ? (
              <Link href={`/reiseblog/${older.slug}`} className="group rounded-2xl p-4 hover:bg-linen">
                <span className="text-xs text-stone-soft">← Vorherige Reise</span>
                <span className="mt-1 block font-serif text-xl text-moss-900 group-hover:text-moss-700">{older.title}</span>
              </Link>
            ) : <span />}
            {newer && (
              <Link href={`/reiseblog/${newer.slug}`} className="group rounded-2xl p-4 text-right hover:bg-linen">
                <span className="text-xs text-stone-soft">Nächste Reise →</span>
                <span className="mt-1 block font-serif text-xl text-moss-900 group-hover:text-moss-700">{newer.title}</span>
              </Link>
            )}
          </nav>
        </article>
      </div>
    </main>
  );
}
