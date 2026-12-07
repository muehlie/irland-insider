# irlandinsider.de

Privates Reiseportal über Irland. Es bietet eine cinematische Scroll-Anreise über den Wolken, persönliche Reiseberichte, eine Bildergalerie, eine interaktive Karte und einen geschützten Admin-Bereich.

**Technik:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, GSAP ScrollTrigger, Leaflet + OpenStreetMap, sharp (AVIF/WebP).

## Schnellstart

```bash
npm install
npm run seed        # Beispielinhalte + Fotos aus seed/images → data/
npm run dev         # http://localhost:3000  ·  Admin: /admin (Passwort im Dev-Modus: irland)
```

## Livebetrieb

```bash
npm run hash-password -- "dein-sicheres-passwort"   # Ausgabe in .env übernehmen
cp .env.example .env                                  # SITE_URL, DATA_DIR, ADMIN_PASSWORD_HASH, SESSION_SECRET
npm run build && npm start
```

- Inhalte und Bilder liegen in `DATA_DIR`, standardmäßig `./data` (`db.json` + `media/`). **Dieses Verzeichnis muss dauerhaft und beschreibbar sein und regelmäßig gesichert werden.** Geeignet sind ein eigener Server bzw. VPS mit Node.js, Docker (siehe `Dockerfile`, Volume auf `/app/data`) oder Node-Hosting mit persistentem Speicher. Rein serverlose Plattformen ohne Dateisystem passen nicht, außer man ersetzt `src/lib/db.ts` durch eine Datenbank.
- Ohne `ADMIN_PASSWORD_HASH` ist die Anmeldung im Produktivbetrieb deaktiviert.

## Struktur

| Bereich | Ort |
|---|---|
| Start-Animation (6 Szenen, scrollgesteuert) | `src/components/HeroJourney.tsx`, Ebenen in `public/hero/` |
| Seiten | `src/app/…` (`/`, `/allgemeines`, `/reiseblog`, `/reiseblog/[slug]`, `/galerie`, `/nuetzliche-infos`, `/karte`, `/impressum`, `/datenschutz`) |
| Admin | `src/app/admin/…`, Server Actions in `src/app/admin/actions.ts` |
| Datenzugriff (austauschbar) | `src/lib/db.ts`, `src/lib/queries.ts` |
| Bildverarbeitung | `src/lib/image-pipeline.ts` (EXIF-Drehung, Metadaten inkl. GPS entfernt, AVIF + WebP in 480–2400 px) |
| Design-Tokens (Farben, Schriften) | `src/app/globals.css` |

## Start-Animation anpassen

- **Eigene Fotos für Szene 4–6:** Pfade in `scripts/gen-hero.mjs` anpassen und `node scripts/gen-hero.mjs` ausführen. Für große Bildschirme sollten die Originale mindestens 2400 px breit sein. Die Beispielfotos haben nur etwa 1000 px.
- **Echtes Anflug-Video statt Ebenen:** Video nach `public/hero/flight.mp4` legen und in `src/app/page.tsx` `HERO_VIDEO = "/hero/flight.mp4"` setzen. Damit das Scrubben flüssig läuft, das Video mit einem Keyframe pro Bild kodieren:
  `ffmpeg -i in.mp4 -vf scale=1920:-2 -c:v libx264 -g 1 -crf 26 -an -movflags +faststart flight.mp4`
- Auf Smartphones gibt es automatisch eine leichtere Variante: kleinere Wolkenbilder, eine Ebene weniger und eine kürzere Strecke. Bei „Bewegung reduzieren“ erscheint ein ruhiges Standbild.

## Datenschutz

Es gibt kein Tracking, keine Cookies für Besucher und keine externen Schriften oder CDNs. OpenStreetMap-Kacheln werden erst nach einem Klick geladen (Zwei-Klick-Lösung). Bis dahin zeigt die Seite eine lokal erzeugte SVG-Karte. Impressum und Datenschutz sind **Vorlagen mit Platzhaltern [ … ]** und im Admin-Bereich unter „Seiten“ editierbar.

## Hinweise zu den Beispielinhalten

Ortsnamen, GPS-Koordinaten und Texte der drei Beispielreisen wurden anhand der Fotos geschätzt bzw. als Platzhalter formuliert. Bitte im Admin-Bereich prüfen und anpassen.
