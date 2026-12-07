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
              <Link href={i.href} aria-current={active ? "page" : undefined} className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-[0.9375rem] transition-colors duration-150 ${active ? "bg-white/10 font-semibold text-mist" : "text-mist/70 hover:bg-white/5 hover:text-mist"}`}>
                <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${active ? "bg-gorse" : "bg-transparent"}`} />
                {i.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
