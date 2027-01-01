import type { ReactNode } from "react";

/** A small icon button above a docs preview. */
export function PreviewButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      // The invisible `after` box makes the tap area 44px tall.
      className="relative grid size-7 cursor-pointer place-items-center rounded-md text-fd-muted-foreground transition-colors after:absolute after:-inset-x-1 after:-inset-y-2 hover:bg-fd-accent hover:text-fd-accent-foreground focus-visible:outline-2 focus-visible:outline-butterui-ring [&_svg]:size-3.5"
    >
      {children}
    </button>
  );
}
