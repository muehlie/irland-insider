"use client";

import Link from "next/link";
import { useState } from "react";
import { MiniMap } from "./MiniMap";
import { regionGa } from "@/lib/irish";
import { fmtCoord } from "@/lib/format";

export type FavoritePlace = { id: string; name: string; region: string; lat: number; lng: number; href: string };

/** Lieblingsorte als Liste neben der Karte; Liste und Kartenpunkte heben sich gegenseitig hervor. */
export function Favorites({ places }: { places: FavoritePlace[] }) {
  const [active, setActive] = useState<string | null>(null);
  const current = places.find((p) => p.id === active);

  return (
    <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-20">
      <div>
        <ul className="border-b border-white/12" role="list">
          {places.map((p, i) => (
            <li key={p.id}>
              <Link
                href={p.href}
                onMouseEnter={() => setActive(p.id)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(p.id)}
                onBlur={() => setActive(null)}
                className={`group grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-baseline gap-3 border-t border-white/12 py-3.5 transition-colors duration-150 ${
                  active === p.id ? "text-gorse" : "text-mist"
                }`}
              >
                <span className="text-[0.875rem] tabular-nums text-white/45">{String(i + 1).padStart(2, "0")}</span>
                <span className="h-section text-[1.45rem] sm:text-[1.6rem]">{p.name}</span>
                <span className="text-right leading-tight">
                  {regionGa(p.region) && <span lang="ga" className="ga block text-[0.95rem] text-surf">{regionGa(p.region)}</span>}
                  <span className="text-[0.8125rem] text-white/55">{p.region}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-4 h-5 text-[0.875rem] tabular-nums text-white/55" aria-live="polite">
          {current ? fmtCoord(current.lat, current.lng) : "Fahre über einen Ort, um ihn auf der Karte zu finden."}
        </p>
      </div>
      <MiniMap tone="dark" uid="fav" className="mx-auto w-full max-w-[30rem]" points={places} activeId={active} onPointHover={setActive} />
    </div>
  );
}
