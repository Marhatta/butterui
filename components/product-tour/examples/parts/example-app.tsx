import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** The window of a small app for the examples. Not part of the component. */
export function ExampleApp({
  name,
  logo,
  nav = [],
  current = 0,
  title,
  actions,
  className,
  children,
}: {
  name: string;
  logo: ReactNode;
  nav?: { label: string; icon: ReactNode; id?: string; count?: number }[];
  /** The place in `nav` that's open. */
  current?: number;
  title: string;
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className="@container w-full max-w-3xl overflow-hidden rounded-xl border border-butterui-border bg-butterui-surface text-start text-butterui-foreground text-sm shadow-xl">
      <div className="flex min-h-96">
        <aside className="hidden w-40 shrink-0 flex-col gap-0.5 border-butterui-border border-e bg-butterui-background p-2.5 @lg:flex">
          <p className="mb-3 flex items-center gap-2 px-2 pt-1 font-semibold">
            <span className="grid size-6 place-items-center rounded-md bg-butterui-foreground text-butterui-surface [&_svg]:size-3.5">
              {logo}
            </span>
            {name}
          </p>
          {nav.map(({ label, icon, id, count }, index) => (
            <p
              key={label}
              id={id}
              className={cn(
                "flex h-8 items-center gap-2 rounded-md px-2 text-butterui-muted [&_svg]:size-4",
                index === current &&
                  "bg-butterui-raised font-medium text-butterui-foreground",
              )}
            >
              {icon}
              {label}
              {count !== undefined && (
                <span className="ms-auto text-xs tabular-nums">{count}</span>
              )}
            </p>
          ))}
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex min-h-14 items-center justify-between gap-2 border-butterui-border border-b px-4">
            <div className="truncate font-semibold">{title}</div>
            <div className="flex shrink-0 items-center gap-2">{actions}</div>
          </header>
          <div className={cn("flex-1 p-4", className)}>{children}</div>
        </div>
      </div>
    </div>
  );
}
