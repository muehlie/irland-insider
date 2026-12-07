import Link from "next/link";
import { card } from "@/components/admin/ui";

export const metadata = { title: "Seiten" };

const PAGES = [
  ["home", "Startseite – Willkommenstext"],
  ["allgemeines", "Allgemeines"],
  ["infos", "Nützliche Infos"],
  ["impressum", "Impressum"],
  ["datenschutz", "Datenschutz"],
];

export default function PagesAdmin() {
  return (
    <div className="max-w-3xl">
      <h1 className="font-serif text-3xl text-moss-950">Seiten</h1>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {PAGES.map(([k, l]) => (
          <li key={k}><Link href={`/admin/seiten/${k}`} className={`${card} block hover:border-moss-800/30`}>{l}</Link></li>
        ))}
      </ul>
    </div>
  );
}
