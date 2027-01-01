"use client";

import { Volume2Icon, VolumeXIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import AsyncButtonPreview from "@/components/async-button/examples/preview";
import AutosavePreview from "@/components/autosave-field/examples/preview";
import DockPreview from "@/components/dock/examples/preview";
import { cn } from "@/lib/utils";
import { spokenChange, spokenFocus } from "./spoken";

type Line = { id: number; text: string };

// How many lines stay on screen, like subtitles.
const SHOWN = 3;

/** Shows, and can say out loud, what a screen reader says while people try things. */
export function Listener() {
  const stage = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [isLoud, setIsLoud] = useState(false);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;

    function say(text: string) {
      if (!text) return;
      setLines((old) => {
        const last = old.at(-1);
        // A click also moves focus, to what the mouse was already on.
        if (last?.text === text) return old;
        return [...old, { id: (last?.id ?? 0) + 1, text }].slice(-SHOWN);
      });
    }

    const onFocus = (event: FocusEvent) =>
      say(spokenFocus(event.target as Element));
    element.addEventListener("focusin", onFocus);

    // Screen readers can also read what the mouse rests on.
    let hovered: Element | null = null;
    let hoverTimer: ReturnType<typeof setTimeout>;
    const onPointerOver = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const control = (event.target as Element).closest(
        "button, a, input, textarea",
      );
      if (control === hovered) return;
      hovered = control;
      clearTimeout(hoverTimer);
      // Not for what the mouse only passes on its way.
      if (control)
        hoverTimer = setTimeout(() => say(spokenFocus(control)), 150);
    };
    element.addEventListener("pointerover", onPointerOver);
    const onPointerLeave = () => {
      hovered = null;
      clearTimeout(hoverTimer);
    };
    element.addEventListener("pointerleave", onPointerLeave);

    // Status texts are read out when they change, without moving focus.
    const timers = new Map<Element, ReturnType<typeof setTimeout>>();
    const observer = new MutationObserver((changes) => {
      for (const { target } of changes) {
        const inside =
          target instanceof Element ? target : target.parentElement;
        const region = inside?.closest('[role="status"], [aria-live="polite"]');
        if (!region) continue;
        // One change can come in several pieces, so wait for the last one.
        clearTimeout(timers.get(region));
        timers.set(
          region,
          setTimeout(() => say(spokenChange(region)), 100),
        );
      }
    });
    observer.observe(element, {
      childList: true,
      characterData: true,
      subtree: true,
    });

    return () => {
      element.removeEventListener("focusin", onFocus);
      element.removeEventListener("pointerover", onPointerOver);
      element.removeEventListener("pointerleave", onPointerLeave);
      clearTimeout(hoverTimer);
      observer.disconnect();
      for (const timer of timers.values()) clearTimeout(timer);
    };
  }, []);

  const latest = lines.at(-1);
  useEffect(() => {
    if (!isLoud || !latest) return;
    speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(latest.text);
    speech.lang = "en";
    speechSynthesis.speak(speech);
    return () => speechSynthesis.cancel();
  }, [isLoud, latest]);

  return (
    <div className="not-prose my-6 overflow-hidden rounded-xl border text-sm">
      <div
        ref={stage}
        className="grid place-items-center gap-8 bg-(--preview-stage) px-4 py-10 text-butterui-foreground sm:grid-cols-2"
      >
        <div className="sm:col-span-2">
          <DockPreview />
        </div>
        <AutosavePreview />
        <AsyncButtonPreview />
      </div>
      {/* Dark in both themes, like subtitles. */}
      <div className="dark flex items-end gap-4 bg-butterui-background p-4 text-butterui-foreground sm:px-5">
        <div className="flex min-h-22 min-w-0 flex-1 flex-col justify-end gap-1">
          {latest ? (
            lines.map(({ id, text }) => (
              <p
                key={id}
                className={cn(
                  "truncate transition-[opacity,translate] duration-300 starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none",
                  id === latest.id
                    ? "font-medium text-lg"
                    : "text-butterui-muted",
                )}
              >
                {text}
              </p>
            ))
          ) : (
            <p className="text-butterui-muted">
              Point at an icon, press a button or change the text. What a screen
              reader says shows up here.
            </p>
          )}
        </div>
        <button
          type="button"
          aria-pressed={isLoud}
          onClick={() => setIsLoud(!isLoud)}
          className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-lg border px-3 text-butterui-muted transition-colors hover:text-butterui-foreground focus-visible:outline-2 focus-visible:outline-butterui-ring aria-pressed:text-butterui-foreground [&_svg]:size-4"
        >
          {isLoud ? (
            <Volume2Icon aria-hidden="true" />
          ) : (
            <VolumeXIcon aria-hidden="true" />
          )}
          Sound
        </button>
      </div>
    </div>
  );
}
