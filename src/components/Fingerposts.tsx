import Link from "next/link";
import type { MediaImage } from "@/lib/types";
import { Picture } from "./Picture";

export type Sign = { href: string; ga: string; title: string; count: number; unit: [string, string] };

/**
 * Irischer Wegweiser (Fingerpost): weiße Schilder an einem Mast, irischer Name kursiv über dem deutschen.
 * Wo auf echten Schildern die Kilometer stehen, steht hier, wie viel es in der Rubrik zu entdecken gibt.
 */
function SignBoard({ sign, dir }: { sign: Sign; dir: "left" | "right" }) {
  const tip = dir === "right" ? "polygon(0 0, calc(100% - 2.25rem) 0, 100% 50%, calc(100% - 2.25rem) 100%, 0 100%)" : "polygon(2.25rem 0, 100% 0, 100% 100%, 2.25rem 100%, 0 50%)";
  const shape = dir === "right" ? "M0.5 0.5H92L99.5 50L92 99.5H0.5Z" : "M8 0.5H99.5V99.5H8L0.5 50Z";
  return (
    <Link
      href={sign.href}
      className={`group relative block w-full max-w-[34rem] transition-transform duration-200 ease-[var(--ease-out)] active:scale-[0.98] ${
        dir === "right" ? "origin-left hover:rotate-[-1.2deg]" : "origin-right hover:rotate-[1.2deg] lg:ml-auto"
      }`}
    >
      <span className="absolute inset-0 bg-[#fbfbf7] shadow-[0_14px_30px_-14px_rgba(0,0,0,.6)]" style={{ clipPath: tip }} aria-hidden="true" />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-[5px] h-[calc(100%-10px)] w-[calc(100%-10px)]" aria-hidden="true">
        <path d={shape} fill="none" stroke="#12272d" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className={`relative flex items-center gap-6 py-4 text-ink ${dir === "right" ? "pl-6 pr-14" : "flex-row-reverse pl-14 pr-6 text-right"}`}>
        <span className="min-w-0 flex-1">
          <span lang="ga" className="ga block text-[1.05rem] leading-tight text-atlantic-light">{sign.ga}</span>
          <span className="h-section block text-[1.65rem] leading-tight sm:text-[1.9rem]">{sign.title}</span>
        </span>
        <span className="shrink-0 text-center leading-none">
          <span className="block text-[1.9rem] font-[620] tabular-nums tracking-tight" style={{ fontStretch: "90%" }}>{sign.count}</span>
          <span className="mt-1 block text-[0.8125rem] font-medium text-ink-soft">{sign.count === 1 ? sign.unit[0] : sign.unit[1]}</span>
        </span>
      </span>
    </Link>
  );
}

export function Fingerposts({ signs, image, ga, title }: { signs: Sign[]; image?: MediaImage; ga: string; title: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-atlantic-deep py-24 text-white sm:py-32" aria-labelledby="wegweiser">
      {image && <Picture image={image} sizes="100vw" className="absolute inset-0 -z-10" imgClassName="h-full w-full object-cover" alt="" />}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(8,35,41,.82)_0%,rgba(8,35,41,.45)_55%,rgba(8,35,41,.25)_100%)]" />
      <div className="container-page grid items-center gap-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)]">
        <div>
          <p lang="ga" className="ga text-xl text-gorse">{ga}</p>
          <h2 id="wegweiser" className="h-display mt-3 text-[clamp(2.5rem,5vw,4.5rem)]">{title}</h2>
          <p className="mt-6 max-w-sm font-serif text-lg leading-relaxed text-white/80">
            Wie an jeder irischen Kreuzung: Der Wegweiser zeigt dir die Richtung, die Zahl sagt dir, wie weit es dort geht.
          </p>
        </div>

        {/* Mast mit Schildern – abwechselnd nach rechts und links */}
        <div className="relative">
          <span aria-hidden="true" className="absolute bottom-[-6rem] left-3 top-[-1.5rem] w-3 rounded-t-sm bg-[linear-gradient(90deg,#3b4a4d,#5d6e71_45%,#2a3638)] shadow-[4px_0_12px_rgba(0,0,0,.35)] lg:left-1/2 lg:-translate-x-1/2" />
          <span aria-hidden="true" className="absolute left-2 top-[-2rem] h-3 w-5 rounded-t-full bg-[#4a5a5d] lg:left-1/2 lg:-translate-x-1/2" />
          <ul className="relative space-y-4" role="list">
            {signs.map((s, i) => {
              const dir = i % 2 === 0 ? "right" : "left";
              return (
                <li key={s.href} className={`pl-7 lg:w-[calc(50%-0.375rem)] lg:pl-0 ${dir === "right" ? "lg:ml-[calc(50%+0.375rem)]" : ""}`}>
                  {/* Auf schmalen Bildschirmen zeigen alle Schilder nach rechts */}
                  <div className="lg:hidden"><SignBoard sign={s} dir="right" /></div>
                  <div className="hidden lg:block"><SignBoard sign={s} dir={dir} /></div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
