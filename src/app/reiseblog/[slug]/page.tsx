import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/PageHero";
import { Gallery } from "@/components/Gallery";
import { Ogham } from "@/components/Ogham";
import { regionGa } from "@/lib/irish";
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
      <PageHero ga={trip.regions.map(regionGa).filter(Boolean).join(" · ") || undefined} kicker={trip.regions.join(", ")} title={trip.title} intro={trip.subtitle} image={cover}>
        <dl className="mt-12 grid max-w-2xl grid-cols-3 gap-6 border-t border-white/20 pt-6">
          <div>
            <dt className="text-[0.875rem] text-white/60">Reisezeitraum</dt>
            <dd className="mt-1 font-medium"><time dateTime={trip.startDate}>{fmtRange(trip.startDate, trip.endDate)}</time></dd>
          </div>
          <div>
            <dt className="text-[0.875rem] text-white/60">Etappen</dt>
            <dd className="mt-1 font-medium">{trip.days.length} Tage</dd>
          </div>
          <div>
            <dt className="text-[0.875rem] text-white/60">Orte</dt>
            <dd className="mt-1 font-medium">{places.length}</dd>
          </div>
        </dl>
      </PageHero>

      <div className="container-page grid gap-12 py-16 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-20 lg:py-28">
        {/* Inhaltsverzeichnis */}
        <aside className="hidden lg:block">
          <nav aria-label="Reisetage" className="sticky top-28">
            <p className="label">Reisetage</p>
            <ol className="mt-4 border-l border-ink/15">
              {trip.days.map((d, i) => (
                <li key={d.id}>
                  <a href={`#tag-${i + 1}`} className="-ml-px grid grid-cols-[2rem_1fr] border-l-2 border-transparent py-2 pl-4 text-[0.9375rem] text-ink-soft transition-colors duration-150 hover:border-gorse hover:text-ink">
                    <span className="tabular-nums text-ink-soft/70">{String(i + 1).padStart(2, "0")}</span>
                    <span className="leading-snug">{d.title}</span>
                  </a>
                </li>
              ))}
              {places.length > 0 && (
                <li><a href="#orte" className="-ml-px grid grid-cols-[2rem_1fr] border-l-2 border-transparent py-2 pl-4 text-[0.9375rem] text-ink-soft transition-colors duration-150 hover:border-gorse hover:text-ink"><span /><span>Besuchte Orte</span></a></li>
              )}
            </ol>
          </nav>
        </aside>

        <article className="min-w-0">
          <div className="prose-irl max-w-[64ch] text-[1.3rem] leading-[1.6] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-sans first-letter:text-[4.6rem] first-letter:font-[620] first-letter:leading-[0.8] first-letter:text-atlantic" dangerouslySetInnerHTML={{ __html: renderMarkdown(trip.intro) }} />

          {trip.days.map((d, i) => {
            const imgs = d.imageIds.map((id) => ctx.imageById.get(id)).filter(Boolean) as NonNullable<ReturnType<typeof ctx.imageById.get>>[];
            const dayPlaces = d.placeIds.map((id) => ctx.placeById.get(id)).filter(Boolean) as Place[];
            return (
              <section key={d.id} id={`tag-${i + 1}`} className="mt-24 scroll-mt-28 border-t border-ink/15 pt-10" aria-labelledby={`tag-${i + 1}-titel`}>
                <div className="flex items-baseline gap-5">
                  <span className="text-[3.5rem] font-[300] leading-none tabular-nums text-atlantic-light" style={{ fontStretch: "120%" }} aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="text-[0.9375rem] text-ink-soft">
                    Tag {i + 1}
                    {d.date && <> – {fmtWeekday(d.date)}</>}
                  </p>
                </div>
                <h2 id={`tag-${i + 1}-titel`} className="h-section mt-5 text-[clamp(1.9rem,3.4vw,2.75rem)] text-ink">{d.title}</h2>
                <div className="prose-irl mt-6 max-w-[64ch]" dangerouslySetInnerHTML={{ __html: renderMarkdown(d.body) }} />
                {imgs.length > 0 && (
                  <div className="mt-8">
                    <Gallery images={toGalleryItems(ctx, imgs)} layout={imgs.length === 1 ? "grid" : imgs.length >= 3 ? "feature" : "grid"} sizes="(min-width:1024px) 50vw, 100vw" />
                  </div>
                )}
                {dayPlaces.length > 0 && (
                  <ul className="mt-6 flex flex-wrap gap-2" role="list" aria-label="Orte dieses Tages">
                    {dayPlaces.map((p) => (
                      <li key={p.id}>
                        <a href={`#ort-${p.slug}`} className="inline-flex items-center rounded-full border border-ink/15 px-3 py-1.5 text-[0.875rem] font-medium text-ink transition-colors duration-150 hover:border-ink/50">
                          <svg viewBox="0 0 24 24" className="mr-1.5 h-3.5 w-3.5 text-gorse-deep" fill="currentColor"><path d="M12 2a7 7 0 00-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 00-7-7zm0 9.5A2.5 2.5 0 1112 6a2.5 2.5 0 010 5.5z" /></svg>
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
              <h2 id="weitere-bilder" className="h-section text-[2rem] text-ink">Weitere Bilder dieser Reise</h2>
              <div className="mt-8"><Gallery images={toGalleryItems(ctx, moreImages)} layout="masonry" /></div>
            </section>
          )}

          {places.length > 0 && (
            <section id="orte" className="mt-28 scroll-mt-28 rounded-[3px] bg-limestone/70 p-6 sm:p-10" aria-labelledby="orte-titel">
              <h2 id="orte-titel" className="h-section text-[2rem] text-ink">Besuchte Orte</h2>
              <div className="mt-8 grid gap-10 md:grid-cols-[1fr_240px]">
                <ul className="border-b border-ink/12" role="list">
                  {places.map((p) => (
                    <li key={p.id} id={`ort-${p.slug}`} className="scroll-mt-28 border-t border-ink/12 py-5 target:bg-gorse/15">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="h-section text-[1.35rem] text-ink">{p.name}</h3>
                        <span className="text-right text-[0.875rem] text-ink-soft">
                          {regionGa(p.region) && <span lang="ga" className="ga mr-2 text-atlantic-light">{regionGa(p.region)}</span>}
                          {p.region}
                        </span>
                      </div>
                      <p className="mt-1.5 font-serif text-ink/80">{p.description}</p>
                      <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[0.875rem]">
                        <span className="tabular-nums text-ink-soft">{fmtCoord(p.lat, p.lng)}</span>
                        <Link href={`/karte?ort=${p.slug}`} className="font-medium text-ink underline decoration-gorse decoration-2 underline-offset-4">Auf der Karte</Link>
                        <Link href={`/galerie?ort=${p.slug}`} className="font-medium text-ink underline decoration-gorse decoration-2 underline-offset-4">Bilder ansehen</Link>
                      </p>
                    </li>
                  ))}
                </ul>
                <MiniMap uid="trip" className="mx-auto w-full max-w-[240px] self-start" points={places.map((p) => ({ id: p.id, name: p.name, lat: p.lat, lng: p.lng, href: `/karte?ort=${p.slug}` }))} />
              </div>
            </section>
          )}

          <div className="mt-16 flex flex-wrap items-center gap-5">
            <Ogham text="slan" className="h-5 text-ink/30" />
            <p className="text-[0.9375rem] text-ink-soft">Veröffentlicht am {fmtDate(trip.publishDate)}</p>
          </div>

          <nav aria-label="Weitere Reisen" className="mt-10 grid gap-4 border-t border-ink/15 pt-6 sm:grid-cols-2">
            {older ? (
              <Link href={`/reiseblog/${older.slug}`} className="group rounded-[3px] py-4">
                <span className="text-[0.875rem] text-ink-soft">← Vorherige Reise</span>
                <span className="h-section mt-1 block text-2xl text-ink underline decoration-transparent decoration-2 underline-offset-4 transition-colors group-hover:decoration-gorse">{older.title}</span>
              </Link>
            ) : <span />}
            {newer && (
              <Link href={`/reiseblog/${newer.slug}`} className="group rounded-[3px] py-4 text-right">
                <span className="text-[0.875rem] text-ink-soft">Nächste Reise →</span>
                <span className="h-section mt-1 block text-2xl text-ink underline decoration-transparent decoration-2 underline-offset-4 transition-colors group-hover:decoration-gorse">{newer.title}</span>
              </Link>
            )}
          </nav>
        </article>
      </div>
    </main>
  );
}
