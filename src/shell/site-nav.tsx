"use client";

import { ThemeSwitch } from "fumadocs-ui/layouts/shared/slots/theme-switch";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { GitHubButton } from "./github-button";
import { CHANGELOG_URL, COMPONENTS_URL, DOCS_URL } from "./links-data";
import { Logo } from "./logo";

const links = [
  { href: DOCS_URL, label: "Docs" },
  { href: COMPONENTS_URL, label: "Components" },
  // The footer has these too, so phones can leave them out of the solid bar.
  { href: CHANGELOG_URL, label: "Changelog", className: "max-[480px]:hidden" },
];

/** The navigation at the top of every page, the docs included. */
export function SiteNav({
  floating = false,
  search,
  menu,
  className,
  ...props
}: ComponentProps<"header"> & {
  /** A small frosted pill for the home page. On phones it has no links. */
  floating?: boolean;
  /** The docs' search button. */
  search?: ReactNode;
  /** The docs' phone menu. It holds the links and theme switch there. */
  menu?: ReactNode;
}) {
  const pathname = usePathname();

  return (
    <header
      className={cn(
        "flex items-center gap-2 text-butterui-foreground transition-colors duration-300 sm:gap-5",
        floating
          ? "fixed inset-x-3 top-4 z-40 mx-auto h-12 max-w-150 justify-between rounded-full border border-white/40 bg-butterui-surface/70 pr-1.5 pl-5 max-sm:w-fit max-sm:gap-6 shadow-[0_10px_30px_-14px_rgb(60_40_0/0.45)] backdrop-blur-xl backdrop-saturate-150 dark:border-white/15 dark:bg-butterui-background/55"
          : "h-14 border-butterui-border border-b bg-butterui-background px-4 md:px-6",
        className,
      )}
      {...props}
    >
      <Link href="/" aria-label="ButterUI home">
        <Logo width={72} animated />
      </Link>
      <nav
        aria-label="Main"
        className={cn(
          "flex",
          floating && "max-sm:hidden",
          menu && "max-lg:hidden",
        )}
      >
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-current={pathname?.startsWith(link.href) ? "page" : undefined}
            className={cn(
              "inline-flex h-11 items-center rounded-full px-2 text-butterui-muted text-sm transition-colors hover:text-butterui-foreground aria-[current]:text-butterui-foreground sm:px-3",
              // Darker on the frost, to stay easy to read.
              floating && "text-butterui-foreground/85",
              link.className,
            )}
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <div className={cn("flex items-center gap-1", !floating && "ml-auto")}>
        {search}
        <GitHubButton className={cn(menu && "max-md:hidden")} />
        <ThemeSwitch className={cn("shrink-0", menu && "max-md:hidden")} />
        {menu}
      </div>
    </header>
  );
}
