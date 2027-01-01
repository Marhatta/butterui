import type { ReactNode } from "react";

/** The top bar of a made-up app, with a place for the "What's new" button. */
export function ExampleFrame({
  title,
  widget,
  children,
}: {
  title: string;
  widget: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="w-full max-w-md overflow-hidden rounded-xl border border-butterui-border bg-butterui-surface text-butterui-foreground text-sm shadow-sm">
      <div className="flex h-14 items-center justify-between gap-2 border-butterui-border border-b ps-4 pe-2">
        <span className="truncate font-medium">{title}</span>
        {widget}
      </div>
      <div className="flex min-h-36 flex-col items-center justify-center gap-3 p-4 text-center">
        {children}
      </div>
    </div>
  );
}
