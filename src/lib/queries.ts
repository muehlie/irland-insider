import "server-only";
import { readDb, isPublished } from "./db";
import type { Database, MediaImage, Place, Trip } from "./types";
import type { GalleryItem } from "@/components/Gallery";

export async function getContext() {
  const db = await readDb();
  const now = new Date();
  const trips = db.trips.filter((t) => isPublished(t, now)).sort((a, b) => b.startDate.localeCompare(a.startDate));
  const publishedTripIds = new Set(trips.map((t) => t.id));
  const imageById = new Map(db.images.map((i) => [i.id, i]));
  const placeById = new Map(db.places.map((p) => [p.id, p]));
  const tripById = new Map(db.trips.map((t) => [t.id, t]));
  /** Bilder aus Entwürfen bleiben öffentlich unsichtbar. */
  const publicImages = db.images.filter((i) => !i.tripId || publishedTripIds.has(i.tripId));
  return { db, trips, publishedTripIds, imageById, placeById, tripById, publicImages };
}

export type Ctx = Awaited<ReturnType<typeof getContext>>;

export function toGalleryItems(ctx: Ctx, images: MediaImage[]): GalleryItem[] {
  return images.map((img) => ({
    ...img,
    placeName: img.placeId ? ctx.placeById.get(img.placeId)?.name : undefined,
    tripTitle: img.tripId && ctx.publishedTripIds.has(img.tripId) ? ctx.tripById.get(img.tripId)?.title : undefined,
  }));
}

/** Reise, in der ein Ort vorkommt (über Reisetage oder Bilder). */
export function tripsForPlace(ctx: Ctx, place: Place): Trip[] {
  return ctx.trips.filter(
    (t) => t.days.some((d) => d.placeIds.includes(place.id)) || ctx.db.images.some((i) => i.placeId === place.id && i.tripId === t.id),
  );
}

export function imagesForPlace(ctx: Ctx, place: Place) {
  return ctx.publicImages.filter((i) => i.placeId === place.id);
}

/** Orte, die öffentlich gezeigt werden dürfen (keine reinen Entwurfs-Orte). */
export function visiblePlaces(ctx: Ctx) {
  return ctx.db.places.filter((p) => {
    const inDraftOnly =
      ctx.db.trips.some((t) => t.days.some((d) => d.placeIds.includes(p.id))) && tripsForPlace(ctx, p).length === 0 && imagesForPlace(ctx, p).length === 0;
    return !inDraftOnly;
  });
}

export function coverOf(ctx: Ctx, id: string | null | undefined) {
  return id ? ctx.imageById.get(id) : undefined;
}

export type { Database };
