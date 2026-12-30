"use client";

import { buttonVariants } from "fumadocs-ui/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "fumadocs-ui/components/ui/popover";
import { ChevronDown, ExternalLink, FileText } from "lucide-react";
import type { ReactNode } from "react";
import { SITE_URL } from "@/lib/site";
import { cn } from "@/lib/utils";
import { AI_LINKS } from "./ai-links";

type OpenMenuProps = {
  /** The page as Markdown, such as `/docs/components/dock.md`. */
  markdownUrl: string;
};

/**
 * Opens a docs page as Markdown, or in an AI with a question ready.
 * Fumadocs has a menu like this, but its list of AIs can't be changed.
 */
export function OpenMenu({ markdownUrl }: OpenMenuProps) {
  // The Markdown has all the code in it. The web page hides some behind tabs.
  const question = `Read ${SITE_URL}${markdownUrl}, I want to ask questions about it.`;

  return (
    <Popover>
      <PopoverTrigger
        aria-label="Open this page in"
        className={cn(
          buttonVariants({ variant: "secondary", size: "sm" }),
          "rounded-s-none border-s-0 px-1.5 data-[state=open]:bg-fd-accent data-[state=open]:text-fd-accent-foreground",
        )}
      >
        <ChevronDown className="size-3.5 text-fd-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent className="flex flex-col">
        <OpenLink href={markdownUrl} icon={<FileText />}>
          View as Markdown
        </OpenLink>
        {AI_LINKS.map(({ name, icon: Icon, href, copyFirst }) => (
          <OpenLink
            key={name}
            href={href(encodeURIComponent(question))}
            icon={<Icon />}
            onClick={
              copyFirst
                ? () => navigator.clipboard?.writeText(question).catch(() => {})
                : undefined
            }
          >
            {copyFirst ? `Copy and open ${name}` : `Open in ${name}`}
          </OpenLink>
        ))}
      </PopoverContent>
    </Popover>
  );
}

type OpenLinkProps = {
  href: string;
  icon: ReactNode;
  onClick?: () => void;
  children: ReactNode;
};

function OpenLink({ href, icon, onClick, children }: OpenLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-lg p-2 text-sm hover:bg-fd-accent hover:text-fd-accent-foreground [&_svg]:size-4"
    >
      {icon}
      {children}
      <ExternalLink className="ms-auto text-fd-muted-foreground" />
    </a>
  );
}
