import { useEffect, useState } from "react";

/**
 * Whether the dock's name labels are hidden. Escape hides them, and `wake`
 * shows them again, such as when the pointer comes back or focus moves.
 *
 * Escape works anywhere on the page, not only inside the dock, because a
 * label can show on hover while focus is somewhere else.
 */
export function useDockQuiet() {
  const [quiet, setQuiet] = useState(false);

  useEffect(() => {
    const hide = (event: KeyboardEvent) => {
      if (event.key === "Escape") setQuiet(true);
    };
    document.addEventListener("keydown", hide);
    return () => document.removeEventListener("keydown", hide);
  }, []);

  return { quiet, wake: () => setQuiet(false) };
}
