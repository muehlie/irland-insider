import Link from "next/link";
import type { MediaImage, Trip } from "@/lib/types";
import { Picture } from "./Picture";
import { fmtRange } from "@/lib/format";

export function TripCard({ trip, cover, large = false, headingLevel = 3 }: { trip: Trip; cover?: MediaImage; large?: boolean; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className="group card-hover relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-[0_1px_2px_rgba(20,34,25,.06),0_12px_40px_-18px_rgba(20,34,25,.25)]">
      <div className={`relative overflow-hidden ${large ? "aspect-[16/10]" : "aspect-[4/3]"}`}>
        {cover && (
          <Picture
            image={cover}
            sizes={large ? "(min-width:1024px) 50vw, 100vw" : "(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"}
            imgClassName="h-full w-full object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-105"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-moss-950/40 via-transparent to-transparent" />
        <p className="absolute bottom-4 left-5 rounded-full bg-cream/90 px-3 py-1 text-xs font-medium text-moss-900 backdrop-blur">
          <time dateTime={trip.startDate}>{fmtRange(trip.startDate, trip.endDate)}</time>
        </p>
      </div>
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        {trip.regions.length > 0 && <p className="eyebrow">{trip.regions.join(" · ")}</p>}
        <H className={`mt-2 font-serif font-normal leading-tight text-moss-950 ${large ? "text-3xl" : "text-2xl"}`}>
          <Link href={`/reiseblog/${trip.slug}`} className="after:absolute after:inset-0">
            {trip.title}
          </Link>
        </H>
        {trip.subtitle && <p className="mt-1 font-serif italic text-stone-soft">{trip.subtitle}</p>}
        <p className="mt-4 flex-1 text-[0.95rem] leading-relaxed text-stone-soft">{trip.excerpt}</p>
        <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-moss-800">
          Reisebericht lesen
          <svg viewBox="0 0 24 24" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </span>
      </div>
    </article>
  );
}
