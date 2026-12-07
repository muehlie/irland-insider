import Link from "next/link";
import { Triquetra } from "./Ornament";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-moss-950 text-cream/80">
      <div className="container-page relative grid gap-10 py-16 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-serif text-2xl text-cream">
            irland<span className="italic text-gold-light">insider</span>
            <span className="text-base text-cream/50">.de</span>
          </p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/60">
            Ein privates Reiseportal über Irland – mit persönlichen Reiseberichten, eigenen Fotos und Lieblingsorten. Ohne Werbung, ohne Tracking.
          </p>
          <Triquetra className="mt-6 h-7 w-7 text-gold/50" />
        </div>
        <nav aria-label="Entdecken">
          <p className="eyebrow mb-4 text-gold-light">Entdecken</p>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-cream" href="/reiseblog">Reiseblog</Link></li>
            <li><Link className="hover:text-cream" href="/galerie">Bildergalerie</Link></li>
            <li><Link className="hover:text-cream" href="/karte">Irland-Karte</Link></li>
            <li><Link className="hover:text-cream" href="/allgemeines">Über Irland</Link></li>
            <li><Link className="hover:text-cream" href="/nuetzliche-infos">Nützliche Infos</Link></li>
          </ul>
        </nav>
        <nav aria-label="Rechtliches">
          <p className="eyebrow mb-4 text-gold-light">Rechtliches</p>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-cream" href="/impressum">Impressum</Link></li>
            <li><Link className="hover:text-cream" href="/datenschutz">Datenschutz</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-cream/10">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-cream/45 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} irlandinsider.de · Alle Fotos und Texte privat</p>
          <p>
            <Link href="/impressum" className="hover:text-cream">Impressum</Link>
            <span className="mx-2">·</span>
            <Link href="/datenschutz" className="hover:text-cream">Datenschutz</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
