import Link from "next/link";
import { IRELAND_PATH, IRELAND_VIEWBOX } from "@/lib/ireland-shape";
import { projectToIreland } from "@/lib/format";

export type MiniMapPoint = { id: string; name: string; lat: number; lng: number; href: string; label?: string };

type Props = {
  points: MiniMapPoint[];
  className?: string;
  /** "dark" auf Atlantik-Flächen, "light" auf hellem Grund */
  tone?: "light" | "dark";
  /** eindeutiges Präfix für SVG-IDs, falls mehrere Karten auf einer Seite stehen */
  uid?: string;
  activeId?: string | null;
  onPointHover?: (id: string | null) => void;
};

const TONES = {
  light: { coast: "#cdd8ab", mid: "#b2c283", mid2: "#9bb06c", inland2: "#87a05a", inland: "#738d4a", line: "#3f5a2c", lineOpacity: 0.45, edge: "#eef0eb", sea: "#12272d" },
  dark: { coast: "#3a7a63", mid: "#2f6b57", mid2: "#285e4d", inland2: "#215243", inland: "#1b473a", line: "#9fc1c4", lineOpacity: 0.35, edge: "#9fc1c4", sea: "#000000" },
};

/**
 * Lokal erzeugte Irland-Karte (SVG, keine externen Daten).
 * Die Insel ist in Höhenbänder von der Küste nach innen gestuft – wie auf einer topografischen Karte.
 */
export function MiniMap({ points, className = "", tone = "light", uid = "mm", activeId = null, onPointHover }: Props) {
  const t = TONES[tone];
  const clip = `${uid}-clip`;
  // Höhenbänder: ein Strich an der (abgeschnittenen) Küstenlinie reicht halb so weit ins Land, wie er breit ist.
  // Von breit nach schmal gezeichnet; der jeweils 3 Einheiten breitere Strich darunter wird zur Höhenlinie.
  const levels = [
    { w: 300, c: t.inland2 },
    { w: 190, c: t.mid2 },
    { w: 110, c: t.mid },
    { w: 44, c: t.coast },
  ];

  return (
    <div className={`relative ${className}`} style={{ aspectRatio: `${IRELAND_VIEWBOX.width} / ${IRELAND_VIEWBOX.height}` }}>
      <svg viewBox={`0 0 ${IRELAND_VIEWBOX.width} ${IRELAND_VIEWBOX.height}`} className="absolute inset-0 h-full w-full overflow-visible" role="img" aria-label="Umrisskarte von Irland">
        <defs>
          <clipPath id={clip}>
            <path d={IRELAND_PATH} />
          </clipPath>
        </defs>
        <path d={IRELAND_PATH} fill={t.sea} opacity=".12" transform="translate(12 18)" />
        <g clipPath={`url(#${clip})`}>
          <path d={IRELAND_PATH} fill={t.inland} />
          {levels.map((l) => (
            <g key={l.w}>
              <path d={IRELAND_PATH} fill="none" stroke={t.line} strokeOpacity={t.lineOpacity} strokeWidth={l.w + 3} strokeLinejoin="round" />
              <path d={IRELAND_PATH} fill="none" stroke={l.c} strokeWidth={l.w} strokeLinejoin="round" />
            </g>
          ))}
        </g>
        <path d={IRELAND_PATH} fill="none" stroke={t.edge} strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
      <ul className="absolute inset-0" role="list">
        {points.map((p) => {
          const { xPct, yPct } = projectToIreland(p.lat, p.lng);
          const active = activeId === p.id;
          return (
            <li key={p.id} className={`absolute ${active ? "z-20" : "z-10"}`} style={{ left: `${xPct}%`, top: `${yPct}%` }}>
              <Link
                href={p.href}
                className="group absolute -translate-x-1/2 -translate-y-1/2 p-2"
                aria-label={`${p.name}${p.label ? ` – ${p.label}` : ""}`}
                onMouseEnter={onPointHover ? () => onPointHover(p.id) : undefined}
                onMouseLeave={onPointHover ? () => onPointHover(null) : undefined}
                onFocus={onPointHover ? () => onPointHover(p.id) : undefined}
                onBlur={onPointHover ? () => onPointHover(null) : undefined}
              >
                <span
                  className={`block h-3 w-3 rounded-full bg-gorse shadow-[0_0_0_2.5px_var(--color-atlantic),0_3px_8px_rgba(0,0,0,.35)] transition-transform duration-200 ease-[var(--ease-out)] group-hover:scale-150 group-focus-visible:scale-150 ${
                    active ? "scale-150" : ""
                  }`}
                />
                <span
                  className={`pointer-events-none absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-[4px] bg-ink px-2.5 py-1.5 text-[0.8125rem] font-medium text-mist shadow-lg transition-[opacity,transform] duration-150 ease-[var(--ease-out)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 ${
                    active ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"
                  }`}
                >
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
