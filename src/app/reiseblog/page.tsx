import type { Metadata } from "next";
import { TripCard } from "@/components/TripCard";
import { SimpleHeader } from "@/components/PageHero";
import { getContext, coverOf } from "@/lib/queries";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Reiseblog",
  description: "Alle Reiseberichte von irlandinsider.de – persönliche Reisen durch Irland, Tag für Tag erzählt.",
  alternates: { canonical: "/reiseblog" },
};

export default async function BlogPage() {
  const ctx = await getContext();
  const [first, ...rest] = ctx.trips;
  return (
    <main>
      <SimpleHeader eyebrow="Reiseblog" title="Meine Reisen nach Irland" intro="Jede Reise ist anders – mal Sonne, mal Sturm, immer Geschichten. Hier findest du alle Berichte, die neuesten zuerst." />
      <section className="texture-linen pb-24">
        <div className="container-page">
          {!first && <p className="text-stone-soft">Noch keine Reiseberichte veröffentlicht.</p>}
          {first && (
            <div className="grid gap-8 lg:grid-cols-2">
              <div className="lg:col-span-2 lg:[&_article]:grid lg:[&_article]:grid-cols-[1.3fr_1fr] lg:[&_article>div:first-child]:aspect-auto lg:[&_article>div:first-child]:min-h-[440px]">
                <TripCard trip={first} cover={coverOf(ctx, first.coverImageId)} large headingLevel={2} />
              </div>
              {rest.map((t) => (
                <TripCard key={t.id} trip={t} cover={coverOf(ctx, t.coverImageId)} large headingLevel={2} />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
