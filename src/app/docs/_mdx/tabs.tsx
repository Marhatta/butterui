import {
  Tab as FumadocsTab,
  Tabs as FumadocsTabs,
} from "fumadocs-ui/components/tabs";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Tabs without a box around them, because what's inside often has its own. */
export function Tabs({
  className,
  ...props
}: ComponentProps<typeof FumadocsTabs>) {
  return (
    <FumadocsTabs
      className={cn(
        "rounded-none border-0 bg-transparent *:[[role=tablist]]:border-b *:[[role=tablist]]:px-0",
        className,
      )}
      {...props}
    />
  );
}

export function Tab({
  className,
  ...props
}: ComponentProps<typeof FumadocsTab>) {
  return (
    <FumadocsTab
      className={cn("rounded-none bg-transparent px-0 pb-0", className)}
      {...props}
    />
  );
}
