"use client";

import {
  CalendarIcon,
  FolderIcon,
  MailIcon,
  MusicIcon,
  Trash2Icon,
} from "lucide-react";
import { useState } from "react";
import {
  Dock,
  DockBadge,
  DockItem,
  DockSeparator,
} from "@/components/dock/dock";

const APPS = [
  { name: "Files", icon: <FolderIcon /> },
  { name: "Mail", icon: <MailIcon /> },
  { name: "Calendar", icon: <CalendarIcon /> },
  { name: "Music", icon: <MusicIcon /> },
];

/** The live example at the top of the docs page. */
export default function DockPreview() {
  const [open, setOpen] = useState(["Files", "Mail"]);

  // Your app decides what a press does. Here it opens or closes the app.
  function toggle(name: string) {
    setOpen((apps) =>
      apps.includes(name)
        ? apps.filter((app) => app !== name)
        : [...apps, name],
    );
  }

  return (
    <Dock aria-label="Apps">
      {APPS.map(({ name, icon }) => (
        <DockItem
          key={name}
          label={name}
          icon={icon}
          active={open.includes(name)}
          onClick={() => toggle(name)}
          // Screen readers hear "Mail, open, 3 unread".
          badge={
            name === "Mail" ? (
              <DockBadge>
                3<span className="sr-only"> unread</span>
              </DockBadge>
            ) : undefined
          }
        />
      ))}
      <DockSeparator />
      <DockItem label="Trash" icon={<Trash2Icon />} />
    </Dock>
  );
}
