"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/admin", label: "Übersicht" },
  { href: "/admin/reisen", label: "Reiseberichte" },
  { href: "/admin/bilder", label: "Bilder" },
  { href: "/admin/orte", label: "Orte" },
  { href: "/admin/seiten", label: "Seiten" },
];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Verwaltung" className="overflow-x-auto px-3 pb-3 lg:pb-0">
      <ul className="flex gap-1 lg:block lg:space-y-1">
        {items.map((i) => {
          const active = i.href === "/admin" ? path === "/admin" : path.startsWith(i.href);
          return (
            <li key={i.href} className="shrink-0">
              <Link href={i.href} aria-current={active ? "page" : undefined} className={`block rounded-lg px-3 py-2 text-sm ${active ? "bg-white/10 text-cream" : "text-cream/70 hover:bg-white/5"}`}>
                {i.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
