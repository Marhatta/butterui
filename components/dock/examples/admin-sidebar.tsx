"use client";

import {
  ChartColumnIcon,
  HouseIcon,
  InboxIcon,
  SettingsIcon,
  UsersIcon,
} from "lucide-react";
import { useState } from "react";
import {
  Dock,
  DockBadge,
  DockItem,
  DockSeparator,
} from "@/components/dock/dock";

const PAGES = [
  { name: "Home", icon: <HouseIcon /> },
  { name: "Inbox", icon: <InboxIcon /> },
  { name: "Customers", icon: <UsersIcon /> },
  { name: "Reports", icon: <ChartColumnIcon /> },
];

/**
 * An admin app's side menu. The dock sits on the left as a column of links.
 * Inbox counts new messages in the default red. Reports shows a "New" badge
 * in the app's own gold.
 */
export default function DockAdminSidebar() {
  const [page, setPage] = useState("Home");

  return (
    <div className="flex h-80 w-full gap-4 rounded-xl bg-butterui-raised p-3">
      <nav aria-label="Main" className="flex">
        <Dock
          aria-label="Main menu"
          side="left"
          magnify={1.2}
          reach={80}
          className="self-center"
        >
          {PAGES.map(({ name, icon }) => (
            <DockItem
              key={name}
              label={name}
              icon={icon}
              href={`#${name.toLowerCase()}`}
              active={page === name}
              badge={
                name === "Inbox" ? (
                  12
                ) : name === "Reports" ? (
                  <DockBadge className="bg-butterui-primary text-butterui-primary-foreground">
                    New
                  </DockBadge>
                ) : undefined
              }
              onClick={(event) => {
                // A real app lets its router handle the link.
                event.preventDefault();
                setPage(name);
              }}
            />
          ))}
          <DockSeparator />
          <DockItem
            label="Settings"
            icon={<SettingsIcon />}
            href="#settings"
            active={page === "Settings"}
            onClick={(event) => {
              event.preventDefault();
              setPage("Settings");
            }}
          />
        </Dock>
      </nav>
      <div className="flex-1 rounded-lg border border-butterui-border bg-butterui-surface p-4">
        <h3 className="font-medium">{page}</h3>
        <p className="mt-1 text-butterui-muted text-sm">
          This is the {page.toLowerCase()} page.
        </p>
      </div>
    </div>
  );
}
