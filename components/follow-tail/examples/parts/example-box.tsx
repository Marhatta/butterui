import type { ReactNode } from "react";

/** A box for the scroller, with a button under it that adds rows. */
export function ExampleBox({
  button,
  onPress,
  children,
}: {
  button: string;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <div className="grid w-full max-w-xs gap-3 text-butterui-foreground text-sm">
      <div className="overflow-hidden rounded-xl border border-butterui-border bg-butterui-surface">
        {children}
      </div>
      <button
        type="button"
        onClick={onPress}
        className="min-h-11 cursor-pointer rounded-(--butterui-radius) border border-butterui-border bg-butterui-surface px-4 font-medium focus-visible:outline-2 focus-visible:outline-butterui-ring"
      >
        {button}
      </button>
    </div>
  );
}
