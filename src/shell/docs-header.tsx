"use client";

import { useNotebookLayout } from "fumadocs-ui/layouts/notebook";
import { PanelLeft } from "lucide-react";
import { SiteNav } from "./site-nav";
import { WhatsNew } from "./whats-new";

/** The website's top bar in the docs, with the docs' search and phone menu. */
export function DocsHeader() {
  const { searchTrigger: Search, sidebar: Sidebar } = useNotebookLayout().slots;

  return (
    <SiteNav
      // Fumadocs finds and places its header by these.
      id="nd-subnav"
      className="sticky top-(--fd-docs-row-1) z-10 [grid-area:header]"
      search={
        Search && (
          <>
            <Search.full hideIfDisabled className="w-60 max-md:hidden" />
            <Search.sm hideIfDisabled className="p-2 md:hidden" />
          </>
        )
      }
      whatsNew={<WhatsNew className="font-normal max-sm:px-1.5" />}
      menu={
        Sidebar && (
          <Sidebar.trigger aria-label="Open menu" className="p-2 md:hidden">
            <PanelLeft className="size-4.5" />
          </Sidebar.trigger>
        )
      }
    />
  );
}
