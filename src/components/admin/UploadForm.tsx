"use client";
import { useActionState, useRef } from "react";
import { uploadImages } from "@/app/admin/actions";
import { CATEGORIES } from "@/lib/types";
import { input, label, card, btnPrimary } from "./ui";

type Opt = { id: string; name: string };

export function UploadForm({ trips, places }: { trips: Opt[]; places: Opt[] }) {
  const [state, action, pending] = useActionState(uploadImages, undefined);
  const form = useRef<HTMLFormElement>(null);
  return (
    <form ref={form} action={action} className={`${card} grid gap-4 md:grid-cols-3`}>
      <div className="md:col-span-3">
        <label className={label} htmlFor="files">Bilder hochladen (JPG, PNG, WebP, AVIF, HEIC – max. 40 MB je Bild)</label>
        <input id="files" name="files" type="file" accept="image/*" multiple required className="block w-full rounded-lg border-2 border-dashed border-moss-800/20 bg-cream p-6 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-moss-800 file:px-4 file:py-2 file:text-cream" />
        <p className="mt-1 text-xs text-stone-soft">Bilder werden automatisch gedreht, verkleinert, als AVIF/WebP gespeichert und von allen Metadaten (auch GPS) befreit.</p>
      </div>
      <div>
        <label className={label} htmlFor="u-trip">Reise</label>
        <select id="u-trip" name="tripId" className={input} defaultValue="">
          <option value="">– keine –</option>
          {trips.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </div>
      <div>
        <label className={label} htmlFor="u-place">Ort</label>
        <select id="u-place" name="placeId" className={input} defaultValue="">
          <option value="">– keiner –</option>
          {places.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>
      <details className="self-end">
        <summary className="cursor-pointer text-sm text-moss-800">Kategorien</summary>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <label key={c} className="flex items-center gap-1 text-xs"><input type="checkbox" name="categories" value={c} /> {c}</label>
          ))}
        </div>
      </details>
      <div className="flex flex-wrap items-center gap-3 md:col-span-3">
        <button className={btnPrimary} disabled={pending}>{pending ? "Verarbeite Bilder …" : "Hochladen"}</button>
        {state && "created" in state && <span role="status" className="text-sm text-moss-700">{state.created} Bild(er) hochgeladen.</span>}
        {state && "error" in state && <span role="alert" className="text-sm text-red-700">{state.error}</span>}
        {state && "errors" in state && state.errors?.map((e) => <span key={e} className="text-sm text-red-700">{e}</span>)}
      </div>
    </form>
  );
}
