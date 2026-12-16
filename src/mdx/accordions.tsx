import { Accordions as Base } from "fumadocs-ui/components/accordion";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Fumadocs' accordion, styled by `.quiet-accordion` in globals.css. */
export function Accordions({
  className,
  ...props
}: ComponentProps<typeof Base>) {
  return <Base {...props} className={cn("quiet-accordion", className)} />;
}
