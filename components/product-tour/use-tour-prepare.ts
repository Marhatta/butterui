import { useEffect, useState } from "react";
import { safely } from "./tour-safely";
import type { TourCleanup, TourStep } from "./tour-types";
import { useLatest } from "./use-latest";

/**
 * Runs the step's `prepare`, and undoes it when people leave the step or the
 * tour closes. Returns true once the page is ready.
 */
export function useTourPrepare(step: TourStep, isOpen: boolean) {
  const [readyId, setReadyId] = useState<string | null>(null);
  // So it doesn't run again each time your app renders.
  const latestPrepare = useLatest(step.prepare);

  useEffect(() => {
    if (!isOpen) return;
    let hasLeft = false;
    let cleanup: TourCleanup | undefined;
    const runCleanup = () => safely(() => cleanup?.(), undefined);

    const finish = (result?: unknown) => {
      if (typeof result === "function") cleanup = result as TourCleanup;
      // People left before it was done, so undo it right away.
      if (hasLeft) runCleanup();
      else setReadyId(step.id);
    };

    const result = safely(() => latestPrepare.current?.(), undefined);
    // Not `instanceof Promise`: some libraries bring their own kind of promise.
    if (result && "then" in result) {
      Promise.resolve(result).then(finish, (error) => {
        // Shows the step anyway, so nobody is stuck. Your error tracking still
        // hears about it.
        finish();
        throw error;
      });
    } else finish(result);

    return () => {
      hasLeft = true;
      runCleanup();
      setReadyId(null);
    };
  }, [step.id, isOpen, latestPrepare]);

  return readyId === step.id;
}
