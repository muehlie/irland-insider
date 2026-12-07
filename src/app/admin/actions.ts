"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { mutateDb, newId, slugify } from "@/lib/db";
import { processImage, removeImageFiles } from "@/lib/image-pipeline";
import { checkPassword, requireAdmin } from "@/lib/admin-session";
import { createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/auth";
import type { ContentPage, PageKey, Place, Trip, TripDay } from "@/lib/types";

// ------------------------------------------------------------ Hilfen
const s = (fd: FormData, k: string, max = 500) => String(fd.get(k) ?? "").trim().slice(0, max);
const list = (fd: FormData, k: string) => fd.getAll(k).map(String).filter(Boolean);
const isoDate = (v: string) => (/^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "");
const refresh = () => revalidatePath("/", "layout");

function uniqueSlug(base: string, taken: string[]) {
  let slug = slugify(base);
  let n = 2;
  while (taken.includes(slug)) slug = `${slugify(base)}-${n++}`;
  return slug;
}

// ------------------------------------------------------------ Anmeldung
let lastFail = 0;

export async function login(_prev: { error?: string } | undefined, fd: FormData) {
  // einfache Bremse gegen Durchprobieren
  const wait = Math.max(0, lastFail + 1500 - Date.now());
  if (wait) await new Promise((r) => setTimeout(r, wait));
  const ok = await checkPassword(s(fd, "password", 200));
  if (!ok) {
    lastFail = Date.now();
    return { error: "Das Passwort ist nicht korrekt." };
  }
  (await cookies()).set(SESSION_COOKIE, await createSessionToken(), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

// ------------------------------------------------------------ Reisen
type TripPayload = Omit<Trip, "id" | "updatedAt" | "slug"> & { slug: string };

export async function saveTrip(id: string | null, raw: string) {
  await requireAdmin();
  const p = JSON.parse(raw) as TripPayload;
  if (!p.title?.trim()) return { error: "Bitte einen Titel eingeben." };
  if (!isoDate(p.startDate)) return { error: "Bitte ein gültiges Startdatum angeben." };

  const savedId = await mutateDb((db) => {
    const imgIds = new Set(db.images.map((i) => i.id));
    const placeIds = new Set(db.places.map((pl) => pl.id));
    const days: TripDay[] = (p.days ?? []).slice(0, 60).map((d) => ({
      id: d.id || newId("d"),
      title: String(d.title ?? "").slice(0, 200),
      date: isoDate(String(d.date ?? "")) || null,
      body: String(d.body ?? "").slice(0, 40000),
      imageIds: (d.imageIds ?? []).filter((x) => imgIds.has(x)),
      placeIds: (d.placeIds ?? []).filter((x) => placeIds.has(x)),
    }));
    const existing = id ? db.trips.find((t) => t.id === id) : undefined;
    const others = db.trips.filter((t) => t.id !== id).map((t) => t.slug);
    const trip: Trip = {
      id: existing?.id ?? newId("trip-"),
      slug: uniqueSlug(p.slug || p.title, others),
      title: p.title.trim().slice(0, 200),
      subtitle: String(p.subtitle ?? "").slice(0, 300),
      startDate: p.startDate,
      endDate: isoDate(p.endDate) || p.startDate,
      publishDate: p.publishDate && !Number.isNaN(Date.parse(p.publishDate)) ? new Date(p.publishDate).toISOString() : new Date().toISOString(),
      status: p.status === "published" ? "published" : "draft",
      excerpt: String(p.excerpt ?? "").slice(0, 600),
      intro: String(p.intro ?? "").slice(0, 40000),
      coverImageId: p.coverImageId && imgIds.has(p.coverImageId) ? p.coverImageId : null,
      regions: (p.regions ?? []).map(String).slice(0, 12),
      days,
      updatedAt: new Date().toISOString(),
    };
    if (existing) Object.assign(existing, trip);
    else db.trips.push(trip);
    // Bilder der Reisetage automatisch der Reise zuordnen (falls noch ohne Reise)
    const used = new Set(days.flatMap((d) => d.imageIds));
    db.images.forEach((img) => {
      if (used.has(img.id) && !img.tripId) img.tripId = trip.id;
    });
    return trip.id;
  });
  refresh();
  return { ok: true, id: savedId };
}

export async function deleteTrip(fd: FormData) {
  await requireAdmin();
  const id = s(fd, "id");
  await mutateDb((db) => {
    db.trips = db.trips.filter((t) => t.id !== id);
    db.images.forEach((i) => {
      if (i.tripId === id) i.tripId = null;
    });
  });
  refresh();
  redirect("/admin/reisen");
}

// ------------------------------------------------------------ Orte
export async function savePlace(fd: FormData) {
  await requireAdmin();
  const id = s(fd, "id") || null;
  const name = s(fd, "name", 200);
  const lat = Number(s(fd, "lat").replace(",", "."));
  const lng = Number(s(fd, "lng").replace(",", "."));
  if (!name) redirect(`/admin/orte/${id ?? "neu"}?fehler=name`);
  if (!(lat >= 51 && lat <= 55.6 && lng >= -11 && lng <= -5)) redirect(`/admin/orte/${id ?? "neu"}?fehler=gps`);

  const savedId = await mutateDb((db) => {
    const existing = id ? db.places.find((p) => p.id === id) : undefined;
    const others = db.places.filter((p) => p.id !== id).map((p) => p.slug);
    const place: Place = {
      id: existing?.id ?? newId("pl-"),
      slug: uniqueSlug(s(fd, "slug") || name, others),
      name,
      region: s(fd, "region", 80),
      lat: Math.round(lat * 1e6) / 1e6,
      lng: Math.round(lng * 1e6) / 1e6,
      description: s(fd, "description", 1500),
      categories: list(fd, "categories"),
      coverImageId: s(fd, "coverImageId") || null,
      favorite: fd.get("favorite") === "on",
    };
    if (existing) Object.assign(existing, place);
    else db.places.push(place);
    return place.id;
  });
  refresh();
  redirect(`/admin/orte/${savedId}?gespeichert=1`);
}

export async function deletePlace(fd: FormData) {
  await requireAdmin();
  const id = s(fd, "id");
  await mutateDb((db) => {
    db.places = db.places.filter((p) => p.id !== id);
    db.images.forEach((i) => {
      if (i.placeId === id) i.placeId = null;
    });
    db.trips.forEach((t) => t.days.forEach((d) => (d.placeIds = d.placeIds.filter((x) => x !== id))));
  });
  refresh();
  redirect("/admin/orte");
}

// ------------------------------------------------------------ Bilder
export async function uploadImages(_prev: unknown, fd: FormData) {
  await requireAdmin();
  const files = fd.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (!files.length) return { error: "Bitte mindestens ein Bild auswählen." };
  const tripId = s(fd, "tripId") || null;
  const placeId = s(fd, "placeId") || null;
  const categories = list(fd, "categories");
  const errors: string[] = [];
  const created: string[] = [];
  for (const file of files.slice(0, 40)) {
    if (!/^image\/(jpeg|png|webp|avif|heic|heif|tiff)$/.test(file.type)) {
      errors.push(`${file.name}: Format nicht unterstützt`);
      continue;
    }
    if (file.size > 40 * 1024 * 1024) {
      errors.push(`${file.name}: größer als 40 MB`);
      continue;
    }
    const id = newId("img-");
    try {
      const info = await processImage(Buffer.from(await file.arrayBuffer()), id);
      const alt = file.name.replace(/\.[a-z0-9]+$/i, "").replace(/[_-]+/g, " ");
      await mutateDb((db) => {
        db.images.unshift({ id, ...info, alt, caption: "", tripId, placeId, categories, featured: false, takenAt: null, createdAt: new Date().toISOString() });
      });
      created.push(id);
    } catch (e) {
      await removeImageFiles(id);
      errors.push(`${file.name}: ${(e as Error).message}`);
    }
  }
  refresh();
  return { ok: true, created: created.length, errors };
}

export async function updateImage(fd: FormData) {
  await requireAdmin();
  const id = s(fd, "id");
  await mutateDb((db) => {
    const img = db.images.find((i) => i.id === id);
    if (!img) return;
    img.alt = s(fd, "alt", 300);
    img.caption = s(fd, "caption", 500);
    img.tripId = s(fd, "tripId") || null;
    img.placeId = s(fd, "placeId") || null;
    img.categories = list(fd, "categories");
    img.featured = fd.get("featured") === "on";
  });
  refresh();
}

export async function deleteImage(fd: FormData) {
  await requireAdmin();
  const id = s(fd, "id");
  await mutateDb((db) => {
    db.images = db.images.filter((i) => i.id !== id);
    db.trips.forEach((t) => {
      if (t.coverImageId === id) t.coverImageId = null;
      t.days.forEach((d) => (d.imageIds = d.imageIds.filter((x) => x !== id)));
    });
    db.places.forEach((p) => {
      if (p.coverImageId === id) p.coverImageId = null;
    });
    (Object.values(db.pages) as ContentPage[]).forEach((pg) => pg.sections.forEach((sec) => sec.imageId === id && (sec.imageId = null)));
  });
  await removeImageFiles(id);
  refresh();
}

// ------------------------------------------------------------ Seiten
const PAGE_KEYS: PageKey[] = ["home", "allgemeines", "infos", "impressum", "datenschutz"];

export async function savePage(key: string, raw: string) {
  await requireAdmin();
  if (!PAGE_KEYS.includes(key as PageKey)) return { error: "Unbekannte Seite" };
  const p = JSON.parse(raw) as ContentPage;
  await mutateDb((db) => {
    const imgIds = new Set(db.images.map((i) => i.id));
    db.pages[key as PageKey] = {
      title: String(p.title ?? "").slice(0, 200),
      intro: String(p.intro ?? "").slice(0, 20000),
      sections: (p.sections ?? []).slice(0, 60).map((sec) => ({
        id: slugify(sec.id || sec.title).slice(0, 40) || newId("s"),
        title: String(sec.title ?? "").slice(0, 200),
        body: String(sec.body ?? "").slice(0, 40000),
        imageId: sec.imageId && imgIds.has(sec.imageId) ? sec.imageId : null,
      })),
    };
  });
  refresh();
  return { ok: true };
}
