import type { Metadata } from "next";
import { SimpleHeader } from "@/components/PageHero";
import { SectionNav, CardSections } from "@/components/Sections";
import { getContext } from "@/lib/queries";
import { GA } from "@/lib/irish";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Nützliche Infos für Irland-Reisende",
  description: "Praktische Tipps zu Anreise, Mietwagen, Linksverkehr, Fähren, Flughäfen, Unterkünften, Camping, Wetter, Bezahlung, Pubs und Apps.",
  alternates: { canonical: "/nuetzliche-infos" },
};

export default async function InfoPage() {
  const ctx = await getContext();
  const page = ctx.db.pages.infos;
  return (
    <main>
      <SimpleHeader ga={GA.info} kicker="Gut zu wissen" title={page.title} intro={page.intro} />
      <div className="pb-16">
        <div className="container-page">
          <SectionNav page={page} />
          <CardSections page={page} images={ctx.imageById} />
        </div>
      </div>
    </main>
  );
}
