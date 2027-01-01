import { cn } from "@/lib/utils";
import type { ChangelogEntry } from "./changelog-types";

export type ChangelogImageProps = {
  image: NonNullable<ChangelogEntry["image"]>;
  /** How wide it shows, so the browser can choose from `srcSet`. */
  sizes: string;
  className?: string;
};

/** An entry's picture. All of it shows, also when it's tall. The gray box holds its place until it loads. */
export function ChangelogImage({
  image,
  sizes,
  className,
}: ChangelogImageProps) {
  return (
    // biome-ignore lint/performance/noImgElement: not every app that copies this uses Next.js.
    <img
      // `sizes` comes first: some browsers start loading when they see `src`.
      sizes={image.srcSet && sizes}
      srcSet={image.srcSet}
      src={image.src}
      alt={image.alt}
      loading="lazy"
      decoding="async"
      className={cn(
        "aspect-video w-full rounded-lg border border-butterui-border bg-butterui-raised object-contain text-butterui-muted text-xs",
        className,
      )}
    />
  );
}
