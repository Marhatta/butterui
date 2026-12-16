"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribeSystem(listener: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}

/*
 * The third argument is what the server draws. React uses it for the first
 * browser render too, so both always match, then switches to the real value.
 */
const never = () => false;

/** True when the computer asks for reduced motion. */
export function useCalm() {
  const calm = useSyncExternalStore(
    subscribeSystem,
    () => window.matchMedia(QUERY).matches,
    never,
  );
  return { calm };
}
