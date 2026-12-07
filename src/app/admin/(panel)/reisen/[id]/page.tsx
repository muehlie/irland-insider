import Link from "next/link";
import { notFound } from "next/navigation";
import { readDb } from "@/lib/db";
import { pickImages } from "@/lib/admin-data";
import { TripEditor } from "@/components/admin/TripEditor";
import { deleteTrip } from "../../../actions";
import { btnDanger } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/ConfirmButton";

export default async function EditTrip({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = await readDb();
  const trip = id === "neu" ? null : db.trips.find((t) => t.id === id);
  if (trip === undefined) notFound();
  return (
    <div className="max-w-5xl">
      <Link href="/admin/reisen" className="text-sm text-stone-soft hover:underline">← Alle Reiseberichte</Link>
      <h1 className="mb-4 mt-2 font-serif text-3xl text-moss-950">{trip ? trip.title : "Neuer Reisebericht"}</h1>
      <TripEditor key={trip?.updatedAt ?? "neu"} trip={trip} images={pickImages(db)} places={db.places.map((p) => ({ id: p.id, name: p.name, region: p.region }))} />
      {trip && (
        <form action={deleteTrip} className="mt-12 border-t border-moss-800/10 pt-6">
          <input type="hidden" name="id" value={trip.id} />
          <ConfirmButton className={btnDanger} message="Diesen Reisebericht wirklich löschen?">Reisebericht löschen</ConfirmButton>
          <p className="mt-2 text-xs text-stone-soft">Bilder bleiben erhalten und werden nur von der Reise gelöst.</p>
        </form>
      )}
    </div>
  );
}
