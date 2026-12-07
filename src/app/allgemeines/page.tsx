import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { SectionNav, StorySections } from "@/components/Sections";
import { getContext } from "@/lib/queries";
import { GA } from "@/lib/irish";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Allgemeines über Irland",
  description: "Land und Leute, Landschaft, Kultur, Geschichte, Musik, Sprache, Wetter und Besonderheiten Irlands – ein persönlicher Überblick.",
  alternates: { canonical: "/allgemeines" },
};

export default async function GeneralPage() {
  const ctx = await getContext();
  const page = ctx.db.pages.allgemeines;
  const heroImg = ctx.imageById.get(page.sections.find((s) => s.imageId)?.imageId ?? "") ?? ctx.publicImages[0];
  return (
    <main>
      <PageHero ga={GA.general} kicker="Land und Leute" title={page.title} intro={page.intro} image={heroImg} />
      <div className="container-page">
        <SectionNav page={page} />
        <StorySections page={page} images={ctx.imageById} />
      </div>
    </main>
  );
}
