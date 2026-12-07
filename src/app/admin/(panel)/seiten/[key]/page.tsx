import Link from "next/link";
import { notFound } from "next/navigation";
import { readDb } from "@/lib/db";
import { pickImages } from "@/lib/admin-data";
import { PageEditor } from "@/components/admin/PageEditor";
import type { PageKey } from "@/lib/types";

const KEYS: PageKey[] = ["home", "allgemeines", "infos", "impressum", "datenschutz"];

export default async function EditPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!KEYS.includes(key as PageKey)) notFound();
  const db = await readDb();
  return (
    <div className="max-w-4xl">
      <Link href="/admin/seiten" className="text-sm text-stone-soft hover:underline">← Alle Seiten</Link>
      <h1 className="mb-6 mt-2 font-serif text-3xl text-moss-950">{db.pages[key as PageKey].title || key}</h1>
      <PageEditor pageKey={key} page={db.pages[key as PageKey]} images={pickImages(db)} withSections={key !== "home"} />
    </div>
  );
}
