import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const focus =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-butterui-ring";

/** The main call to action: a dark pill. */
export function PillLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "inline-flex h-11 items-center gap-2.5 rounded-full bg-butterui-foreground px-6 font-medium text-[15px] text-butterui-background transition-opacity hover:opacity-85",
        focus,
        className,
      )}
      {...props}
    />
  );
}

/** A quiet text link with a thin underline. */
export function TextLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "border-butterui-foreground/15 border-b pb-0.5 text-[15px] transition-colors hover:border-butterui-foreground",
        focus,
        className,
      )}
      {...props}
    />
  );
}
