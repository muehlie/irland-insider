import Link from "next/link";
import { IRELAND_PATH, IRELAND_VIEWBOX } from "@/lib/ireland-shape";
import { projectToIreland } from "@/lib/format";

export type MiniMapPoint = { id: string; name: string; lat: number; lng: number; href: string; label?: string };

/**
 * Lokal erzeugte Irland-Übersichtskarte (SVG, keine externen Daten).
 * Dient als Lieblingsorte-Karte auf der Startseite und als datenschutzfreundliche Vorschau der Kartenseite.
 */
export function MiniMap({ points, className = "" }: { points: MiniMapPoint[]; className?: string }) {
  return (
    <div className={`relative ${className}`} style={{ aspectRatio: `${IRELAND_VIEWBOX.width} / ${IRELAND_VIEWBOX.height}` }}>
      <svg viewBox={`0 0 ${IRELAND_VIEWBOX.width} ${IRELAND_VIEWBOX.height}`} className="absolute inset-0 h-full w-full" role="img" aria-label="Umrisskarte von Irland">
        <defs>
          <linearGradient id="mm-land" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#b6c9a0" />
            <stop offset="1" stopColor="#86a06f" />
          </linearGradient>
        </defs>
        <path d={IRELAND_PATH} fill="#000" opacity=".06" transform="translate(10 14)" />
        <path d={IRELAND_PATH} fill="url(#mm-land)" stroke="#f8f5ee" strokeWidth="3" strokeLinejoin="round" />
      </svg>
      <ul className="absolute inset-0" role="list">
        {points.map((p) => {
          const { xPct, yPct } = projectToIreland(p.lat, p.lng);
          return (
            <li key={p.id} className="absolute" style={{ left: `${xPct}%`, top: `${yPct}%` }}>
              <Link
                href={p.href}
                className="group absolute -translate-x-1/2 -translate-y-1/2 p-2"
                aria-label={`${p.name}${p.label ? ` – ${p.label}` : ""}`}
              >
                <span className="block h-3 w-3 rounded-full bg-moss-800 ring-2 ring-cream ring-offset-1 ring-offset-gold transition-transform duration-300 group-hover:scale-150 group-focus-visible:scale-150" />
                <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 -translate-x-1/2 whitespace-nowrap rounded-md bg-moss-950 px-2.5 py-1 text-xs text-cream opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  {p.name}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
