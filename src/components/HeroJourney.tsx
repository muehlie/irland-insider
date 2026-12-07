"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { IRELAND_PATH, IRELAND_VIEWBOX } from "@/lib/ireland-shape";
import { projectToIreland } from "@/lib/format";
import { Wordmark } from "@/components/Header";
import { GA } from "@/lib/irish";

/**
 * Cinematische, scrollgesteuerte Anreise:
 * 1 über den Wolken → 2 durch die Wolkendecke → 3 Irland aus großer Höhe →
 * 4 Annäherung (Luftbild) → 5 Küste & Felder → 6 Landung in der Landschaft.
 *
 * Die Scrollposition steuert die GSAP-Timeline (scrub) – nichts läuft automatisch ab.
 * Optional kann statt der Ebenen ein Video gescrubbt werden (videoSrc, mit Keyframe in jedem Frame kodiert).
 */

type Props = { videoSrc?: string | null };

const KERRY = projectToIreland(51.95, -9.75);

function HeroImg({ name, className, priority = false }: { name: string; className?: string; priority?: boolean }) {
  return (
    <picture>
      <source type="image/avif" srcSet={`/hero/${name}-960.avif 960w, /hero/${name}-1920.avif 1920w`} sizes="100vw" />
      <source type="image/webp" srcSet={`/hero/${name}-960.webp 960w, /hero/${name}-1920.webp 1920w`} sizes="100vw" />
      <img
        src={`/hero/${name}-1920.webp`}
        alt=""
        decoding="async"
        fetchPriority={priority ? "high" : "low"}
        className={`h-full w-full object-cover ${className ?? ""}`}
      />
    </picture>
  );
}

const FADE = {
  v: "linear-gradient(180deg, transparent 0%, #000 22%, #000 78%, transparent 100%)",
  top: "linear-gradient(180deg, transparent 0%, #000 30%)",
  all: "radial-gradient(ellipse 70% 65% at 50% 50%, #000 45%, transparent 100%)",
};

function Cloud({ name, className, mobile, fade }: { name: string; className?: string; mobile: boolean; fade?: keyof typeof FADE }) {
  const mask = fade ? { maskImage: FADE[fade], WebkitMaskImage: FADE[fade] } : undefined;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/hero/${name}-${mobile ? 1200 : 2400}.webp`} alt="" decoding="async" className={className} style={mask} />
  );
}

export function HeroJourney({ videoSrc = null }: Props) {
  const root = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<"full" | "mobile" | "static">("full");
  const [scene, setScene] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.matchMedia("(max-width: 767px)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    setMode(reduce ? "static" : small || saveData ? "mobile" : "full");
  }, []);

  useEffect(() => {
    if (mode === "static" || !root.current) return;
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;

    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled || !root.current) return;
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.config({ ignoreMobileResize: true });

      ctx = gsap.context(() => {
        const q = gsap.utils.selector(root);
        const video = q("video")[0] as HTMLVideoElement | undefined;

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom bottom",
            scrub: mode === "mobile" ? 0.35 : 0.9,
            onUpdate: (self) => {
              const idx = Math.min(5, Math.floor(self.progress * 6));
              setScene((s) => (s === idx ? s : idx));
              if (video && video.duration) video.currentTime = self.progress * (video.duration - 0.05);
            },
          },
        });

        if (video) return; // Videomodus: nur Texte animieren (siehe unten)

        // Szene 1 → 2: Über den Wolken, Annäherung an die Wolkendecke
        tl.fromTo(q(".l-sky"), { yPercent: 0 }, { yPercent: -18, duration: 30 }, 0)
          .fromTo(q(".l-sun"), { opacity: 1, scale: 1 }, { opacity: 0.2, scale: 1.4, duration: 30 }, 0)
          .fromTo(q(".l-sea"), { yPercent: 38, scale: 1 }, { yPercent: -5, scale: 2.6, duration: 30 }, 0)
          .fromTo(q(".l-wisps"), { yPercent: -10, opacity: 0.7 }, { yPercent: -60, opacity: 0, duration: 22 }, 0)
          // Szene 2: Durch die Wolken
          .fromTo(q(".l-mid"), { opacity: 0, scale: 1.1 }, { opacity: 1, scale: 2.2, duration: 12 }, 18)
          .to(q(".l-mid"), { opacity: 0, scale: 3.4, duration: 10 }, 30)
          .fromTo(q(".l-near"), { opacity: 0, scale: 1 }, { opacity: 1, scale: 2, duration: 10 }, 22)
          .to(q(".l-near"), { opacity: 0, scale: 3.6, duration: 10 }, 32)
          .fromTo(q(".l-fog"), { opacity: 0 }, { opacity: 0.95, duration: 9 }, 24)
          .to(q(".l-fog"), { opacity: 0, duration: 9 }, 33)
          .to(q(".l-sea"), { opacity: 0, duration: 4 }, 30)
          // Szene 3: Irland aus großer Höhe
          .fromTo(q(".l-atlantic"), { opacity: 0 }, { opacity: 1, duration: 6 }, 30)
          .fromTo(q(".l-ireland"), { scale: 0.62, rotate: -4 }, { scale: 1, rotate: 0, duration: 20 }, 30)
          .fromTo(q(".l-shadow"), { xPercent: 10, opacity: 0.5 }, { xPercent: -25, opacity: 0.15, duration: 28 }, 30)
          // Szene 4: Annäherung an Kerry, Übergang ins Luftbild
          .to(q(".l-ireland"), { scale: 7, xPercent: 50 - KERRY.xPct, yPercent: 50 - KERRY.yPct, duration: 14, ease: "power1.in" }, 50)
          .fromTo(q(".l-aerial"), { opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1.15, duration: 8 }, 58)
          .to(q(".l-aerial"), { scale: 1.45, yPercent: 4, duration: 14 }, 66)
          // Szene 5: Küsten, Hügel, Felder
          .fromTo(q(".l-coast"), { opacity: 0, scale: 1.3 }, { opacity: 1, scale: 1.08, duration: 8 }, 74)
          .to(q(".l-coast"), { scale: 1.2, duration: 8 }, 82)
          // Szene 6: Landung
          .fromTo(q(".l-landing"), { opacity: 0, scale: 1.25 }, { opacity: 1, scale: 1.06, duration: 8 }, 84)
          .to(q(".l-landing"), { scale: 1, duration: 8 }, 92)
          .to(q(".l-vignette"), { opacity: 1, duration: 8 }, 84);

        // Texte (auch im Videomodus)
        tl.fromTo(q(".t-1"), { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -40, duration: 8 }, 6)
          .fromTo(q(".t-hint"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 3 }, 1)
          .fromTo(q(".t-2"), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 6 }, 38)
          .to(q(".t-2"), { autoAlpha: 0, y: -30, duration: 6 }, 50)
          .fromTo(q(".t-3"), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 6 }, 66)
          .to(q(".t-3"), { autoAlpha: 0, y: -30, duration: 6 }, 78)
          .fromTo(q(".t-4"), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 6 }, 90)
          .to({}, { duration: 4 }, 96);
      }, root);
    })();

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [mode]);

  const mobile = mode === "mobile";

  // Reduzierte Bewegung: ruhiges Standbild statt Animation
  if (mode === "static") {
    return (
      <section data-hero aria-label="Willkommen" className="relative h-[100svh] min-h-[560px] overflow-hidden bg-atlantic-deep">
        <HeroImg name="landing" priority className="opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/50" />
        <div className="absolute inset-0 grid place-items-center px-6 text-center text-white">
          <div>
            <p lang="ga" className="ga text-2xl text-gorse">Fáilte</p>
            <h1 className="mt-3 text-[clamp(3rem,10vw,8.5rem)] leading-none">
              <Wordmark tone="light" />
            </h1>
            <p className="mx-auto mt-6 max-w-xl font-serif text-xl italic text-white/90">Entdecke Irland durch meine Augen.</p>
            <a href="#willkommen" className="btn-gorse mt-8">Los geht’s</a>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={root}
      data-hero
      aria-label="Virtuelle Anreise nach Irland"
      className={`relative ${mobile ? "h-[480svh]" : "h-[720vh]"}`}
    >
      <a href="#willkommen" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-24 focus:z-30 focus:rounded focus:bg-white focus:px-4 focus:py-2 focus:text-ink">
        Animation überspringen
      </a>

      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#13283d]" aria-hidden="false">
        {videoSrc ? (
          <video className="absolute inset-0 h-full w-full object-cover" src={videoSrc} muted playsInline preload="auto" aria-hidden="true" />
        ) : (
          <div aria-hidden="true">
            {/* Szene 1: Himmel über den Wolken */}
            <div
              className="l-sky absolute inset-x-0 top-0 h-[130%] will-change-transform"
              style={{ background: "linear-gradient(180deg,#0f2440 0%,#24507a 28%,#6f9cc2 52%,#cfe0e8 66%,#f3e1bd 74%,#f6efe0 100%)" }}
            />
            <div
              className="l-sun absolute -right-[10%] top-[8%] h-[70vmin] w-[70vmin] rounded-full will-change-transform"
              style={{ background: "radial-gradient(circle, rgba(255,240,205,.95) 0%, rgba(255,221,160,.45) 22%, rgba(255,210,150,0) 62%)" }}
            />
            <Cloud name="cloud-wisps" fade="v" mobile={mobile} className="l-wisps absolute inset-x-0 top-[8%] h-[45%] w-full object-cover opacity-70 will-change-transform" />
            <div className="l-sea absolute inset-x-[-25%] bottom-0 h-[85%] origin-[50%_0%] will-change-transform">
              <Cloud name="cloud-sea" fade="top" mobile={mobile} className="h-full w-full object-cover" />
            </div>

            {/* Szene 3: Atlantik und die Insel */}
            <div
              className="l-atlantic absolute inset-0 opacity-0"
              style={{ background: "radial-gradient(ellipse at 45% 45%, #3f6f84 0%, #2b5468 35%, #183444 75%, #10232f 100%)" }}
            >
              <div
                className="l-ireland absolute left-1/2 top-1/2 will-change-transform"
                style={{
                  width: `min(78vw, calc(72svh * ${IRELAND_VIEWBOX.width / IRELAND_VIEWBOX.height}))`,
                  aspectRatio: `${IRELAND_VIEWBOX.width} / ${IRELAND_VIEWBOX.height}`,
                  translate: "-50% -50%",
                  transformOrigin: `${KERRY.xPct}% ${KERRY.yPct}%`,
                }}
              >
                <svg viewBox={`0 0 ${IRELAND_VIEWBOX.width} ${IRELAND_VIEWBOX.height}`} className="h-full w-full overflow-visible">
                  <defs>
                    <radialGradient id="land" cx="45%" cy="45%" r="70%">
                      <stop offset="0" stopColor="#7fa35c" />
                      <stop offset=".55" stopColor="#5d8a45" />
                      <stop offset="1" stopColor="#3f6a36" />
                    </radialGradient>
                    <pattern id="fields" width="22" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)">
                      <rect width="22" height="16" fill="none" stroke="#2f5129" strokeWidth=".8" opacity=".35" />
                      <rect x="2" y="2" width="9" height="6" fill="#a8c47a" opacity=".18" />
                    </pattern>
                    <filter id="glow" x="-10%" y="-10%" width="120%" height="120%">
                      <feGaussianBlur stdDeviation="9" />
                    </filter>
                  </defs>
                  <path d={IRELAND_PATH} fill="#cfe6e6" opacity=".35" filter="url(#glow)" />
                  <path d={IRELAND_PATH} fill="url(#land)" stroke="#e9f1e6" strokeWidth="2.2" strokeLinejoin="round" />
                  <path d={IRELAND_PATH} fill="url(#fields)" />
                </svg>
              </div>
              <Cloud name="cloud-wisps" fade="all" mobile={mobile} className="l-shadow absolute left-[-20%] top-0 h-full w-[140%] object-cover opacity-40 mix-blend-screen" />
            </div>

            {/* Szene 2: Durch die Wolkendecke */}
            {!mobile && <Cloud name="cloud-mid" mobile={mobile} className="l-mid absolute inset-0 h-full w-full object-cover opacity-0 will-change-transform" />}
            <Cloud name="cloud-near" mobile={mobile} className="l-near absolute inset-0 h-full w-full object-cover opacity-0 will-change-transform" />
            <div className="l-fog absolute inset-0 bg-[#eef3f5] opacity-0" />

            {/* Szene 4–6: eigene Fotos */}
            <div className="l-aerial absolute inset-0 opacity-0 will-change-transform"><HeroImg name="aerial" /></div>
            <div className="l-coast absolute inset-0 opacity-0 will-change-transform"><HeroImg name="coast" /></div>
            <div className="l-landing absolute inset-0 opacity-0 will-change-transform"><HeroImg name="landing" /></div>
            <div className="l-vignette absolute inset-0 opacity-0" style={{ background: "linear-gradient(180deg, rgba(10,20,15,.35) 0%, rgba(10,20,15,0) 35%, rgba(10,20,15,.15) 70%, rgba(238,240,235,1) 100%)" }} />
          </div>
        )}

        {/* Texte */}
        <div className="pointer-events-none absolute inset-0 grid place-items-center px-6 text-center">
          <div className="t-1 text-white [text-shadow:0_2px_30px_rgba(10,30,50,.4)]">
            <p lang="ga" className="ga text-2xl text-white/90 sm:text-3xl">Fáilte</p>
            <h1 className="mt-2 text-[clamp(3rem,11vw,10rem)] leading-none">
              <Wordmark tone="light" />
            </h1>
            <p className="mt-5 font-serif text-lg italic text-white/85 sm:text-xl">Eine Reise auf die grüne Insel beginnt über den Wolken.</p>
          </div>
        </div>
        <div className="pointer-events-none absolute inset-0 grid place-items-center px-6 text-center">
          <p className="t-2 h-display invisible max-w-4xl text-[clamp(2.5rem,6vw,5.5rem)] text-white [text-shadow:0_2px_30px_rgba(0,0,0,.45)]">
            Komm mit auf die <span className="ga font-normal text-gorse">grüne Insel</span>.
          </p>
        </div>
        <div className="pointer-events-none absolute inset-0 grid place-items-center px-6 text-center">
          <p className="t-3 h-display invisible max-w-4xl text-[clamp(2.5rem,6vw,5.5rem)] text-white [text-shadow:0_2px_30px_rgba(0,0,0,.55)]">
            Entdecke Irland <span className="ga font-normal">durch meine Augen</span>.
          </p>
        </div>
        <div className="absolute inset-x-0 top-[18%] px-6 text-center sm:top-[16%]">
          <div className="t-4 invisible">
            <p lang="ga" className="ga text-2xl text-white [text-shadow:0_1px_12px_rgba(0,0,0,.5)]">{GA.landed}</p>
            <p className="h-display mx-auto mt-2 max-w-3xl text-[clamp(2.5rem,6vw,5.5rem)] text-white [text-shadow:0_2px_24px_rgba(0,0,0,.5)]">Du bist gelandet.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/reiseblog" className="btn-gorse">Reiseberichte lesen</Link>
              <Link href="/karte" className="btn-light">Zur Karte</Link>
            </div>
          </div>
        </div>

        {/* Scroll-Hinweis & Fortschritt */}
        <div className="t-hint pointer-events-none absolute inset-x-0 bottom-8 flex flex-col items-center gap-3 text-white/85">
          <span className="font-serif text-[0.95rem] italic">Scrolle, um abzuheben</span>
          <span className="relative h-10 w-[1.5px] overflow-hidden bg-white/25">
            <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollhint_1.8s_ease-in-out_infinite] bg-white" />
          </span>
        </div>
        <ol className="absolute right-6 top-1/2 hidden -translate-y-1/2 md:block" aria-hidden="true">
          <span className="absolute bottom-0 right-[5px] top-0 w-px bg-white/35" />
          {["Über den Wolken", "Wolkendecke", "Die Insel", "Anflug", "Küste", "Landung"].map((label, i) => {
            const active = scene >= i;
            return (
              <li key={label} className="group relative flex h-7 items-center justify-end gap-3">
                <span className="text-[0.8125rem] font-medium text-white opacity-0 transition-opacity duration-150 [text-shadow:0_1px_8px_rgba(0,0,0,.5)] group-hover:opacity-100">{label}</span>
                <span className={`block h-[2px] rounded-full transition-[width,background-color] duration-300 ease-[var(--ease-out)] ${active ? "w-3 bg-gorse" : "w-2 bg-white/60"} ${scene === i ? "!w-5" : ""}`} />
              </li>
            );
          })}
        </ol>
      </div>
      <style>{`@keyframes scrollhint{0%{transform:translateY(-100%)}100%{transform:translateY(200%)}}`}</style>
    </section>
  );
}
