import type { Metadata } from "next";
import { SimpleHeader } from "@/components/PageHero";
import { LegalSections } from "@/components/Sections";
import { readDb } from "@/lib/db";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Datenschutz", alternates: { canonical: "/datenschutz" }, robots: { index: true, follow: true } };

export default async function LegalPage() {
  const page = (await readDb()).pages.datenschutz;
  return (
    <main>
      <SimpleHeader title={page.title || "Datenschutz"} />
      <div className="container-page"><LegalSections page={page} /></div>
    </main>
  );
}
