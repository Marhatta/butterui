import { type PointerEvent, useEffect, useRef, useState } from "react";

// In milliseconds.
const VISIBLE_TIME = 6000;

export type InboxUndo = {
  /** What people did, to these rows. */
  action: "read" | "removed";
  ids: string[];
  text: string;
};

/** Remembers the last change, so people can take it back, and forgets it after a few seconds. */
export function useInboxUndo() {
  const [undo, setUndo] = useState<InboxUndo | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const isUsingKeyboard = useRef(false);

  // Not `:focus-visible`: on an iPhone it can also match after a tap.
  useEffect(() => {
    const onKey = () => {
      isUsingKeyboard.current = true;
    };
    const onPointer = () => {
      isUsingKeyboard.current = false;
    };
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("pointerdown", onPointer, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("pointerdown", onPointer, true);
    };
  }, []);

  useEffect(() => {
    if (!undo || isHovered) return;

    // An interval, so it checks again if someone was using the keyboard.
    const timer = setInterval(() => {
      // It takes longer to reach the button with Tab, so it waits for them.
      if (!isUsingKeyboard.current) setUndo(null);
    }, VISIBLE_TIME);
    return () => clearInterval(timer);
  }, [undo, isHovered]);

  return {
    undo,
    setUndo(
      next: InboxUndo | null | ((before: InboxUndo | null) => InboxUndo | null),
    ) {
      setUndo(next);
      // The bar may go away under the mouse, and then nothing says it left.
      setIsHovered(false);
    },
    /** Keeps the bar while the mouse is on it. */
    hoverProps: {
      // Only a mouse can rest on it. A finger just taps.
      onPointerEnter: (event: PointerEvent) =>
        setIsHovered(event.pointerType === "mouse"),
      onPointerLeave: () => setIsHovered(false),
    },
  };
}
