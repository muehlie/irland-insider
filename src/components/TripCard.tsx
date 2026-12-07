import Link from "next/link";
import type { MediaImage, Trip } from "@/lib/types";
import { Picture } from "./Picture";
import { fmtRange } from "@/lib/format";
import { regionGa } from "@/lib/irish";

function Regions({ regions, light = false }: { regions: string[]; light?: boolean }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1" role="list" aria-label="Regionen">
      {regions.map((r) => (
        <li key={r} className="leading-tight">
          {regionGa(r) && <span lang="ga" className={`ga block text-[0.95rem] ${light ? "text-gorse" : "text-atlantic-light"}`}>{regionGa(r)}</span>}
          <span className={`text-[0.875rem] font-medium ${light ? "text-white/75" : "text-ink-soft"}`}>{r}</span>
        </li>
      ))}
    </ul>
  );
}

const Arrow = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M4 12h16M14 6l6 6-6 6" />
  </svg>
);

/** Eine Reise als Zeile im Reiseverzeichnis. Das Foto öffnet sich beim Darüberfahren. */
export function TripRow({ trip, cover, index, headingLevel = 3 }: { trip: Trip; cover?: MediaImage; index: number; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className="group relative grid gap-5 border-t border-ink/15 py-8 sm:grid-cols-[3rem_minmax(0,1fr)_auto] sm:gap-8 md:py-10 lg:grid-cols-[3rem_minmax(0,1.4fr)_minmax(0,0.7fr)_21rem] lg:items-center">
      <span className="hidden pt-1 text-[0.9375rem] tabular-nums text-ink-soft sm:block lg:self-start" aria-hidden="true">
        {String(index + 1).padStart(2, "0")}
      </span>
      <div className="min-w-0">
        <p className="text-[0.9375rem] text-ink-soft">
          <time dateTime={trip.startDate}>{fmtRange(trip.startDate, trip.endDate)}</time>
        </p>
        <H className="h-section mt-2 text-[clamp(1.75rem,3.4vw,2.75rem)] text-ink">
          <Link href={`/reiseblog/${trip.slug}`} className="after:absolute after:inset-0">
            {trip.title}
          </Link>
        </H>
        {trip.subtitle && <p className="mt-2 font-serif text-lg italic text-ink-soft">{trip.subtitle}</p>}
      </div>
      <div className="hidden lg:block">
        <Regions regions={trip.regions} />
      </div>
      <div className="relative order-first sm:order-none sm:row-span-1 lg:order-none">
        {cover && (
          <div className="aspect-[3/2] w-full overflow-hidden rounded-[3px] [clip-path:inset(0_0_0_0)] sm:w-44 lg:w-full lg:[clip-path:inset(7%_9%_7%_9%_round_3px)] lg:transition-[clip-path] lg:duration-300 lg:ease-[var(--ease-out)] lg:group-hover:[clip-path:inset(0_0_0_0_round_3px)]">
            <Picture image={cover} sizes="(min-width:1024px) 280px, (min-width:640px) 176px, 100vw" imgClassName="h-full w-full object-cover" alt="" />
          </div>
        )}
        <span className="absolute right-3 top-3 hidden h-10 w-10 place-items-center rounded-full bg-gorse text-atlantic-deep opacity-0 transition-[opacity,transform] duration-200 ease-[var(--ease-out)] group-hover:opacity-100 lg:grid lg:-translate-x-2 lg:group-hover:translate-x-0">
          <Arrow className="h-5 w-5" />
        </span>
      </div>
    </article>
  );
}

/** Die neueste Reise groß: Foto über die volle Breite, Titel darunter. */
export function TripFeature({ trip, cover }: { trip: Trip; cover?: MediaImage }) {
  return (
    <article className="group relative">
      {cover && (
        <div className="reveal overflow-hidden rounded-[3px]">
          <Picture image={cover} sizes="100vw" priority imgClassName="aspect-[16/10] w-full object-cover transition-transform duration-[1.2s] ease-[var(--ease-out)] group-hover:scale-[1.02] md:aspect-[21/9]" />
        </div>
      )}
      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-16">
        <div>
          <p className="text-[0.9375rem] text-ink-soft">
            Neueste Reise · <time dateTime={trip.startDate}>{fmtRange(trip.startDate, trip.endDate)}</time>
          </p>
          <h2 className="h-display mt-3 text-[clamp(2.5rem,5.5vw,4.75rem)] text-ink">
            <Link href={`/reiseblog/${trip.slug}`} className="after:absolute after:inset-0">
              {trip.title}
            </Link>
          </h2>
          {trip.subtitle && <p className="mt-3 font-serif text-xl italic text-ink-soft">{trip.subtitle}</p>}
        </div>
        <div className="lg:pt-10">
          <Regions regions={trip.regions} />
          <p className="mt-5 font-serif text-lg leading-relaxed text-ink/85">{trip.excerpt}</p>
          <span className="mt-6 inline-flex items-center gap-2 font-medium text-ink">
            Reisebericht lesen
            <Arrow className="h-5 w-5 transition-transform duration-200 ease-[var(--ease-out)] group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </article>
  );
}
