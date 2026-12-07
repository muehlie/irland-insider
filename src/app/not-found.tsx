import Link from "next/link";
import { Ogham } from "@/components/Ogham";

export default function NotFound() {
  return (
    <main className="grid min-h-[86svh] place-items-center px-6 pt-24">
      <div className="max-w-2xl">
        <Ogham text="ceo" className="h-6 text-ink/35" />
        <p lang="ga" className="ga mt-6 text-xl text-atlantic-light">Ceo – Nebel</p>
        <h1 className="h-display mt-2 text-[clamp(2.75rem,7vw,5.5rem)] text-ink">Hier geht’s nicht weiter</h1>
        <p className="mt-5 max-w-md font-serif text-lg leading-relaxed text-ink-soft">Wie auf manchem irischen Feldweg: Diese Seite endet im Nebel. Zurück zur Startseite findest du hier.</p>
        <Link href="/" className="btn-primary mt-8">Zur Startseite</Link>
      </div>
    </main>
  );
}
