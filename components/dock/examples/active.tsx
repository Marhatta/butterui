"use client";

import { CalendarIcon, MailIcon, MusicIcon } from "lucide-react";
import { useState } from "react";
import { Dock, DockItem } from "@/components/dock/dock";

const APPS = [
  { name: "Mail", icon: <MailIcon /> },
  { name: "Calendar", icon: <CalendarIcon /> },
  { name: "Music", icon: <MusicIcon /> },
];

/** Press an icon to open or close it. */
export default function DockActive() {
  const [open, setOpen] = useState(["Mail"]);

  return (
    <Dock aria-label="Apps">
      {APPS.map(({ name, icon }) => {
        const isOpen = open.includes(name);
        return (
          <DockItem
            key={name}
            label={name}
            icon={icon}
            active={isOpen}
            onClick={() =>
              setOpen(
                isOpen ? open.filter((one) => one !== name) : [...open, name],
              )
            }
          />
        );
      })}
    </Dock>
  );
}
