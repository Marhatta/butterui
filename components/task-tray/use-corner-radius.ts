import { type RefObject, useLayoutEffect, useState } from "react";

/**
 * The corner radius of an element in pixels, measured again when `isOpen`
 * changes.
 *
 * Motion can only keep corners round while it scales something if it knows the
 * radius in pixels. Ours comes from a token, which can be in any unit, so the
 * browser works it out. Until then this gives the CSS value itself.
 */
export function useCornerRadius(
  element: RefObject<HTMLElement | null>,
  isOpen: boolean,
) {
  const [radius, setRadius] = useState<number | string>("var(--corner)");

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new shape is a good moment to notice a changed token
  useLayoutEffect(() => {
    if (!element.current) return;
    const { borderTopLeftRadius } = getComputedStyle(element.current);
    const pixels = Number.parseFloat(borderTopLeftRadius);
    if (!Number.isNaN(pixels)) setRadius(pixels);
  }, [element, isOpen]);

  return radius;
}
