import { useEffect } from "react";
import { useLatest } from "./use-latest";

/** Runs `onClick` after people press the target. Pass null to stop listening. */
export function useTargetClick(target: Element | null, onClick: () => void) {
  const latestOnClick = useLatest(onClick);

  useEffect(() => {
    if (!target) return;
    let timer: ReturnType<typeof setTimeout>;

    const handleClick = (event: MouseEvent) => {
      if (!event.composedPath().includes(target)) return;
      // Waits until your own click handler has run.
      clearTimeout(timer);
      timer = setTimeout(() => latestOnClick.current());
    };
    // On the window, and before anything else, so nothing can stop it first.
    window.addEventListener("click", handleClick, true);
    return () => {
      window.removeEventListener("click", handleClick, true);
      clearTimeout(timer);
    };
  }, [target, latestOnClick]);
}
