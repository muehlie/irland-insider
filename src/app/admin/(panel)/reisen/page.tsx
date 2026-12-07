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
        <h1 className="h-section text-[2.25rem] text-ink">Reiseberichte</h1>
        <Link href="/admin/reisen/neu" className={btnPrimary}>+ Neuer Bericht</Link>
      </div>
      <ul className="mt-6 space-y-3">
        {trips.map((t) => {
          const cover = db.images.find((i) => i.id === t.coverImageId);
          const live = isPublished(t);
          const status = t.status === "draft" ? ["Entwurf", "bg-gorse/30 text-ink"] : live ? ["Online", "bg-fern/40 text-ink"] : ["Geplant", "bg-surf/40 text-ink"];
          return (
            <li key={t.id}>
              <Link href={`/admin/reisen/${t.id}`} className="flex items-center gap-4 rounded-lg border border-ink/10 bg-white p-3 hover:border-ink/30">
                {cover ? <img src={mediaUrl(cover, cover.widths[0], "webp")} alt="" className="h-16 w-24 rounded-lg object-cover" /> : <span className="h-16 w-24 rounded-lg bg-limestone" />}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-ink">{t.title}</span>
                  <span className="block text-xs text-ink-soft">{fmtRange(t.startDate, t.endDate)} · {t.days.length} Tage · Veröffentlichung {fmtDate(t.publishDate)}</span>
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
