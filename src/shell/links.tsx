import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import styles from "./site.module.css";

/** A call to action shaped like a pill: filled, or only outlined. */
export function PillLink({
  variant = "solid",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: "solid" | "line" }) {
  return (
    <Link
      className={cn(
        styles.btn,
        variant === "line" && styles.btnLine,
        "whitespace-nowrap",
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
        "border-butterui-foreground/15 border-b pb-0.5 text-sm transition-colors hover:border-butterui-foreground",
        className,
      )}
      {...props}
    />
  );
}
