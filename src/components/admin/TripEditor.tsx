"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Trip, TripDay } from "@/lib/types";
import { REGIONS } from "@/lib/types";
import { saveTrip } from "@/app/admin/actions";
import { ImagePicker, type PickImage } from "./ImagePicker";
import { MarkdownHint } from "./MarkdownHint";
import { input, label, card, btnPrimary, btnSecondary, btnDanger } from "./ui";

type PlaceOpt = { id: string; name: string; region: string };

const toLocal = (iso: string) => {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export function TripEditor({ trip, images, places }: { trip: Trip | null; images: PickImage[]; places: PlaceOpt[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const today = new Date().toISOString().slice(0, 10);
  const [t, setT] = useState(() => ({
    title: trip?.title ?? "",
    slug: trip?.slug ?? "",
    subtitle: trip?.subtitle ?? "",
    startDate: trip?.startDate ?? today,
    endDate: trip?.endDate ?? today,
    publishDate: toLocal(trip?.publishDate ?? new Date().toISOString()),
    status: trip?.status ?? ("draft" as Trip["status"]),
    excerpt: trip?.excerpt ?? "",
    intro: trip?.intro ?? "",
    coverImageId: trip?.coverImageId ?? null,
    regions: trip?.regions ?? [],
    days: trip?.days ?? ([] as TripDay[]),
  }));

  const set = <K extends keyof typeof t>(k: K, v: (typeof t)[K]) => setT((x) => ({ ...x, [k]: v }));
  const setDay = (i: number, patch: Partial<TripDay>) => set("days", t.days.map((d, j) => (j === i ? { ...d, ...patch } : d)));
  const moveDay = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= t.days.length) return;
    const days = [...t.days];
    [days[i], days[j]] = [days[j], days[i]];
    set("days", days);
  };

  const submit = (status?: Trip["status"]) => {
    const payload = { ...t, status: status ?? t.status, publishDate: new Date(t.publishDate).toISOString() };
    start(async () => {
      const res = await saveTrip(trip?.id ?? null, JSON.stringify(payload));
      if ("error" in res && res.error) return setMsg({ type: "error", text: res.error });
      if (status) set("status", status);
      setMsg({ type: "ok", text: status === "published" ? "Veröffentlicht." : "Gespeichert." });
      if (!trip && "id" in res) router.replace(`/admin/reisen/${res.id}`);
      else router.refresh();
    });
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="space-y-6"
    >
      <div className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center gap-3 border-b border-moss-800/10 bg-[#f3f1ea]/95 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${t.status === "published" ? "bg-moss-100 text-moss-800" : "bg-gold/20 text-moss-900"}`}>
          {t.status === "published" ? "Veröffentlicht" : "Entwurf"}
        </span>
        {msg && <span role="status" className={`text-sm ${msg.type === "ok" ? "text-moss-700" : "text-red-700"}`}>{msg.text}</span>}
        <div className="ml-auto flex flex-wrap gap-2">
          {trip && t.status === "published" && <a href={`/reiseblog/${t.slug}`} target="_blank" className={btnSecondary}>Ansehen ↗</a>}
          <button type="button" className={btnSecondary} disabled={pending} onClick={() => submit("draft")}>Als Entwurf speichern</button>
          <button type="button" className={btnPrimary} disabled={pending} onClick={() => submit("published")}>{pending ? "Speichere …" : "Veröffentlichen"}</button>
        </div>
      </div>

      <section className={card}>
        <h2 className="mb-4 font-serif text-xl text-moss-950">Grunddaten</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className={label} htmlFor="title">Titel *</label>
            <input id="title" className={input} required value={t.title} onChange={(e) => set("title", e.target.value)} />
          </div>
          <div>
            <label className={label} htmlFor="subtitle">Untertitel</label>
            <input id="subtitle" className={input} value={t.subtitle} onChange={(e) => set("subtitle", e.target.value)} />
          </div>
          <div>
            <label className={label} htmlFor="slug">URL (/reiseblog/…)</label>
            <input id="slug" className={input} placeholder="wird aus dem Titel erzeugt" value={t.slug} onChange={(e) => set("slug", e.target.value)} />
          </div>
          <div>
            <label className={label} htmlFor="start">Reisebeginn *</label>
            <input id="start" type="date" className={input} required value={t.startDate} onChange={(e) => set("startDate", e.target.value)} />
          </div>
          <div>
            <label className={label} htmlFor="end">Reiseende</label>
            <input id="end" type="date" className={input} value={t.endDate} onChange={(e) => set("endDate", e.target.value)} />
          </div>
          <div>
            <label className={label} htmlFor="pub">Veröffentlichungsdatum</label>
            <input id="pub" type="datetime-local" className={input} value={t.publishDate} onChange={(e) => set("publishDate", e.target.value)} />
            <p className="mt-1 text-xs text-stone-soft">Liegt das Datum in der Zukunft, erscheint der Bericht automatisch erst dann.</p>
          </div>
          <div>
            <span className={label}>Regionen</span>
            <div className="flex flex-wrap gap-1.5">
              {[...new Set([...REGIONS, ...t.regions])].map((r) => {
                const on = t.regions.includes(r);
                return (
                  <button key={r} type="button" aria-pressed={on} onClick={() => set("regions", on ? t.regions.filter((x) => x !== r) : [...t.regions, r])} className={`rounded-full border px-2.5 py-1 text-xs ${on ? "border-moss-800 bg-moss-800 text-cream" : "border-moss-800/20 bg-white"}`}>
                    {r}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="md:col-span-2">
            <label className={label} htmlFor="excerpt">Kurzbeschreibung (für Karten & Vorschau)</label>
            <textarea id="excerpt" rows={2} className={input} value={t.excerpt} onChange={(e) => set("excerpt", e.target.value)} />
          </div>
          <div className="md:col-span-2">
            <span className={label}>Titelbild</span>
            <ImagePicker images={images} value={t.coverImageId ? [t.coverImageId] : []} onChange={(ids) => set("coverImageId", ids[0] ?? null)} preferTripId={trip?.id} label="Titelbild wählen" />
          </div>
          <div className="md:col-span-2">
            <label className={label} htmlFor="intro">Einleitung / Beschreibung</label>
            <textarea id="intro" rows={6} className={input} value={t.intro} onChange={(e) => set("intro", e.target.value)} />
            <MarkdownHint />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl text-moss-950">Reisetage</h2>
          <button
            type="button"
            className={btnSecondary}
            onClick={() => set("days", [...t.days, { id: crypto.randomUUID().slice(0, 8), title: "", date: null, body: "", imageIds: [], placeIds: [] }])}
          >
            + Tag hinzufügen
          </button>
        </div>
        {t.days.length === 0 && <p className="text-sm text-stone-soft">Noch keine Reisetage – füge den ersten Tag hinzu.</p>}
        {t.days.map((d, i) => (
          <fieldset key={d.id} className={card}>
            <legend className="sr-only">Tag {i + 1}</legend>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="font-serif text-lg text-gold">Tag {i + 1}</span>
              <div className="ml-auto flex gap-1">
                <button type="button" className={btnSecondary} onClick={() => moveDay(i, -1)} aria-label="Nach oben">↑</button>
                <button type="button" className={btnSecondary} onClick={() => moveDay(i, 1)} aria-label="Nach unten">↓</button>
                <button type="button" className={btnDanger} onClick={() => confirm("Diesen Tag entfernen?") && set("days", t.days.filter((_, j) => j !== i))}>Entfernen</button>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-[1fr_200px]">
              <div>
                <label className={label} htmlFor={`dt-${d.id}`}>Überschrift</label>
                <input id={`dt-${d.id}`} className={input} value={d.title} onChange={(e) => setDay(i, { title: e.target.value })} />
              </div>
              <div>
                <label className={label} htmlFor={`dd-${d.id}`}>Datum</label>
                <input id={`dd-${d.id}`} type="date" className={input} value={d.date ?? ""} onChange={(e) => setDay(i, { date: e.target.value || null })} />
              </div>
              <div className="md:col-span-2">
                <label className={label} htmlFor={`db-${d.id}`}>Text</label>
                <textarea id={`db-${d.id}`} rows={8} className={`${input} font-[450]`} value={d.body} onChange={(e) => setDay(i, { body: e.target.value })} />
                <MarkdownHint />
              </div>
              <div className="md:col-span-2">
                <span className={label}>Bilder / Bildergalerie (Reihenfolge per Pfeil)</span>
                <ImagePicker images={images} multiple value={d.imageIds} onChange={(ids) => setDay(i, { imageIds: ids })} preferTripId={trip?.id} />
              </div>
              <div className="md:col-span-2">
                <span className={label}>Besuchte Orte</span>
                <div className="flex flex-wrap gap-1.5">
                  {places.map((p) => {
                    const on = d.placeIds.includes(p.id);
                    return (
                      <button key={p.id} type="button" aria-pressed={on} onClick={() => setDay(i, { placeIds: on ? d.placeIds.filter((x) => x !== p.id) : [...d.placeIds, p.id] })} className={`rounded-full border px-2.5 py-1 text-xs ${on ? "border-moss-800 bg-moss-800 text-cream" : "border-moss-800/20 bg-white"}`}>
                        {p.name}
                      </button>
                    );
                  })}
                  <a href="/admin/orte/neu" target="_blank" className="rounded-full border border-dashed border-moss-800/30 px-2.5 py-1 text-xs text-stone-soft">+ neuer Ort ↗</a>
                </div>
              </div>
            </div>
          </fieldset>
        ))}
      </section>
      <button type="submit" className={btnPrimary} disabled={pending}>Speichern</button>
    </form>
  );
}
