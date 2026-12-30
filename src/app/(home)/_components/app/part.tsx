import { ArrowRightIcon } from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useApartStyle } from "./apart";
import styles from "./app.module.css";

/**
 * Marks one ButterUI component in the app window. When the rest of the app
 * fades away it stays, and shows its name, which links to its docs page.
 */
export function Part({
  name,
  slug,
  align,
  className,
  children,
}: {
  name: string;
  slug: string;
  /** Where the name goes on the top edge. At the start by default. */
  align?: "center" | "beside";
  className?: string;
  children: ReactNode;
}) {
  return (
    <motion.div className={cn(styles.part, className)} style={useApartStyle()}>
      <div className="h-full">{children}</div>
      <a
        href={`/docs/components/${slug}`}
        data-align={align}
        className={styles.tag}
      >
        {name}
        <ArrowRightIcon aria-hidden="true" />
      </a>
    </motion.div>
  );
}
