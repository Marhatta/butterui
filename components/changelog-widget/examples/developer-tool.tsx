"use client";

import { FolderIcon, RocketIcon, SettingsIcon } from "lucide-react";
import { useState } from "react";
import {
  type ChangelogEntry,
  ChangelogWidget,
} from "@/components/changelog-widget/changelog-widget";

const code = (text: string) => (
  <code className="rounded bg-butterui-raised px-1 py-0.5 font-mono text-butterui-foreground text-xs">
    {text}
  </code>
);

const releases: ChangelogEntry[] = [
  {
    id: "4.2.0",
    date: "2026-12-30T14:20:00Z",
    title: "4.2: Go back to an older deploy",
    body: <>Run {code("deploy undo")}, or press Undo next to any deploy.</>,
    href: "/releases/4.2.0",
  },
  {
    id: "4.1.3",
    date: "2026-12-22T09:00:00Z",
    title: "4.1.3: Small repairs",
    tag: "Fixed",
    body: (
      <ul className="list-disc ps-4">
        <li>Logs no longer stop after an hour.</li>
        <li>Long branch names fit on small screens.</li>
      </ul>
    ),
    href: "/releases/4.1.3",
  },
  {
    id: "4.1.0",
    date: "2026-12-10T09:00:00Z",
    title: "4.1: Builds are twice as fast",
    body: <>Packages are now kept between builds. Nothing to change.</>,
    href: "/releases/4.1.0",
  },
];

const PAGES = [
  { name: "Projects", icon: <FolderIcon /> },
  { name: "Deploys", icon: <RocketIcon /> },
  { name: "Settings", icon: <SettingsIcon /> },
];

/** Release notes at the bottom of a sidebar, with code and lists in them. */
export default function ChangelogDeveloperTool() {
  const [lastSeenId, setLastSeenId] = useState("4.1.3");
  const [page, setPage] = useState("Projects");

  return (
    <div className="flex h-80 w-full max-w-lg overflow-hidden rounded-xl border border-butterui-border bg-butterui-background text-butterui-foreground text-sm shadow-lg">
      <nav className="flex w-40 shrink-0 flex-col gap-1 border-butterui-border border-e p-2">
        {PAGES.map(({ name, icon }) => (
          <button
            key={name}
            type="button"
            aria-current={page === name ? "page" : undefined}
            onClick={() => setPage(name)}
            className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3 hover:bg-butterui-raised focus-visible:outline-2 focus-visible:outline-butterui-ring active:bg-butterui-raised aria-[current]:bg-butterui-raised aria-[current]:font-medium [&>svg]:size-4"
          >
            {icon}
            {name}
          </button>
        ))}
        <ChangelogWidget
          entries={releases}
          lastSeenId={lastSeenId}
          onSeen={setLastSeenId}
          changelogHref="/releases"
          onLinkClick={(href, event) => {
            event.preventDefault();
            setPage(href);
          }}
          className="mt-auto justify-start rounded-lg font-normal"
        />
      </nav>
      <div className="flex min-w-0 flex-1 items-center justify-center p-4 text-center text-butterui-muted">
        <p className="wrap-anywhere">You're on {page}</p>
      </div>
    </div>
  );
}
