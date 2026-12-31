"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  type PointerEvent,
  type ReactNode,
  type RefObject,
  useRef,
} from "react";
import {
  butterSnappy,
  butterSpring,
  reducedMotionFallback,
} from "@/components/butterui/butter-motion";
import { useSheetScrollLock } from "@/components/butterui/hooks/use-sheet-scroll-lock";
import { cn } from "@/lib/utils";
import { moveBetweenRows } from "./notification-focus";
import { useKeepFocus } from "./use-keep-focus";
import { useModalDialog } from "./use-modal-dialog";
import { usePanelPlace } from "./use-panel-place";
import { useSheetDrag } from "./use-sheet-drag";

export type NotificationPanelProps = {
  bell: RefObject<HTMLElement | null>;
  labelledBy: string;
  onClose: () => void;
  children: (panel: {
    isSheet: boolean;
    startDrag?: (event: PointerEvent) => void;
  }) => ReactNode;
};

/**
 * The window the list sits in: next to the bell, or a sheet on a phone. It's a
 * native `<dialog>`, so it's above everything else on the page, keeps focus
 * inside, and gives it back to the bell when it closes.
 */
export function NotificationPanel({
  bell,
  labelledBy,
  onClose,
  children,
}: NotificationPanelProps) {
  const reducedMotion = useReducedMotion();
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const position = usePanelPlace(bell);
  const isSheet = position?.kind === "sheet";
  const { sheetProps, startDrag } = useSheetDrag(isSheet, onClose);
  useSheetScrollLock(dialog, isSheet);

  useModalDialog(dialog, bell);
  const onFocus = useKeepFocus(panel);

  const closedState = isSheet
    ? // In pixels, not "100%", or the sheet could not follow a finger.
      { opacity: 1, y: window.innerHeight }
    : { opacity: 0, scale: 0.9 };
  const openState = isSheet ? { opacity: 1, y: 0 } : { opacity: 1, scale: 1 };

  return (
    <dialog
      ref={dialog}
      aria-labelledby={labelledBy}
      // On the dialog, because the browser gives it focus when it opens.
      onKeyDown={moveBetweenRows}
      onCancel={(event) => {
        // Escape would close it at once. This lets it animate first.
        event.preventDefault();
        onClose();
      }}
      onClose={(event) => {
        // Chrome closes a dialog by itself on a second Escape.
        if (!event.currentTarget.open) onClose();
      }}
      // The dialog covers the screen, so a press on it is a press outside the panel.
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      // `pointer-events-auto`: for a bell in a floating bar that lets presses through.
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
          ref={panel}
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
          style={position.kind === "panel" ? position.style : undefined}
          {...sheetProps}
          className={cn(
            "absolute flex flex-col text-start font-sans text-butterui-foreground outline-none",
            "border border-butterui-border bg-butterui-surface shadow-xl",
            // Follows your radius, and stops before the corners get too big for the text.
            "[--corner:min(calc(var(--butterui-radius)*2),1.5rem)]",
            isSheet
              ? // The part below the screen (`after`) shows when the spring overshoots.
                "inset-x-0 bottom-0 h-[85dvh] rounded-t-(--corner) pb-[env(safe-area-inset-bottom)] after:absolute after:inset-x-0 after:top-full after:h-20 after:bg-butterui-surface"
              : "overflow-hidden rounded-(--corner)",
          )}
        >
          {children({ isSheet, startDrag })}
        </motion.div>
      )}
    </dialog>
  );
}
