import Link from "next/link";

export default function NotFound() {
  return (
    <main className="texture-linen grid min-h-[80svh] place-items-center px-6 pt-24 text-center">
      <div>
        <p className="eyebrow">404</p>
        <h1 className="h-display mt-3 text-5xl text-moss-950">Hier geht’s nicht weiter</h1>
        <p className="mx-auto mt-4 max-w-md text-stone-soft">Wie auf manchem irischen Feldweg: Diese Seite endet im Nebel. Vielleicht findest du den Weg zurück?</p>
        <Link href="/" className="btn-primary mt-8">Zur Startseite</Link>
      </div>
    </main>
  );
}
