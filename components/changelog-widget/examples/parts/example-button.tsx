import type { ReactNode } from "react";

/** A plain button for the examples. */
export function ExampleButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-11 cursor-pointer rounded-lg border border-butterui-border bg-butterui-surface px-4 font-medium hover:bg-butterui-raised focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:outline-offset-2 active:bg-butterui-raised"
    >
      {children}
    </button>
  );
}
