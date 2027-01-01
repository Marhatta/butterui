"use client";

import { ThemeSwitch } from "fumadocs-ui/layouts/shared/slots/theme-switch";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { CHANGELOG_URL, COMPONENTS_URL, DOCS_URL } from "../lib/urls";
import { GitHubButton } from "./github-button";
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
  whatsNew,
  menu,
  className,
  ...props
}: ComponentProps<"header"> & {
  /** A small solid pill for the home page. On phones it has no links. */
  floating?: boolean;
  /** The docs' search button. */
  search?: ReactNode;
  /** The docs' "What's new" button. It takes the place of the Changelog link. */
  whatsNew?: ReactNode;
  /** The docs' phone menu. It holds the links and theme switch there. */
  menu?: ReactNode;
}) {
  const pathname = usePathname();

  return (
    <header
      className={cn(
        "flex items-center gap-2 text-butterui-foreground transition-colors duration-300 sm:gap-5",
        floating
          ? // Solid, because the gold behind it would turn a see-through dark bar brown.
            "fixed inset-x-3 top-4 z-40 mx-auto h-13 w-fit gap-6 rounded-full bg-butterui-surface pr-2 pl-6 shadow-[0_0_0_1px_rgb(60_40_0/0.06),0_1px_2px_rgb(60_40_0/0.12),0_16px_32px_-16px_rgb(60_40_0/0.5)] sm:gap-8 dark:shadow-[0_0_0_1px_rgb(0_0_0/0.6),inset_0_1px_0_rgb(255_255_255/0.1),0_16px_32px_-12px_rgb(40_26_0/0.6)]"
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
              floating &&
                "h-9 pointer-coarse:h-11 text-butterui-foreground/75 hover:bg-butterui-raised sm:px-3.5",
              link.className,
              whatsNew && link.href === CHANGELOG_URL && "hidden",
            )}
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <div
        className={cn(
          "flex items-center",
          floating
            ? "sm:before:mr-2 sm:before:h-5 sm:before:border-butterui-border sm:before:border-l"
            : "ml-auto gap-1",
        )}
      >
        {search}
        {whatsNew}
        <GitHubButton className={cn(menu && "max-md:hidden")} />
        <ThemeSwitch
          className={cn(
            // One button with one icon: the sun in light, the moon in dark.
            "size-11 shrink-0 cursor-pointer justify-center border-0 p-0 text-butterui-muted transition-colors hover:text-butterui-foreground",
            "[&_svg]:size-8 [&_svg]:bg-transparent [&_svg]:text-current",
            "[&_svg:last-child]:hidden dark:[&_svg:first-child]:hidden dark:[&_svg:last-child]:block",
            menu && "max-md:hidden",
          )}
        />
        {menu}
      </div>
    </header>
  );
}
