import Link from "next/link";
import { readDb, isPublished } from "@/lib/db";
import { mediaUrl } from "@/lib/media";
import { fmtRange, fmtDate } from "@/lib/format";
import { btnPrimary } from "@/components/admin/ui";

export const metadata = { title: "Reiseberichte" };

export default async function TripsAdmin() {
  const db = await readDb();
  const trips = [...db.trips].sort((a, b) => b.startDate.localeCompare(a.startDate));
  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-serif text-3xl text-moss-950">Reiseberichte</h1>
        <Link href="/admin/reisen/neu" className={btnPrimary}>+ Neuer Bericht</Link>
      </div>
      <ul className="mt-6 space-y-3">
        {trips.map((t) => {
          const cover = db.images.find((i) => i.id === t.coverImageId);
          const live = isPublished(t);
          const status = t.status === "draft" ? ["Entwurf", "bg-gold/20"] : live ? ["Online", "bg-moss-100 text-moss-800"] : ["Geplant", "bg-atlantic-300/30"];
          return (
            <li key={t.id}>
              <Link href={`/admin/reisen/${t.id}`} className="flex items-center gap-4 rounded-2xl border border-moss-800/10 bg-white p-3 hover:border-moss-800/30">
                {cover ? <img src={mediaUrl(cover, cover.widths[0], "webp")} alt="" className="h-16 w-24 rounded-lg object-cover" /> : <span className="h-16 w-24 rounded-lg bg-moss-100" />}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-moss-950">{t.title}</span>
                  <span className="block text-xs text-stone-soft">{fmtRange(t.startDate, t.endDate)} · {t.days.length} Tage · Veröffentlichung {fmtDate(t.publishDate)}</span>
                </span>
                <span className={`rounded-full px-2.5 py-1 text-xs ${status[1]}`}>{status[0]}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
