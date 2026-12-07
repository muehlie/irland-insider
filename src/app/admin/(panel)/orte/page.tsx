import Link from "next/link";
import { readDb } from "@/lib/db";
import { MiniMap } from "@/components/MiniMap";
import { fmtCoord } from "@/lib/format";
import { btnPrimary } from "@/components/admin/ui";

export const metadata = { title: "Orte" };

export default async function PlacesAdmin() {
  const db = await readDb();
  const places = [...db.places].sort((a, b) => a.name.localeCompare(b.name, "de"));
  return (
    <div className="max-w-6xl">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-serif text-3xl text-moss-950">Orte</h1>
        <Link href="/admin/orte/neu" className={btnPrimary}>+ Neuer Ort</Link>
      </div>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_260px]">
        <div className="overflow-x-auto rounded-2xl border border-moss-800/10 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-linen text-left text-xs uppercase tracking-wider text-stone-soft">
              <tr><th className="p-3">Name</th><th className="p-3">Region</th><th className="p-3">GPS</th><th className="p-3">Bilder</th><th className="p-3">★</th></tr>
            </thead>
            <tbody className="divide-y divide-moss-800/10">
              {places.map((p) => (
                <tr key={p.id} className="hover:bg-cream">
                  <td className="p-3"><Link href={`/admin/orte/${p.id}`} className="font-medium text-moss-900 hover:underline">{p.name}</Link></td>
                  <td className="p-3">{p.region}</td>
                  <td className="p-3 font-mono text-xs">{fmtCoord(p.lat, p.lng)}</td>
                  <td className="p-3">{db.images.filter((i) => i.placeId === p.id).length}</td>
                  <td className="p-3 text-gold">{p.favorite ? "★" : ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <MiniMap points={places.map((p) => ({ id: p.id, name: p.name, lat: p.lat, lng: p.lng, href: `/admin/orte/${p.id}` }))} />
      </div>
    </div>
  );
}
