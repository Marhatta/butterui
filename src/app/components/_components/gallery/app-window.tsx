import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A window of a made-up app. `className` says which edges of the tile it touches. */
export function AppWindow({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "border border-butterui-border bg-butterui-surface p-5 text-left shadow-lg",
        className,
      )}
    >
      <p className="mb-4 font-semibold">{title}</p>
      {children}
    </div>
  );
}
