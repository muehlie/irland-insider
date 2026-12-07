import Link from "next/link";
import { Wordmark } from "./Header";
import { Ogham } from "./Ogham";
import { GA } from "@/lib/irish";

const LINKS = [
  { href: "/reiseblog", label: "Reiseblog" },
  { href: "/galerie", label: "Bildergalerie" },
  { href: "/karte", label: "Irland-Karte" },
  { href: "/allgemeines", label: "Über Irland" },
  { href: "/nuetzliche-infos", label: "Nützliche Infos" },
];

export function Footer() {
  return (
    <footer className="contours relative overflow-hidden bg-atlantic-deep text-mist">
      <div className="container-page pt-20 sm:pt-28">
        <div className="grid gap-12 md:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <p lang="ga" className="ga text-xl text-surf">{GA.goodbye}</p>
            <p className="h-section mt-2 max-w-md text-3xl sm:text-4xl">Komm gut nach Hause – und bald wieder.</p>
            <p className="mt-6 max-w-sm font-serif text-[0.98rem] leading-relaxed text-mist/65">
              Ein privates Reiseportal über Irland: eigene Reisen, eigene Fotos, eigene Lieblingsorte. Ohne Werbung, ohne Tracking.
            </p>
          </div>
          <nav aria-label="Entdecken">
            <p className="label text-mist/50">Entdecken</p>
            <ul className="mt-4 space-y-2.5">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <Link className="text-[1.05rem] text-mist/85 transition-colors hover:text-gorse" href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Rechtliches">
            <p className="label text-mist/50">Rechtliches</p>
            <ul className="mt-4 space-y-2.5">
              <li><Link className="text-[1.05rem] text-mist/85 transition-colors hover:text-gorse" href="/impressum">Impressum</Link></li>
              <li><Link className="text-[1.05rem] text-mist/85 transition-colors hover:text-gorse" href="/datenschutz">Datenschutz</Link></li>
            </ul>
          </nav>
        </div>

        <div className="mt-20 sm:mt-28" aria-hidden="true">
          <Ogham text="irlandinsider" className="h-7 text-gorse/70" />
          <div className="mt-4 -mb-[0.12em] whitespace-nowrap text-[min(12.6vw,11.25rem)] leading-[0.8] text-mist/95">
            <Wordmark tone="light" />
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-6 text-[0.8125rem] text-mist/45 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} irlandinsider.de – alle Fotos und Texte privat</p>
          <p>Gesetzt in Archivo und Piazzolla, lokal ausgeliefert.</p>
        </div>
      </div>
    </footer>
  );
}
