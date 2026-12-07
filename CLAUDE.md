# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

irlandinsider.de is a private travel site about Ireland. It is a Next.js 16 app (App Router) with React 19, TypeScript, Tailwind CSS 4, GSAP ScrollTrigger, Leaflet and sharp. All UI text, code comments and URL paths are in German, so keep new content in German too.

## Commands

```bash
npm install
npm run seed            # builds data/db.json + data/media/ from seed/images (skips if db.json exists; --force overwrites)
npm run dev             # http://localhost:3000, admin at /admin (dev password: "irland")
npm run build && npm start
npm run typecheck       # tsc --noEmit (the only automated check; there are no tests and no linter)
npm run hash-password -- "pw"   # prints scrypt$<salt>$<hash> for ADMIN_PASSWORD_HASH
node scripts/gen-hero.mjs        # regenerate hero photo layers in public/hero from the source photos named in the script
npm run gen:clouds               # regenerate cloud layers in public/hero
npm run gen:ireland              # regenerate src/lib/ireland-shape.ts (SVG outline of Ireland) from world-atlas
```

Env vars (see `.env.example`): `SITE_URL`, `DATA_DIR` (default `./data`), `ADMIN_PASSWORD_HASH`, `SESSION_SECRET` (at least 32 characters, required in production).

## Architecture

**Content storage is a JSON file, not a database.** All content lives in `DATA_DIR/db.json`, and processed images live in `DATA_DIR/media/<id>/<width>.{avif,webp}`. `data/` is git-ignored and is the only persistent state, so deployments need a writable, persistent volume (the Dockerfile mounts `/app/data`). Every read and write goes through `src/lib/db.ts`:
- `readDb()` caches by file mtime.
- `mutateDb(fn)` serializes writes through an in-process promise queue and replaces the file atomically (write tmp, then rename). Always mutate through it, never write `db.json` directly.
- The schema is in `src/lib/types.ts`: `Database` = images, places, trips (with days), and `pages` keyed by `home | allgemeines | infos | impressum | datenschutz`.
- Swapping in a real database means replacing only `db.ts`, so other modules must not touch the file system for content.

**Draft visibility rules live in `src/lib/queries.ts`.** Public pages build their data with `getContext()`. A trip is public only if `status === "published"` and its `publishDate <= now`. Images belonging to unpublished trips, and places referenced only by drafts, are filtered out (`publicImages`, `visiblePlaces`). New public views should go through this context so drafts don't leak.

**Admin:**
- The pages live in `src/app/admin/(panel)/…`.
- All mutations are Server Actions in `src/app/admin/actions.ts`. Each one must call `requireAdmin()` first, then `mutateDb`, then `revalidatePath("/", "layout")` (the `refresh()` helper).
- Auth works in two layers. `src/proxy.ts` is the Next 16 replacement for middleware and guards `/admin/*`. On top of that, each action checks for itself.
- Sessions are HMAC-signed cookies (`src/lib/auth.ts`). That module uses only Web Crypto because it runs in both the proxy and Node.
- Password checking is in `src/lib/admin-session.ts`. Without `ADMIN_PASSWORD_HASH`, dev mode accepts the password "irland" and production disables login entirely.
- The Server Action body limit is raised to 40 MB in `next.config.ts` for photo uploads.

**Images:**
- Uploads go through `src/lib/image-pipeline.ts`. It applies EXIF rotation, strips metadata including GPS, and writes AVIF and WebP files at widths `[480, 960, 1600, 2400]` capped at the original width. It also records the dominant color as a placeholder.
- `scripts/seed.mjs` contains a duplicate of this logic. Keep the two in sync.
- Images are served by the route handler `src/app/media/[id]/[file]/route.ts`, not from `public/`. Build URLs with `src/lib/media.ts` and render them with `components/Picture.tsx`.

**Rendering text:** Trip and page bodies are Markdown, rendered by the small custom renderer in `src/lib/markdown.ts`. It escapes all HTML and only allows `##`/`###` headings, lists, quotes, bold, italic, and links to http(s), `/`, `#` or `mailto:`. Don't add a Markdown library or allow raw HTML.

**Home page hero:** `src/components/HeroJourney.tsx` is a 6-scene scroll-driven GSAP animation built from image layers in `public/hero/`. There is a lighter mobile variant and a still image for `prefers-reduced-motion`. Setting `HERO_VIDEO` in `src/app/page.tsx` switches it to video scrubbing; the README has the required ffmpeg encoding.

**Privacy constraints (deliberate):** The site has no tracking, no visitor cookies and no external fonts or CDNs. Fonts are self-hosted through `@fontsource-variable`. The map (`IrelandMap.tsx`) shows a local SVG of Ireland and loads OpenStreetMap tiles only after a click. Keep it that way.

Design tokens (colors, fonts) are defined in `src/app/globals.css`. Security headers are set in `next.config.ts`. The path alias `@/*` maps to `src/*`.

## Content notes

The seed content (place names, GPS coordinates, trip texts) is estimated or placeholder text. Impressum and Datenschutz are templates with `[ … ]` placeholders that are edited in the admin area.
