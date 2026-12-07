import type { MediaImage } from "@/lib/types";
import { mediaUrl, srcSet, bestWidth } from "@/lib/media";

type Props = {
  image: MediaImage;
  sizes?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  alt?: string;
};

/** Responsives Bild mit AVIF/WebP, Lazy Loading und Farb-Platzhalter. */
export function Picture({ image, sizes = "100vw", className, imgClassName, priority, alt }: Props) {
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={srcSet(image, "avif")} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(image, "webp")} sizes={sizes} />
      <img
        src={mediaUrl(image, bestWidth(image, 960), "webp")}
        width={image.width}
        height={image.height}
        alt={alt ?? image.alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        className={imgClassName}
        style={{ backgroundColor: image.color }}
      />
    </picture>
  );
}
