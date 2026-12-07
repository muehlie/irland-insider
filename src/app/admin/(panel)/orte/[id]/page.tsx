import Link from "next/link";
import { notFound } from "next/navigation";
import { readDb } from "@/lib/db";
import { CATEGORIES, REGIONS } from "@/lib/types";
import { pickImages } from "@/lib/admin-data";
import { savePlace, deletePlace } from "../../../actions";
import { MiniMap } from "@/components/MiniMap";
import { ImageField } from "@/components/admin/ImageField";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { input, label, card, btnPrimary, btnDanger } from "@/components/admin/ui";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ fehler?: string; gespeichert?: string }> };

export default async function EditPlace({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const db = await readDb();
  const place = id === "neu" ? null : db.places.find((p) => p.id === id);
  if (place === undefined) notFound();
  const regions = [...new Set([...REGIONS, ...db.places.map((p) => p.region)])].filter(Boolean);
  const cats = [...new Set([...CATEGORIES, ...(place?.categories ?? [])])];

  return (
    <div className="max-w-5xl">
      <Link href="/admin/orte" className="text-sm text-stone-soft hover:underline">← Alle Orte</Link>
      <h1 className="mb-6 mt-2 font-serif text-3xl text-moss-950">{place ? place.name : "Neuer Ort"}</h1>
      {sp.gespeichert && <p role="status" className="mb-4 rounded-lg bg-moss-100 p-3 text-sm text-moss-800">Gespeichert.</p>}
      {sp.fehler === "name" && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">Bitte einen Namen eingeben.</p>}
      {sp.fehler === "gps" && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">Die GPS-Koordinaten liegen nicht in Irland (Breite 51–55,6 / Länge −11 bis −5).</p>}

      <form action={savePlace} className="grid gap-6 lg:grid-cols-[1fr_240px]">
        <input type="hidden" name="id" value={place?.id ?? ""} />
        <div className={`${card} grid gap-4 md:grid-cols-2`}>
          <div>
            <label className={label} htmlFor="name">Name *</label>
            <input id="name" name="name" className={input} defaultValue={place?.name} required />
          </div>
          <div>
            <label className={label} htmlFor="region">Region</label>
            <input id="region" name="region" list="regions" className={input} defaultValue={place?.region} />
            <datalist id="regions">{regions.map((r) => <option key={r} value={r} />)}</datalist>
          </div>
          <div>
            <label className={label} htmlFor="lat">Breitengrad (Lat) *</label>
            <input id="lat" name="lat" inputMode="decimal" className={`${input} font-mono`} defaultValue={place?.lat} placeholder="51.8119" required />
          </div>
          <div>
            <label className={label} htmlFor="lng">Längengrad (Lng) *</label>
            <input id="lng" name="lng" inputMode="decimal" className={`${input} font-mono`} defaultValue={place?.lng} placeholder="-9.6936" required />
          </div>
          <p className="-mt-2 text-xs text-stone-soft md:col-span-2">Tipp: In OpenStreetMap oder Google Maps Rechtsklick auf den Ort → Koordinaten kopieren. Westliche Längen sind negativ.</p>
          <div className="md:col-span-2">
            <label className={label} htmlFor="desc">Kurzbeschreibung</label>
            <textarea id="desc" name="description" rows={3} className={input} defaultValue={place?.description} />
          </div>
          <div className="md:col-span-2">
            <span className={label}>Kategorien</span>
            <div className="flex flex-wrap gap-2">
              {cats.map((c) => (
                <label key={c} className="flex items-center gap-1.5 rounded-full border border-moss-800/15 bg-white px-2.5 py-1 text-xs">
                  <input type="checkbox" name="categories" value={c} defaultChecked={place?.categories.includes(c)} /> {c}
                </label>
              ))}
            </div>
          </div>
          <div className="md:col-span-2">
            <span className={label}>Vorschaubild</span>
            <ImageField name="coverImageId" images={pickImages(db)} initial={place?.coverImageId ?? null} preferPlaceId={place?.id} />
          </div>
          <div>
            <label htmlFor="slug" className={label}>URL-Kürzel</label>
            <input id="slug" name="slug" className={input} defaultValue={place?.slug} placeholder="automatisch" />
          </div>
          <label className="flex items-center gap-2 self-end pb-2 text-sm">
            <input type="checkbox" name="favorite" defaultChecked={place?.favorite} /> Lieblingsort (Startseite)
          </label>
          <div className="md:col-span-2"><button className={btnPrimary}>Ort speichern</button></div>
        </div>
        {place && (
          <div>
            <MiniMap points={[{ id: place.id, name: place.name, lat: place.lat, lng: place.lng, href: `/karte?ort=${place.slug}` }]} />
            <p className="mt-2 text-center text-xs text-stone-soft">Position auf der Übersichtskarte</p>
          </div>
        )}
      </form>

      {place && (
        <form action={deletePlace} className="mt-12 border-t border-moss-800/10 pt-6">
          <input type="hidden" name="id" value={place.id} />
          <ConfirmButton className={btnDanger} message="Diesen Ort löschen? Bilder bleiben erhalten.">Ort löschen</ConfirmButton>
        </form>
      )}
    </div>
  );
}
