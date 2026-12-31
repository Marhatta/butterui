import type { ReactNode } from "react";

/** The top bar of a made-up app, with a place for the bell. */
export function ExampleFrame({
  title,
  bell,
  children,
}: {
  title: string;
  bell: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="w-full max-w-md overflow-hidden rounded-xl border border-butterui-border bg-butterui-background text-butterui-foreground text-sm shadow-lg">
      <div className="flex h-14 items-center justify-between border-butterui-border border-b ps-4 pe-2">
        <span className="font-medium">{title}</span>
        {bell}
      </div>
      <div className="flex min-h-36 flex-col items-center justify-center gap-3 p-4 text-center">
        {children}
      </div>
    </div>
  );
}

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
