import { useReducedMotion } from "motion/react";

/**
 * A short clip that plays once, without sound. People who asked for less motion
 * get a play button instead.
 */
export function MediaClip({
  src,
  poster,
  label,
}: {
  src: string;
  poster: string;
  /** What the clip shows, for people who can't see it. */
  label: string;
}) {
  const reducedMotion = useReducedMotion();

  return (
    <video
      src={src}
      poster={poster}
      aria-label={label}
      width={960}
      height={540}
      autoPlay={!reducedMotion}
      controls={Boolean(reducedMotion)}
      muted
      playsInline
    />
  );
}
