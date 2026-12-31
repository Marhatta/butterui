"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCalm } from "../calm";
import { type Butter, createButter } from "./butter-shader";

/**
 * A canvas of butter filling its parent, with a button to pause it (needed
 * for anything that moves for more than five seconds, WCAG 2.2.2). `pinned` is
 * for butter that the page slides over.
 */
export function ButterCanvas({ pinned }: { pinned?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const butter = useRef<Butter>(undefined);
  const { calm } = useCalm();
  const [paused, setPaused] = useState(false);
  // Without WebGL nothing moves, so there is nothing to pause.
  const [drawn, setDrawn] = useState(false);
  const Icon = paused ? Play : Pause;

  useEffect(() => {
    if (!ref.current) return;
    butter.current = createButter(ref.current, pinned);
    setDrawn(Boolean(butter.current));
    return () => butter.current?.destroy();
  }, [pinned]);

  useEffect(() => butter.current?.setMoving(!calm && !paused), [calm, paused]);

  return (
    <>
      {/* biome-ignore lint/a11y/noAriaHiddenOnFocusable: a canvas cannot take focus */}
      <canvas
        ref={ref}
        aria-hidden="true" // A little deeper at night, so it does not glare.
        className="absolute inset-0 block size-full dark:brightness-92"
      />
      {drawn && !calm && (
        <button
          type="button"
          onClick={() => setPaused(!paused)}
          aria-label={`${paused ? "Play" : "Pause"} background animation`}
          className="group absolute right-2 top-16 z-10 grid size-11 place-items-center rounded-full outline-none sm:top-auto sm:right-4 sm:bottom-4"
        >
          <span className="grid size-8 place-items-center rounded-full border border-white/40 bg-butterui-surface/50 text-butterui-foreground backdrop-blur-xl group-hover:bg-butterui-surface/80 group-focus-visible:outline-2 group-focus-visible:outline-butterui-foreground group-focus-visible:outline-offset-2">
            <Icon aria-hidden="true" className="size-3.5" />
          </span>
        </button>
      )}
    </>
  );
}
