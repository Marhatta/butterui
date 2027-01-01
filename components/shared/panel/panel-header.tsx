import { XIcon } from "lucide-react";
import type { PointerEvent, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type PanelHeaderProps = {
  title: ReactNode;
  /** The same as the panel's `labelledBy`. */
  titleId: string;
  /** On a phone: the handle, the close button and pulling down to close. */
  isSheet: boolean;
  startDrag?: (event: PointerEvent) => void;
  onClose: () => void;
  /** A second row under the title, such as filters. */
  children?: ReactNode;
};

/** The top of a panel: its title, and on a phone the handle and the close button. */
export function PanelHeader({
  title,
  titleId,
  isSheet,
  startDrag,
  onClose,
  children,
}: PanelHeaderProps) {
  return (
    <div
      onPointerDown={startDrag}
      className={cn(
        "flex shrink-0 flex-col gap-1 border-butterui-border border-b px-4 pt-4 pb-3",
        // `touch-none`: a pull on the header moves the sheet, not the page.
        isSheet && "touch-none select-none pt-2",
      )}
    >
      {isSheet && (
        <span
          aria-hidden
          className="mx-auto h-1 w-9 rounded-full bg-butterui-muted/40"
        />
      )}
      <div className="flex min-h-8 items-center justify-between">
        <h2 id={titleId} className="font-semibold text-base">
          {title}
        </h2>
        {isSheet && (
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="-me-3 flex size-11 cursor-pointer items-center justify-center rounded-full text-butterui-muted transition-[scale] duration-150 focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:outline-offset-2 active:scale-96 motion-reduce:transition-none motion-reduce:active:scale-100 motion-reduce:active:opacity-70"
          >
            <XIcon aria-hidden className="size-5" />
          </button>
        )}
      </div>
      {children}
    </div>
  );
}
