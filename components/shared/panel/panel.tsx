"use client";

import { motion, useIsPresent, useReducedMotion } from "motion/react";
import {
  type CSSProperties,
  type FocusEventHandler,
  type KeyboardEventHandler,
  type PointerEvent,
  type ReactNode,
  type Ref,
  type RefObject,
  useRef,
} from "react";
import {
  butterSnappy,
  butterSpring,
  reducedMotionFallback,
} from "@/components/butterui/butter-motion";
import { useModalDialog } from "@/components/butterui/hooks/use-modal-dialog";
import { usePanelPlace } from "@/components/butterui/hooks/use-panel-place";
import { useSheetDrag } from "@/components/butterui/hooks/use-sheet-drag";
import { useSheetScrollLock } from "@/components/butterui/hooks/use-sheet-scroll-lock";
import { cn } from "@/lib/utils";

export type PanelProps = {
  /** The button that opened it. The panel sits next to it, and gives focus back to it. */
  button: RefObject<HTMLElement | null>;
  /** The `id` of the title, which names the panel for screen readers. */
  labelledBy: string;
  /** Called when people press Escape, press outside or pull the sheet down. */
  onClose: () => void;
  /** Only as tall as what's inside. Otherwise it's always the same height. */
  fitContent?: boolean;
  panelRef?: Ref<HTMLDivElement>;
  onFocus?: FocusEventHandler;
  onKeyDown?: KeyboardEventHandler;
  /** Gets what a `PanelHeader` needs. */
  children: (panel: {
    isSheet: boolean;
    startDrag?: (event: PointerEvent) => void;
  }) => ReactNode;
};

/**
 * A window next to the button that opened it, or a sheet on a phone. It's a
 * native `<dialog>`, so it's above everything else on the page, keeps focus
 * inside, and gives it back to the button when it closes. Render it inside
 * `AnimatePresence`, so it can animate as it goes.
 */
export function Panel({
  button,
  labelledBy,
  onClose,
  fitContent = false,
  panelRef,
  onFocus,
  onKeyDown,
  children,
}: PanelProps) {
  const reducedMotion = useReducedMotion();
  // False while it animates out.
  const isPresent = useIsPresent();
  const dialog = useRef<HTMLDialogElement>(null);
  const position = usePanelPlace(button);
  const isSheet = position?.kind === "sheet";
  const { sheetProps, startDrag } = useSheetDrag(isSheet, onClose);
  useSheetScrollLock(dialog, isSheet);
  useModalDialog(dialog, button);

  const closedState = isSheet
    ? // In pixels, not "100%", or the sheet could not follow a finger.
      { opacity: 1, y: window.innerHeight }
    : { opacity: 0, scale: 0.9 };
  const openState = isSheet ? { opacity: 1, y: 0 } : { opacity: 1, scale: 1 };

  let style: CSSProperties | undefined;
  if (position?.kind === "panel") {
    const { height, ...place } = position.style;
    // `height` is all the space there is.
    style = fitContent ? { ...place, maxHeight: height } : position.style;
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={labelledBy}
      // On the dialog, because the browser gives it focus when it opens.
      onKeyDown={onKeyDown}
      onCancel={(event) => {
        // Escape would close it at once. This lets it animate first.
        event.preventDefault();
        onClose();
      }}
      onClose={(event) => {
        // Chrome closes a dialog by itself on a second Escape. This also runs
        // when we close it ourselves, and then people were already told.
        if (isPresent && !event.currentTarget.open) onClose();
      }}
      // The dialog covers the screen, so a press on it is a press outside the panel.
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      // `pointer-events-auto`: for a button in a floating bar that lets presses through.
      className="pointer-events-auto fixed inset-0 size-full max-h-none max-w-none overflow-hidden bg-transparent p-0 outline-none backdrop:bg-transparent"
    >
      {isSheet && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={reducedMotion ? reducedMotionFallback : butterSnappy}
          className="pointer-events-none absolute inset-0 bg-black/40"
        />
      )}
      {position && (
        <motion.div
          ref={panelRef}
          tabIndex={-1}
          onFocus={onFocus}
          initial={reducedMotion ? { opacity: 0 } : closedState}
          animate={openState}
          exit={
            reducedMotion
              ? { opacity: 0 }
              : { ...closedState, transition: butterSnappy }
          }
          transition={reducedMotion ? reducedMotionFallback : butterSpring}
          style={style}
          {...sheetProps}
          className={cn(
            "absolute flex flex-col text-start font-sans text-butterui-foreground outline-none",
            "border border-butterui-border bg-butterui-surface shadow-xl",
            // Follows your radius, and stops before the corners get too big for the text.
            "[--corner:min(calc(var(--butterui-radius)*2),1.5rem)]",
            isSheet
              ? // The part below the screen (`after`) shows when the spring overshoots.
                "inset-x-0 bottom-0 rounded-t-(--corner) pb-[env(safe-area-inset-bottom)] after:absolute after:inset-x-0 after:top-full after:h-20 after:bg-butterui-surface"
              : "overflow-hidden rounded-(--corner)",
            isSheet && (fitContent ? "max-h-[85dvh]" : "h-[85dvh]"),
          )}
        >
          {children({ isSheet, startDrag })}
        </motion.div>
      )}
    </dialog>
  );
}
