"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Map as LeafletMap, Marker } from "leaflet";
import { MiniMap } from "./MiniMap";

export type MapPlace = {
  id: string;
  slug: string;
  name: string;
  region: string;
  lat: number;
  lng: number;
  description: string;
  categories: string[];
  thumb: string | null;
  thumbAlt: string;
  imageCount: number;
  trips: { slug: string; title: string }[];
};

const CONSENT_KEY = "irl-map-consent";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function popupHtml(p: MapPlace) {
  const trip = p.trips[0];
  return `
    <div class="text-[13px] leading-snug">
      ${p.thumb ? `<img src="${p.thumb}" alt="${esc(p.thumbAlt)}" class="block h-36 w-full object-cover" loading="lazy">` : ""}
      <div class="p-4">
        <p class="text-[12px] font-medium text-[#4d5f63]">${esc(p.region)}</p>
        <h3 class="mt-0.5 text-lg font-semibold tracking-tight text-[#12272d]" style="font-stretch:108%">${esc(p.name)}</h3>
        ${trip ? `<p class="mt-0.5 text-xs text-[#4d5f63]">Reise: ${esc(trip.title)}</p>` : ""}
        <p class="mt-2 text-[#12272d]" style="font-family:var(--font-serif)">${esc(p.description)}</p>
        <p class="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-medium">
          ${p.imageCount ? `<a href="/galerie?ort=${p.slug}" style="color:#12272d;text-decoration:underline;text-decoration-color:#f2bd2c;text-decoration-thickness:2px;text-underline-offset:3px">Bilder ansehen (${p.imageCount})</a>` : ""}
          ${trip ? `<a href="/reiseblog/${trip.slug}#ort-${p.slug}" style="color:#12272d;text-decoration:underline;text-decoration-color:#f2bd2c;text-decoration-thickness:2px;text-underline-offset:3px">Reisebericht lesen</a>` : ""}
        </p>
      </div>
    </div>`;
}

export function IrelandMap({ places, initialSlug }: { places: MapPlace[]; initialSlug?: string }) {
  const [consent, setConsent] = useState(false);
  const [remember, setRemember] = useState(false);
  const [trip, setTrip] = useState("");
  const [region, setRegion] = useState("");
  const [category, setCategory] = useState("");
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const markers = useRef(new Map<string, Marker>());

  useEffect(() => {
    try {
      if (localStorage.getItem(CONSENT_KEY) === "1") setConsent(true);
    } catch {}
  }, []);

  const tripOptions = useMemo(() => {
    const m = new Map<string, string>();
    places.forEach((p) => p.trips.forEach((t) => m.set(t.slug, t.title)));
    return [...m];
  }, [places]);
  const regions = useMemo(() => [...new Set(places.map((p) => p.region))].sort(), [places]);
  const categories = useMemo(() => [...new Set(places.flatMap((p) => p.categories))].sort((a, b) => a.localeCompare(b, "de")), [places]);

  const visible = useMemo(
    () =>
      places.filter(
        (p) => (!trip || p.trips.some((t) => t.slug === trip)) && (!region || p.region === region) && (!category || p.categories.includes(category)),
      ),
    [places, trip, region, category],
  );

  // Karte initialisieren – erst nach Einwilligung
  useEffect(() => {
    if (!consent || !el.current || map.current) return;
    let disposed = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (disposed || !el.current) return;
      const m = L.map(el.current, { scrollWheelZoom: false, zoomSnap: 0.5, maxBounds: [[49.5, -14], [57.5, -3]] }).fitBounds([[51.35, -10.6], [55.4, -5.4]]);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>-Mitwirkende',
      }).addTo(m);
      m.on("focus", () => m.scrollWheelZoom.enable());
      m.on("blur", () => m.scrollWheelZoom.disable());
      const icon = L.divIcon({ className: "irl-marker", html: "<span></span>", iconSize: [28, 28], iconAnchor: [14, 14], popupAnchor: [0, -12] });
      for (const p of places) {
        const mk = L.marker([p.lat, p.lng], { icon, title: p.name, alt: p.name, keyboard: true }).bindPopup(popupHtml(p), { maxWidth: 280, minWidth: 260 });
        markers.current.set(p.id, mk);
      }
      map.current = m;
      setTick((t) => t + 1);
    })();
    return () => {
      disposed = true;
      map.current?.remove();
      map.current = null;
      markers.current.clear();
    };
  }, [consent, places]);

  const [tick, setTick] = useState(0);

  // Filter anwenden
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const ids = new Set(visible.map((p) => p.id));
    markers.current.forEach((mk, id) => (ids.has(id) ? mk.addTo(m) : mk.remove()));
    if (visible.length && (trip || region || category)) {
      m.fitBounds(visible.map((p) => [p.lat, p.lng] as [number, number]), { padding: [60, 60], maxZoom: 11 });
    }
  }, [visible, tick, trip, region, category]);

  // Direkt verlinkter Ort (?ort=…)
  useEffect(() => {
    const m = map.current;
    if (!m || !initialSlug) return;
    const p = places.find((x) => x.slug === initialSlug);
    if (!p) return;
    m.setView([p.lat, p.lng], 11);
    markers.current.get(p.id)?.openPopup();
  }, [tick, initialSlug, places]);

  const accept = () => {
    if (remember) {
      try {
        localStorage.setItem(CONSENT_KEY, "1");
      } catch {}
    }
    setConsent(true);
  };

  const select = "rounded-full border border-ink/20 bg-transparent px-4 py-2.5 text-[0.9375rem] text-ink transition-colors duration-150 hover:border-ink/50 focus:border-ink";

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3" role="group" aria-label="Kartenfilter">
        <label className="sr-only" htmlFor="f-trip">Reise</label>
        <select id="f-trip" className={select} value={trip} onChange={(e) => setTrip(e.target.value)}>
          <option value="">Alle Reisen</option>
          {tripOptions.map(([slug, title]) => <option key={slug} value={slug}>{title}</option>)}
        </select>
        <label className="sr-only" htmlFor="f-region">Region</label>
        <select id="f-region" className={select} value={region} onChange={(e) => setRegion(e.target.value)}>
          <option value="">Alle Regionen</option>
          {regions.map((r) => <option key={r}>{r}</option>)}
        </select>
        <label className="sr-only" htmlFor="f-cat">Kategorie</label>
        <select id="f-cat" className={select} value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">Alle Kategorien</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <span className="text-[0.9375rem] tabular-nums text-ink-soft" aria-live="polite">{visible.length} Orte</span>
        {consent && (
          <button
            type="button"
            className="ml-auto text-[0.8125rem] text-ink-soft underline underline-offset-4"
            onClick={() => {
              try { localStorage.removeItem(CONSENT_KEY); } catch {}
              setConsent(false);
            }}
          >
            Einwilligung widerrufen
          </button>
        )}
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="relative overflow-hidden rounded-[3px] bg-atlantic">
          {consent ? (
            <div ref={el} className="h-[70svh] min-h-[420px] w-full [&_.leaflet-tile-pane]:[filter:saturate(.55)_hue-rotate(-8deg)_contrast(.95)]" aria-label="Interaktive Irland-Karte" />
          ) : (
            <div className="contours grid min-h-[420px] gap-10 p-6 text-mist sm:grid-cols-[1fr_1.1fr] sm:p-12">
              <MiniMap tone="dark" uid="karte" className="mx-auto w-full max-w-sm" points={visible.map((p) => ({ id: p.id, name: p.name, lat: p.lat, lng: p.lng, href: p.trips[0] ? `/reiseblog/${p.trips[0].slug}#ort-${p.slug}` : `/galerie?ort=${p.slug}` }))} />
              <div className="self-center">
                <p className="text-[0.9375rem] text-surf">Datenschutz</p>
                <h2 className="h-section mt-2 text-[2.25rem]">Interaktive Karte laden?</h2>
                <p className="mt-4 font-serif leading-relaxed text-mist/75">
                  Die detaillierte Karte nutzt Kartenkacheln von OpenStreetMap. Beim Laden wird deine IP-Adresse an die Server der OpenStreetMap Foundation übertragen.
                  Mehr dazu in der <a href="/datenschutz#karte" className="text-mist underline decoration-gorse decoration-2 underline-offset-4">Datenschutzerklärung</a>. Bis dahin siehst du eine lokal erzeugte Übersicht.
                </p>
                <label className="mt-6 flex items-center gap-2.5 text-[0.9375rem] text-mist/85">
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 accent-[#f2bd2c]" />
                  Auswahl merken
                </label>
                <button type="button" onClick={accept} className="btn-gorse mt-6">Karte laden</button>
              </div>
            </div>
          )}
        </div>

        <aside aria-label="Ortsliste">
          <ul className="max-h-[70svh] overflow-y-auto border-b border-ink/12 pr-1" role="list">
            {visible.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  className="group flex w-full items-center gap-4 border-t border-ink/12 py-3 text-left transition-colors duration-150 hover:bg-ink/[0.04]"
                  onClick={() => {
                    const m = map.current;
                    if (m) {
                      m.flyTo([p.lat, p.lng], 11, { duration: 1.2 });
                      markers.current.get(p.id)?.openPopup();
                      el.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                    } else {
                      window.location.href = p.trips[0] ? `/reiseblog/${p.trips[0].slug}#ort-${p.slug}` : `/galerie?ort=${p.slug}`;
                    }
                  }}
                >
                  {p.thumb ? <img src={p.thumb} alt="" className="h-14 w-16 shrink-0 rounded-[3px] object-cover" loading="lazy" /> : <span className="h-14 w-16 shrink-0 rounded-[3px] bg-limestone" />}
                  <span className="min-w-0">
                    <span className="block truncate text-[1.05rem] font-semibold tracking-tight text-ink">{p.name}</span>
                    <span className="block truncate text-[0.8125rem] text-ink-soft">{p.region}{p.trips[0] ? ` · ${p.trips[0].title}` : ""}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
