import type { ForwardedRef } from "react";

/** Passes an element to a ref from `forwardRef`, whichever kind it is. */
export function setRef<T>(ref: ForwardedRef<T>, element: T | null) {
  if (typeof ref === "function") ref(element);
  else if (ref) ref.current = element;
}
