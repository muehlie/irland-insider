"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { GA } from "@/lib/irish";

export const NAV = [
  { href: "/", label: "Start", ga: "Baile" },
  { href: "/allgemeines", label: "Allgemeines", ga: GA.general },
  { href: "/reiseblog", label: "Reiseblog", ga: GA.blog },
  { href: "/galerie", label: "Galerie", ga: GA.gallery },
  { href: "/nuetzliche-infos", label: "Nützliche Infos", ga: GA.info },
  { href: "/karte", label: "Karte", ga: GA.map },
];

export function Wordmark({ className = "", tone = "ink" }: { className?: string; tone?: "ink" | "light" }) {
  return (
    <span className={`inline-flex items-baseline font-sans leading-none tracking-[-0.03em] ${className}`} style={{ fontStretch: "118%" }}>
      <span className="font-[680]">irland</span>
      <span className="font-[340]">insider</span>
      <span aria-hidden="true" className="ml-[0.08em] inline-block h-[0.22em] w-[0.22em] translate-y-[-0.02em] rounded-full bg-gorse" />
      <span className="sr-only">.</span>
      <span className={`ml-[0.1em] text-[0.55em] font-[420] ${tone === "light" ? "text-white/55" : "text-ink-soft"}`}>de</span>
    </span>
  );
}

export function Header() {
  const pathname = usePathname();
  const [overHero, setOverHero] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  // Über einem Vollbild-Hero (data-hero) ist der Header transparent, danach schwebt er als Leiste.
  useEffect(() => {
    const hero = document.querySelector<HTMLElement>("[data-hero]");
    const update = () => {
      setScrolled(window.scrollY > 24);
      setOverHero(hero ? hero.getBoundingClientRect().bottom > 80 : false);
    };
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
  const floating = !transparent && !open && scrolled;
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
        <div
          className={`pointer-events-auto mx-auto flex items-center justify-between transition-[max-width,margin,padding,background-color,box-shadow,border-radius,color] duration-300 ease-[var(--ease-out)] ${
            open
              ? "h-[var(--header-h)] max-w-[88rem] px-5 text-mist sm:px-8 lg:px-12"
              : transparent
                ? "h-[var(--header-h)] max-w-[88rem] px-5 text-white sm:px-8 lg:px-12"
                : floating
                  ? "mt-3 h-14 max-w-[calc(100%-1.5rem)] rounded-full bg-mist/80 px-5 text-ink shadow-[0_0_0_1px_rgba(18,39,45,0.08),0_10px_30px_-12px_rgba(8,35,41,0.25)] backdrop-blur-xl sm:px-6 lg:max-w-[60rem]"
                  : "h-[var(--header-h)] max-w-[88rem] px-5 text-ink sm:px-8 lg:px-12"
          }`}
        >
          <Link href="/" className="text-[1.35rem]" aria-label="irlandinsider.de – Startseite">
            <Wordmark tone={transparent || open ? "light" : "ink"} />
          </Link>

          <nav aria-label="Hauptnavigation" className="hidden lg:block">
            <ul className="flex items-center gap-0.5">
              {NAV.slice(1).map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`relative flex items-center gap-2 rounded-full px-3.5 py-2 text-[0.9375rem] transition-colors duration-200 ${
                        transparent ? "hover:bg-white/12" : "hover:bg-ink/[0.06]"
                      } ${active ? "font-semibold" : "font-[440] opacity-80 hover:opacity-100"}`}
                    >
                      {active && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-gorse" />}
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <button
            type="button"
            className="relative z-50 -mr-2 grid h-11 w-11 place-items-center rounded-full transition-transform duration-150 active:scale-95 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Menü schließen" : "Menü öffnen"}
            onClick={() => setOpen((o) => !o)}
          >
            <span className="relative block h-3 w-6">
              <span className={`absolute left-0 h-[2px] w-6 rounded bg-current transition-transform duration-300 ease-[var(--ease-out)] ${open ? "top-[5px] rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 h-[2px] rounded bg-current transition-[transform,top,width] duration-300 ease-[var(--ease-out)] ${open ? "top-[5px] w-6 -rotate-45" : "top-[10px] w-4"}`} />
            </span>
          </button>
        </div>
      </header>

      <div
        id="mobile-nav"
        className={`contours fixed inset-0 z-40 bg-atlantic text-mist transition-[opacity,visibility] duration-300 lg:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <nav aria-label="Mobile Navigation" className="flex h-full flex-col justify-end px-6 pb-14 sm:px-10">
          <ul>
            {NAV.map((item, i) => (
              <li
                key={item.href}
                className="border-t border-white/10 transition-[transform,opacity] duration-500 ease-[var(--ease-out)]"
                style={{ transitionDelay: open ? `${60 + i * 40}ms` : "0ms", transform: open ? "none" : "translateY(16px)", opacity: open ? 1 : 0 }}
              >
                <Link href={item.href} className="flex items-baseline justify-between gap-4 py-3.5" aria-current={isActive(item.href) ? "page" : undefined}>
                  <span className="h-section flex items-center gap-3 text-[2.1rem]">
                    {item.label}
                    {isActive(item.href) && <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-gorse" />}
                  </span>
                  <span lang="ga" className="ga text-sm text-surf">{item.ga}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}
