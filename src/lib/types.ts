export const CATEGORIES = [
  "Landschaften",
  "Küsten",
  "Städte",
  "Pubs",
  "Burgen",
  "Klöster",
  "Straßen",
  "Menschen",
  "Essen & Trinken",
  "Tiere",
  "Seen & Flüsse",
  "Geschichte",
] as const;
export type Category = (typeof CATEGORIES)[number] | string;

export const REGIONS = [
  "Kerry",
  "Cork",
  "Clare",
  "Galway",
  "Connemara",
  "Mayo",
  "Donegal",
  "Dublin",
  "Wicklow",
  "Waterford",
  "Nordirland",
  "Midlands",
] as const;

export type MediaImage = {
  id: string;
  width: number;
  height: number;
  /** verfügbare Breiten der erzeugten Varianten (AVIF + WebP) */
  widths: number[];
  /** Durchschnittsfarbe als Platzhalter */
  color: string;
  alt: string;
  caption: string;
  tripId: string | null;
  placeId: string | null;
  categories: string[];
  featured: boolean;
  takenAt: string | null;
  createdAt: string;
};

export type Place = {
  id: string;
  slug: string;
  name: string;
  region: string;
  lat: number;
  lng: number;
  description: string;
  categories: string[];
  coverImageId: string | null;
  favorite: boolean;
};

export type TripDay = {
  id: string;
  title: string;
  date: string | null;
  body: string;
  imageIds: string[];
  placeIds: string[];
};

export type TripStatus = "draft" | "published";

export type Trip = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  startDate: string;
  endDate: string;
  publishDate: string;
  status: TripStatus;
  excerpt: string;
  intro: string;
  coverImageId: string | null;
  regions: string[];
  days: TripDay[];
  updatedAt: string;
};

export type PageSection = { id: string; title: string; body: string; imageId: string | null };
export type ContentPage = { title: string; intro: string; sections: PageSection[] };
export type PageKey = "home" | "allgemeines" | "infos" | "impressum" | "datenschutz";

export type Database = {
  version: 1;
  images: MediaImage[];
  places: Place[];
  trips: Trip[];
  pages: Record<PageKey, ContentPage>;
};
