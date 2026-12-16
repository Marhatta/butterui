import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** The box a docs preview sits in. */
export function PreviewStage({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "-mx-px -mb-px flex min-h-64 flex-wrap items-center justify-center gap-6 rounded-b-xl border bg-butterui-background bg-[radial-gradient(var(--butterui-border)_1px,transparent_1px)] bg-size-[18px_18px] p-8 text-butterui-foreground",
        className,
      )}
    >
      {children}
    </div>
  );
}
