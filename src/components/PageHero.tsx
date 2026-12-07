import type { MediaImage } from "@/lib/types";
import { Picture } from "./Picture";

type HeroProps = {
  /** Irische Zeile über dem Titel (wie auf zweisprachigen Wegweisern) */
  ga?: string;
  /** Kurze deutsche Einordnung neben der irischen Zeile, z. B. Regionen */
  kicker?: string;
  title: string;
  intro?: string;
  image?: MediaImage;
  children?: React.ReactNode;
};

function Kicker({ ga, kicker, light }: { ga?: string; kicker?: string; light?: boolean }) {
  if (!ga && !kicker) return null;
  return (
    <p className={`flex flex-wrap items-baseline gap-x-3 gap-y-1 text-lg ${light ? "text-white/80" : "text-ink-soft"}`}>
      {ga && <span lang="ga" className={`ga ${light ? "text-gorse" : "text-atlantic-light"}`}>{ga}</span>}
      {ga && kicker && <span aria-hidden="true" className={`h-px w-6 self-center ${light ? "bg-white/40" : "bg-ink/25"}`} />}
      {kicker && <span className="font-sans text-[0.95rem] font-medium">{kicker}</span>}
    </p>
  );
}

/** Großer Seitenkopf mit Foto (transparenter Header darüber via data-hero). */
export function PageHero({ ga, kicker, title, intro, image, children }: HeroProps) {
  return (
    <section data-hero className="relative isolate flex min-h-[78svh] items-end overflow-hidden bg-atlantic-deep pb-12 pt-36 text-white sm:pb-16">
      {image && <Picture image={image} priority sizes="100vw" className="absolute inset-0 -z-10" imgClassName="h-full w-full object-cover" />}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(8,35,41,.55)_0%,rgba(8,35,41,0)_30%,rgba(8,35,41,.1)_55%,rgba(8,35,41,.88)_100%)]" />
      <div className="container-page">
        <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <Kicker ga={ga} kicker={kicker} light />
            <h1 className="h-display mt-4 text-[clamp(2.75rem,7.5vw,7rem)]">{title}</h1>
          </div>
          {intro && <p className="max-w-md font-serif text-lg leading-relaxed text-white/88 lg:pb-3 lg:text-xl">{intro}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}

export function SimpleHeader({ ga, kicker, title, intro, children }: Omit<HeroProps, "image">) {
  return (
    <header className="pb-12 pt-36 sm:pb-16 sm:pt-44">
      <div className="container-page">
        <Kicker ga={ga} kicker={kicker} />
        <div className="mt-4 grid items-end gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-16">
          <h1 className="h-display text-[clamp(2.75rem,7vw,6.25rem)] text-ink">{title}</h1>
          {intro && <p className="max-w-md font-serif text-lg leading-relaxed text-ink-soft lg:pb-2">{intro}</p>}
        </div>
        {children}
      </div>
    </header>
  );
}
