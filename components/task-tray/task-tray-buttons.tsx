import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { focusStyles, pressStyles } from "./task-tray-styles";

type ButtonProps = {
  /** What screen readers say, when it's not the text on the button. */
  label?: string;
  onPress: () => void;
  /**
   * Many buttons go away with the press, and focus would be lost with them. So
   * it first moves to the row ("li") or the whole tray ("section").
   */
  focusFirst: "li" | "section";
  className?: string;
  children: ReactNode;
};

/** Every button in the list is one of these. */
function ListButton({ label, onPress, focusFirst, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={(event) => {
        event.currentTarget.closest<HTMLElement>(focusFirst)?.focus();
        onPress();
      }}
      {...props}
    />
  );
}

/** A short word, such as Retry or Clear finished. */
export function TextButton({ className, ...props }: ButtonProps) {
  return (
    <ListButton
      {...props}
      className={cn(
        "relative min-h-7 cursor-pointer rounded-md px-2.5 font-medium text-xs hover:bg-butterui-raised",
        // The invisible `after` box makes the tap area 44px tall.
        "after:absolute after:inset-x-0 after:-inset-y-2.5",
        pressStyles,
        focusStyles,
        className,
      )}
    />
  );
}

/** A small icon, such as Pause or Cancel. */
export function IconButton(props: ButtonProps) {
  return (
    <ListButton
      {...props}
      className={cn(
        // 28px icon, plus 8px of invisible area on each side, makes 44px.
        "relative grid size-7 cursor-pointer place-items-center rounded-md text-butterui-muted hover:bg-butterui-raised hover:text-butterui-foreground [&_svg]:size-3.5",
        "after:absolute after:-inset-2",
        // With a mouse, the buttons appear when the row is hovered or focused. Touch screens always show them.
        "[@media(hover:hover)]:opacity-0 group-focus-within/row:opacity-100 group-hover/row:opacity-100",
        pressStyles,
        focusStyles,
        // Small icons need a bigger change to be seen around a finger.
        "active:scale-90 active:bg-butterui-raised active:text-butterui-foreground",
      )}
    />
  );
}
