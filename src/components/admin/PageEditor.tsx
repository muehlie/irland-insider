"use client";

import { useState, useTransition } from "react";
import type { ContentPage, PageSection } from "@/lib/types";
import { savePage } from "@/app/admin/actions";
import { ImagePicker, type PickImage } from "./ImagePicker";
import { MarkdownHint } from "./MarkdownHint";
import { input, label, card, btnPrimary, btnSecondary, btnDanger } from "./ui";

export function PageEditor({ pageKey, page, images, withSections = true }: { pageKey: string; page: ContentPage; images: PickImage[]; withSections?: boolean }) {
  const [p, setP] = useState(page);
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");
  const setSec = (i: number, patch: Partial<PageSection>) => setP((x) => ({ ...x, sections: x.sections.map((s, j) => (j === i ? { ...s, ...patch } : s)) }));
  const move = (i: number, d: number) =>
    setP((x) => {
      const j = i + d;
      if (j < 0 || j >= x.sections.length) return x;
      const s = [...x.sections];
      [s[i], s[j]] = [s[j], s[i]];
      return { ...x, sections: s };
    });

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await savePage(pageKey, JSON.stringify(p));
          setMsg(r && "error" in r && r.error ? r.error : "Gespeichert.");
        });
      }}
    >
      <section className={card}>
        <div className="grid gap-4">
          <div>
            <label className={label} htmlFor="pt">Seitentitel</label>
            <input id="pt" className={input} value={p.title} onChange={(e) => setP({ ...p, title: e.target.value })} />
          </div>
          <div>
            <label className={label} htmlFor="pi">Einleitung</label>
            <textarea id="pi" rows={5} className={input} value={p.intro} onChange={(e) => setP({ ...p, intro: e.target.value })} />
            <MarkdownHint />
          </div>
        </div>
      </section>

      {withSections && (
        <>
          {p.sections.map((s, i) => (
            <fieldset key={i} className={card}>
              <legend className="sr-only">Abschnitt {i + 1}</legend>
              <div className="mb-3 flex items-center gap-2">
                <span className="text-xs font-semibold text-gorse-deep">Abschnitt {i + 1}</span>
                <div className="ml-auto flex gap-1">
                  <button type="button" className={btnSecondary} onClick={() => move(i, -1)} aria-label="Nach oben">↑</button>
                  <button type="button" className={btnSecondary} onClick={() => move(i, 1)} aria-label="Nach unten">↓</button>
                  <button type="button" className={btnDanger} onClick={() => confirm("Abschnitt entfernen?") && setP({ ...p, sections: p.sections.filter((_, j) => j !== i) })}>Entfernen</button>
                </div>
              </div>
              <div className="grid gap-4">
                <div>
                  <label className={label} htmlFor={`st-${i}`}>Überschrift</label>
                  <input id={`st-${i}`} className={input} value={s.title} onChange={(e) => setSec(i, { title: e.target.value })} />
                </div>
                <div>
                  <label className={label} htmlFor={`sb-${i}`}>Text</label>
                  <textarea id={`sb-${i}`} rows={6} className={input} value={s.body} onChange={(e) => setSec(i, { body: e.target.value })} />
                </div>
                <div>
                  <span className={label}>Bild (optional)</span>
                  <ImagePicker images={images} value={s.imageId ? [s.imageId] : []} onChange={(ids) => setSec(i, { imageId: ids[0] ?? null })} label="Bild wählen" />
                </div>
              </div>
            </fieldset>
          ))}
          <button type="button" className={btnSecondary} onClick={() => setP({ ...p, sections: [...p.sections, { id: "", title: "", body: "", imageId: null }] })}>
            + Abschnitt hinzufügen
          </button>
        </>
      )}

      <div className="flex items-center gap-3">
        <button className={btnPrimary} disabled={pending}>{pending ? "Speichere …" : "Speichern"}</button>
        {msg && <span role="status" className="text-sm text-atlantic-light">{msg}</span>}
      </div>
    </form>
  );
}
