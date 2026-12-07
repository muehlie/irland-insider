import Link from "next/link";
import { readDb, isPublished } from "@/lib/db";
import { card, btnPrimary, btnSecondary } from "@/components/admin/ui";
import { fmtDate } from "@/lib/format";

export default async function Dashboard() {
  const db = await readDb();
  const pub = db.trips.filter((t) => isPublished(t)).length;
  const drafts = db.trips.filter((t) => t.status === "draft").length;
  const scheduled = db.trips.filter((t) => t.status === "published" && !isPublished(t)).length;
  const stats = [
    ["Veröffentlichte Reisen", pub, "/admin/reisen"],
    ["Entwürfe", drafts, "/admin/reisen"],
    ["Geplant", scheduled, "/admin/reisen"],
    ["Bilder", db.images.length, "/admin/bilder"],
    ["Orte", db.places.length, "/admin/orte"],
    ["Bilder ohne Ort", db.images.filter((i) => !i.placeId).length, "/admin/bilder?filter=ohne-ort"],
  ] as const;
  const recent = [...db.trips].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5);
  return (
    <div className="max-w-5xl">
      <h1 className="font-serif text-3xl text-moss-950">Willkommen zurück</h1>
      <p className="mt-1 text-stone-soft">Was möchtest du heute über Irland erzählen?</p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/admin/reisen/neu" className={btnPrimary}>+ Neuer Reisebericht</Link>
        <Link href="/admin/bilder" className={btnSecondary}>Bilder hochladen</Link>
        <Link href="/admin/orte/neu" className={btnSecondary}>Ort anlegen</Link>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3">
        {stats.map(([l, n, href]) => (
          <Link key={l} href={href} className={`${card} hover:border-moss-800/30`}>
            <p className="text-3xl font-serif text-moss-900">{n}</p>
            <p className="mt-1 text-sm text-stone-soft">{l}</p>
          </Link>
        ))}
      </div>
      <section className={`${card} mt-8`}>
        <h2 className="font-serif text-xl text-moss-950">Zuletzt bearbeitet</h2>
        <ul className="mt-3 divide-y divide-moss-800/10">
          {recent.map((t) => (
            <li key={t.id} className="flex items-center justify-between gap-4 py-3">
              <Link href={`/admin/reisen/${t.id}`} className="font-medium text-moss-900 hover:underline">{t.title}</Link>
              <span className="text-xs text-stone-soft">{fmtDate(t.updatedAt)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
