import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import styles from "./site.module.css";
import { SiteFooter } from "./site-footer";
import { SiteNav } from "./site-nav";

/** The navigation, page colors and footer of every page outside the docs. */
export function PageShell({
  overHero = false,
  className,
  children,
}: {
  /** The page starts with the golden hero, with the navigation floating on it. */
  overHero?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div data-site className={cn(styles.page, "min-h-screen")}>
      <SiteNav
        floating={overHero}
        className={overHero ? undefined : "fixed inset-x-0 top-0 z-40"}
      />
      <main
        className={cn(
          !overHero &&
            "pt-14 [&_h1]:text-balance [&_h2]:text-balance [&_p]:text-pretty",
          className,
        )}
      >
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
