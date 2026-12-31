import { useEffect, useState } from "react";

/**
 * Whether the dock's name labels are hidden. Escape hides them, and `showLabels`
 * shows them again, such as when the pointer comes back or focus moves.
 *
 * Escape works anywhere on the page, not only inside the dock, because a
 * label can show on hover while focus is somewhere else.
 */
export function useDockQuiet() {
  const [areLabelsHidden, setAreLabelsHidden] = useState(false);

  useEffect(() => {
    const hideOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setAreLabelsHidden(true);
    };
    document.addEventListener("keydown", hideOnEscape);
    return () => document.removeEventListener("keydown", hideOnEscape);
  }, []);

  return { areLabelsHidden, showLabels: () => setAreLabelsHidden(false) };
}
