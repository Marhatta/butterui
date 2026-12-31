"use client";

import { MoveIcon, XIcon } from "lucide-react";
import {
  type ComponentPropsWithoutRef,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { CORNERS } from "./task-tray-corners";
import { insetFocusStyles, pressStyles } from "./task-tray-styles";
import type { TrayCorner } from "./task-tray-types";

/** Closes the whole tray. */
export function CloseButton(props: ComponentPropsWithoutRef<"button">) {
  return (
    <button
      type="button"
      aria-label="Close tasks"
      {...props}
      className={cn(headerButtonStyles, props.className)}
    >
      <XIcon aria-hidden className="size-4" />
    </button>
  );
}

/** Dragging needs a pointer, so this moves the tray too, one corner at a time. */
export function MoveButton({
  corner,
  onMove,
}: {
  corner: TrayCorner;
  onMove: (corner: TrayCorner) => void;
}) {
  const button = useRef<HTMLButtonElement>(null);
  const [isRtl, setIsRtl] = useState(false);
  useEffect(() => {
    if (button.current)
      setIsRtl(getComputedStyle(button.current).direction === "rtl");
  }, []);

  const nextCorner = CORNERS[corner].next;
  const { name, rtlName } = CORNERS[nextCorner];

  return (
    <button
      ref={button}
      type="button"
      aria-label={`Move to ${isRtl ? rtlName : name}`}
      onClick={() => onMove(nextCorner)}
      className={headerButtonStyles}
    >
      <MoveIcon aria-hidden className="size-4" />
    </button>
  );
}

const headerButtonStyles = cn(
  "me-2 grid size-11 shrink-0 cursor-pointer place-items-center rounded-md text-butterui-muted hover:text-butterui-foreground",
  pressStyles,
  "active:scale-90 active:text-butterui-foreground",
  insetFocusStyles,
);
