import type { Metadata } from "next";
import { TripFeature, TripRow } from "@/components/TripCard";
import { SimpleHeader } from "@/components/PageHero";
import { getContext, coverOf } from "@/lib/queries";
import { GA } from "@/lib/irish";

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
      <SimpleHeader
        ga={GA.blog}
        kicker={`${ctx.trips.length} ${ctx.trips.length === 1 ? "Reise" : "Reisen"}`}
        title="Meine Reisen nach Irland"
        intro="Jede Reise ist anders – mal Sonne, mal Sturm, immer Geschichten. Hier findest du alle Berichte, die neuesten zuerst."
      />
      <section className="pb-28">
        <div className="container-page">
          {!first && <p className="font-serif text-lg text-ink-soft">Noch keine Reiseberichte veröffentlicht.</p>}
          {first && <TripFeature trip={first} cover={coverOf(ctx, first.coverImageId)} />}
          {rest.length > 0 && (
            <div className="mt-24">
              <h2 className="h-section text-2xl text-ink">Frühere Reisen</h2>
              <div className="mt-6 border-b border-ink/15">
                {rest.map((t, i) => (
                  <TripRow key={t.id} trip={t} index={i + 1} cover={coverOf(ctx, t.coverImageId)} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
