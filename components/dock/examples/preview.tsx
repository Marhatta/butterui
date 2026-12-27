"use client";

import {
  CalendarIcon,
  FolderIcon,
  ImageIcon,
  MailIcon,
  MusicIcon,
  SettingsIcon,
  Trash2Icon,
} from "lucide-react";
import { useState } from "react";
import { Dock, DockItem, DockSeparator } from "@/components/dock/dock";

const APPS = [
  { name: "Files", icon: <FolderIcon /> },
  { name: "Mail", icon: <MailIcon /> },
  { name: "Calendar", icon: <CalendarIcon /> },
  { name: "Photos", icon: <ImageIcon /> },
  { name: "Music", icon: <MusicIcon /> },
  { name: "Settings", icon: <SettingsIcon /> },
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
        />
      ))}
      <DockSeparator />
      <DockItem label="Trash" icon={<Trash2Icon />} />
    </Dock>
  );
}
