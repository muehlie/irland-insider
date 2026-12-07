import Link from "next/link";
import { readDb } from "@/lib/db";
import { CATEGORIES } from "@/lib/types";
import { mediaUrl } from "@/lib/media";
import { updateImage, deleteImage } from "../../actions";
import { UploadForm } from "@/components/admin/UploadForm";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { input, label, btnSecondary, btnDanger } from "@/components/admin/ui";

export const metadata = { title: "Bilder" };

type Props = { searchParams: Promise<{ filter?: string; reise?: string }> };

export default async function ImagesAdmin({ searchParams }: Props) {
  const sp = await searchParams;
  const db = await readDb();
  const trips = db.trips.map((t) => ({ id: t.id, name: t.title }));
  const places = [...db.places].sort((a, b) => a.name.localeCompare(b.name, "de")).map((p) => ({ id: p.id, name: p.name }));
  const images = db.images.filter((i) =>
    sp.filter === "ohne-ort" ? !i.placeId : sp.filter === "ohne-reise" ? !i.tripId : sp.reise ? i.tripId === sp.reise : true,
  );
  const tab = (href: string, text: string, active: boolean) => (
    <Link href={href} className={`rounded-full px-3 py-1.5 text-sm ${active ? "bg-moss-800 text-cream" : "bg-white text-moss-900 hover:bg-moss-100"}`}>{text}</Link>
  );

  return (
    <div className="max-w-6xl">
      <h1 className="font-serif text-3xl text-moss-950">Bilder</h1>
      <div className="mt-6"><UploadForm trips={trips} places={places} /></div>

      <div className="mt-8 flex flex-wrap gap-2">
        {tab("/admin/bilder", `Alle (${db.images.length})`, !sp.filter && !sp.reise)}
        {tab("/admin/bilder?filter=ohne-ort", "Ohne Ort", sp.filter === "ohne-ort")}
        {tab("/admin/bilder?filter=ohne-reise", "Ohne Reise", sp.filter === "ohne-reise")}
        {trips.map((t) => tab(`/admin/bilder?reise=${t.id}`, t.name, sp.reise === t.id))}
      </div>

      <ul className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {images.map((img) => (
          <li key={img.id} className="overflow-hidden rounded-2xl border border-moss-800/10 bg-white">
            <img src={mediaUrl(img, img.widths[Math.min(1, img.widths.length - 1)], "webp")} alt={img.alt} className="aspect-[4/3] w-full object-cover" loading="lazy" style={{ backgroundColor: img.color }} />
            <form action={updateImage} className="grid gap-3 p-4">
              <input type="hidden" name="id" value={img.id} />
              <div>
                <label className={label} htmlFor={`alt-${img.id}`}>Alternativtext (Barrierefreiheit)</label>
                <input id={`alt-${img.id}`} name="alt" className={input} defaultValue={img.alt} />
              </div>
              <div>
                <label className={label} htmlFor={`cap-${img.id}`}>Bildunterschrift</label>
                <input id={`cap-${img.id}`} name="caption" className={input} defaultValue={img.caption} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={label} htmlFor={`tr-${img.id}`}>Reise</label>
                  <select id={`tr-${img.id}`} name="tripId" className={input} defaultValue={img.tripId ?? ""}>
                    <option value="">–</option>
                    {trips.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className={label} htmlFor={`pl-${img.id}`}>Ort</label>
                  <select id={`pl-${img.id}`} name="placeId" className={input} defaultValue={img.placeId ?? ""}>
                    <option value="">–</option>
                    {places.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
              </div>
              <details>
                <summary className="cursor-pointer text-xs text-moss-800">Kategorien: {img.categories.join(", ") || "–"}</summary>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[...new Set([...CATEGORIES, ...img.categories])].map((c) => (
                    <label key={c} className="flex items-center gap-1 text-xs"><input type="checkbox" name="categories" value={c} defaultChecked={img.categories.includes(c)} /> {c}</label>
                  ))}
                </div>
              </details>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={img.featured} /> In „Impressionen“ zeigen</label>
              <div className="flex gap-2">
                <button className={btnSecondary}>Speichern</button>
              </div>
            </form>
            <form action={deleteImage} className="px-4 pb-4">
              <input type="hidden" name="id" value={img.id} />
              <ConfirmButton className={`${btnDanger} w-full justify-center`} message="Bild endgültig löschen? Es wird auch aus allen Reiseberichten entfernt.">Löschen</ConfirmButton>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
