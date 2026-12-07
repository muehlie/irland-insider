import "server-only";
import type { Database } from "./types";
import { mediaUrl } from "./media";
import type { PickImage } from "@/components/admin/ImagePicker";

export const pickImages = (db: Database): PickImage[] =>
  db.images.map((i) => ({ id: i.id, thumb: mediaUrl(i, i.widths[0], "webp"), alt: i.alt, tripId: i.tripId, placeId: i.placeId }));
