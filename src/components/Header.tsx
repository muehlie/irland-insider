"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/allgemeines", label: "Allgemeines" },
  { href: "/reiseblog", label: "Reiseblog" },
  { href: "/nuetzliche-infos", label: "Nützliche Infos" },
  { href: "/karte", label: "Karte" },
];

export function Header() {
  const pathname = usePathname();
  const [overHero, setOverHero] = useState(false);
  const [open, setOpen] = useState(false);

  // Über einem Vollbild-Hero (data-hero) ist der Header transparent, danach dezent hinterlegt.
  useEffect(() => {
    const hero = document.querySelector<HTMLElement>("[data-hero]");
    if (!hero) {
      setOverHero(false);
      return;
    }
    const update = () => setOverHero(hero.getBoundingClientRect().bottom > 80);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (pathname.startsWith("/admin")) return null;
  const transparent = overHero && !open;
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,color] duration-500 ${
        open ? "bg-transparent text-cream" : transparent ? "bg-transparent text-white" : "bg-cream/85 text-moss-900 shadow-[0_1px_0_rgba(28,48,34,0.08)] backdrop-blur-md"
      }`}
    >
      <div className="container-page flex h-[var(--header-h)] items-center justify-between">
        <Link href="/" className="group flex items-baseline gap-0.5 font-serif text-xl tracking-tight" aria-label="irlandinsider.de – Startseite">
          <span className="font-normal">irland</span>
          <span className="italic text-gold transition-colors group-hover:text-gold-light">insider</span>
          <span className={`text-sm ${transparent ? "text-white/60" : "text-stone-soft"}`}>.de</span>
        </Link>

        <nav aria-label="Hauptnavigation" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`relative rounded-full px-4 py-2 text-[0.92rem] transition-colors ${
                    transparent ? "hover:bg-white/10" : "hover:bg-moss-100"
                  } ${isActive(item.href) ? "font-medium" : "opacity-85"}`}
                >
                  {item.label}
                  {isActive(item.href) && <span className="absolute inset-x-4 -bottom-0.5 h-px bg-gold" />}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          className="relative z-50 -mr-2 grid h-11 w-11 place-items-center rounded-full md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Menü schließen" : "Menü öffnen"}
          onClick={() => setOpen((o) => !o)}
        >
          <span className="relative block h-3.5 w-6">
            <span className={`absolute left-0 h-[1.5px] w-6 bg-current transition-all duration-300 ${open ? "top-1.5 rotate-45" : "top-0"}`} />
            <span className={`absolute left-0 top-1.5 h-[1.5px] bg-current transition-all duration-300 ${open ? "w-0 opacity-0" : "w-4"}`} />
            <span className={`absolute left-0 h-[1.5px] w-6 bg-current transition-all duration-300 ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
          </span>
        </button>
      </div>

    </header>
      <div
        id="mobile-nav"
        className={`fixed inset-0 z-40 bg-moss-950 text-cream transition-[opacity,visibility] duration-500 md:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <nav aria-label="Mobile Navigation" className="flex h-full flex-col justify-center px-8">
          <ul className="space-y-2">
            {NAV.map((item, i) => (
              <li
                key={item.href}
                className="transition-all duration-500"
                style={{ transitionDelay: open ? `${80 + i * 60}ms` : "0ms", transform: open ? "none" : "translateY(12px)", opacity: open ? 1 : 0 }}
              >
                <Link href={item.href} className="block py-2 font-serif text-4xl font-light" aria-current={isActive(item.href) ? "page" : undefined}>
                  {item.label}
                  {isActive(item.href) && <span className="ml-3 inline-block h-2 w-2 rotate-45 bg-gold align-middle" />}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-12 text-sm text-cream/50">Eine persönliche Reise über die grüne Insel.</p>
        </nav>
      </div>
    </>
  );
}
