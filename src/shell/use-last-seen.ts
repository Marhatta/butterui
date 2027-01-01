import { useEffect, useState } from "react";

const KEY = "butterui-last-seen-update";

/**
 * The newest update this browser has seen. On a first visit nothing counts as
 * new, so the dot only ever means "since you were last here".
 */
export function useLastSeen(newestId: string | undefined) {
  // No dot until the browser has been asked, so it never flashes.
  const [lastSeenId, setLastSeenId] = useState(newestId);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) setLastSeenId(saved);
      else if (newestId) localStorage.setItem(KEY, newestId);
    } catch {
      // Storage is turned off, so there's no dot.
    }
  }, [newestId]);

  function save(id: string) {
    setLastSeenId(id);
    try {
      localStorage.setItem(KEY, id);
    } catch {
      // The dot comes back on the next visit.
    }
  }

  return [lastSeenId, save] as const;
}
