"use client";
import { useMemo, useState } from "react";
import { input, btnPrimary, btnSecondary } from "./ui";

export type PickImage = { id: string; thumb: string; alt: string; tripId: string | null; placeId: string | null };

/** Auswahl eines oder mehrerer Bilder aus der Mediathek. */
export function ImagePicker({
  images,
  value,
  onChange,
  multiple = false,
  preferTripId,
  label = "Bilder wählen",
}: {
  images: PickImage[];
  value: string[];
  onChange: (ids: string[]) => void;
  multiple?: boolean;
  preferTripId?: string | null;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [onlyTrip, setOnlyTrip] = useState(!!preferTripId);
  const [q, setQ] = useState("");
  const byId = useMemo(() => new Map(images.map((i) => [i.id, i])), [images]);
  const list = images.filter((i) => (!onlyTrip || !preferTripId || i.tripId === preferTripId) && (!q || i.alt.toLowerCase().includes(q.toLowerCase())));

  const toggle = (id: string) => {
    if (!multiple) {
      onChange(value[0] === id ? [] : [id]);
      setOpen(false);
      return;
    }
    onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);
  };
  const move = (id: string, d: number) => {
    const i = value.indexOf(id);
    const j = i + d;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {value.map((id) => {
          const img = byId.get(id);
          if (!img) return null;
          return (
            <div key={id} className="group relative h-20 w-24 overflow-hidden rounded-lg bg-moss-100">
              <img src={img.thumb} alt={img.alt} className="h-full w-full object-cover" />
              <div className="absolute inset-0 flex items-end justify-between bg-black/0 p-1 opacity-0 transition group-hover:bg-black/30 group-hover:opacity-100 focus-within:opacity-100">
                {multiple && <button type="button" onClick={() => move(id, -1)} className="rounded bg-white/90 px-1.5 text-xs" aria-label="Nach vorne">←</button>}
                <button type="button" onClick={() => toggle(id)} className="rounded bg-white/90 px-1.5 text-xs text-red-800" aria-label="Entfernen">✕</button>
                {multiple && <button type="button" onClick={() => move(id, 1)} className="rounded bg-white/90 px-1.5 text-xs" aria-label="Nach hinten">→</button>}
              </div>
            </div>
          );
        })}
        <button type="button" className={btnSecondary} onClick={() => setOpen(true)}>{value.length && !multiple ? "Ändern" : label}</button>
      </div>

      {open && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-label="Bild auswählen">
          <div className="flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-cream shadow-2xl">
            <div className="flex flex-wrap items-center gap-3 border-b border-moss-800/10 p-4">
              <input className={`${input} max-w-xs`} placeholder="Suchen …" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
              {preferTripId && (
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={onlyTrip} onChange={(e) => setOnlyTrip(e.target.checked)} /> nur Bilder dieser Reise
                </label>
              )}
              <button type="button" className={`${btnPrimary} ml-auto`} onClick={() => setOpen(false)}>Fertig</button>
            </div>
            <ul className="grid grid-cols-3 gap-2 overflow-y-auto p-4 sm:grid-cols-5">
              {list.map((img) => {
                const sel = value.includes(img.id);
                return (
                  <li key={img.id}>
                    <button
                      type="button"
                      onClick={() => toggle(img.id)}
                      aria-pressed={sel}
                      className={`relative block aspect-[4/3] w-full overflow-hidden rounded-lg ring-offset-2 ${sel ? "ring-2 ring-moss-700" : ""}`}
                    >
                      <img src={img.thumb} alt={img.alt} className="h-full w-full object-cover" loading="lazy" />
                      {sel && <span className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-moss-800 text-xs text-cream">{multiple ? value.indexOf(img.id) + 1 : "✓"}</span>}
                    </button>
                  </li>
                );
              })}
              {!list.length && <li className="col-span-full py-10 text-center text-sm text-stone-soft">Keine Bilder gefunden.</li>}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
