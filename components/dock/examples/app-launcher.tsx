"use client";

import {
  CalendarIcon,
  FolderIcon,
  MailIcon,
  NotebookPenIcon,
  SettingsIcon,
} from "lucide-react";
import { useState } from "react";
import { Dock, DockItem, DockSeparator } from "@/components/dock/dock";

const APPS = [
  { name: "Files", icon: <FolderIcon /> },
  { name: "Mail", icon: <MailIcon /> },
  { name: "Calendar", icon: <CalendarIcon /> },
  { name: "Notes", icon: <NotebookPenIcon /> },
];

/**
 * A web desktop. Pressing an app opens it and brings it to the front. Mail
 * shows how many messages are new until you open it.
 */
export default function DockAppLauncher() {
  const [open, setOpen] = useState(["Files"]);
  const [unread, setUnread] = useState(4);
  const front = open.at(-1);

  function launch(name: string) {
    // Opening Mail reads the new messages.
    if (name === "Mail") setUnread(0);
    setOpen((apps) => [...apps.filter((app) => app !== name), name]);
  }

  return (
    <div className="flex h-72 w-full flex-col items-center justify-between rounded-xl bg-butterui-raised p-4">
      <div className="flex w-full max-w-xs flex-1 flex-col rounded-lg border border-butterui-border bg-butterui-surface">
        <div className="flex items-center justify-between border-butterui-border border-b px-3 py-2 text-sm">
          <span className="font-medium">{front ?? "Desktop"}</span>
          {front && (
            <button
              type="button"
              onClick={() => setOpen((apps) => apps.slice(0, -1))}
              className="min-h-8 rounded-(--butterui-radius) px-2 text-butterui-muted hover:text-butterui-foreground focus-visible:outline-2 focus-visible:outline-butterui-ring"
            >
              Close
            </button>
          )}
        </div>
        <p className="p-3 text-butterui-muted text-sm">
          {front ? `${front} is open.` : "Nothing is open."}
        </p>
      </div>

      <Dock aria-label="Apps" className="mt-14">
        {APPS.map(({ name, icon }) => (
          <DockItem
            key={name}
            label={name}
            icon={icon}
            active={open.includes(name)}
            badge={name === "Mail" && unread > 0 ? unread : undefined}
            onClick={() => launch(name)}
          />
        ))}
        <DockSeparator />
        <DockItem
          label="Settings"
          icon={<SettingsIcon />}
          onClick={() => launch("Settings")}
          active={open.includes("Settings")}
        />
      </Dock>
    </div>
  );
}
