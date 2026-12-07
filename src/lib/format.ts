import { IRELAND_BOUNDS, IRELAND_VIEWBOX } from "./ireland-shape";

const monthYear = new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric" });
const full = new Intl.DateTimeFormat("de-DE", { day: "numeric", month: "long", year: "numeric" });
const dayMonth = new Intl.DateTimeFormat("de-DE", { day: "numeric", month: "long" });
const weekday = new Intl.DateTimeFormat("de-DE", { weekday: "long", day: "numeric", month: "long" });

export const fmtDate = (d: string) => full.format(new Date(d));
export const fmtMonth = (d: string) => monthYear.format(new Date(d));
export const fmtWeekday = (d: string) => weekday.format(new Date(d));

export function fmtRange(start: string, end: string) {
  const a = new Date(start);
  const b = new Date(end);
  if (!end || start === end) return full.format(a);
  if (a.getFullYear() === b.getFullYear()) return `${dayMonth.format(a)} – ${full.format(b)}`;
  return `${full.format(a)} – ${full.format(b)}`;
}

export function fmtCoord(lat: number, lng: number) {
  const f = (v: number, pos: string, neg: string) => `${Math.abs(v).toFixed(4)}° ${v >= 0 ? pos : neg}`;
  return `${f(lat, "N", "S")}, ${f(lng, "O", "W")}`;
}

/** Projiziert Längen-/Breitengrad auf die SVG-Irlandkarte (gleiche Projektion wie der Umriss). */
export function projectToIreland(lat: number, lng: number) {
  const { lon0, lat1, k, scale } = IRELAND_BOUNDS;
  return {
    x: (lng - lon0) * k * scale,
    y: (lat1 - lat) * scale,
    xPct: (((lng - lon0) * k * scale) / IRELAND_VIEWBOX.width) * 100,
    yPct: (((lat1 - lat) * scale) / IRELAND_VIEWBOX.height) * 100,
  };
}

export function siteUrl() {
  return (process.env.SITE_URL ?? "https://irlandinsider.de").replace(/\/$/, "");
}
