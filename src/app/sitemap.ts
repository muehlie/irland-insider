import type { MetadataRoute } from "next";
import { publishedTrips } from "@/lib/db";
import { siteUrl } from "@/lib/format";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const trips = await publishedTrips();
  const lastTrip = trips.reduce((m, t) => (t.updatedAt > m ? t.updatedAt : m), "2025-01-01");
  const statics = ["", "/allgemeines", "/reiseblog", "/galerie", "/nuetzliche-infos", "/karte", "/impressum", "/datenschutz"].map((p) => ({
    url: base + p,
    lastModified: new Date(lastTrip),
    changeFrequency: "monthly" as const,
    priority: p === "" ? 1 : 0.7,
  }));
  return [
    ...statics,
    ...trips.map((t) => ({ url: `${base}/reiseblog/${t.slug}`, lastModified: new Date(t.updatedAt), changeFrequency: "yearly" as const, priority: 0.8 })),
  ];
}
