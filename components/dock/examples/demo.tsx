"use client";

import {
  CalendarIcon,
  FolderIcon,
  HouseIcon,
  ImageIcon,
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
  type DockSide,
} from "@/components/dock/dock";

const SIDES: DockSide[] = ["bottom", "top", "left", "right"];

// Classes for `DockBadge`. Red is the default, so it needs none.
const BADGE_COLORS = {
  red: "",
  gold: "bg-butterui-primary text-butterui-primary-foreground",
  blue: "bg-blue-600 text-white",
};
const BADGE_NAMES = ["red", "gold", "blue"] as const;

/** Every state of the dock, with controls, for the lab page. */
export default function DockDemo() {
  const [magnify, setMagnify] = useState(1.3);
  const [reach, setReach] = useState(100);
  const [dark, setDark] = useState(false);
  const [rtl, setRtl] = useState(false);
  const [side, setSide] = useState<DockSide>("bottom");
  const [badge, setBadge] = useState<keyof typeof BADGE_COLORS | "none">("red");
  const [open, setOpen] = useState(["Files"]);

  function toggle(name: string) {
    setOpen((apps) =>
      apps.includes(name)
        ? apps.filter((app) => app !== name)
        : [...apps, name],
    );
  }

  return (
    <div
      dir={rtl ? "rtl" : "ltr"}
      className={`${dark ? "dark " : ""}flex min-h-screen flex-col items-start gap-8 bg-butterui-background p-6 text-butterui-foreground`}
    >
      <div className="flex flex-wrap gap-6 text-sm">
        <label className="flex min-h-11 items-center gap-2">
          Magnify {magnify.toFixed(1)}
          <input
            type="range"
            min={1}
            max={2.5}
            step={0.1}
            value={magnify}
            onChange={(event) => setMagnify(Number(event.target.value))}
          />
        </label>
        <label className="flex min-h-11 items-center gap-2">
          Reach {reach}px
          <input
            type="range"
            min={40}
            max={300}
            step={10}
            value={reach}
            onChange={(event) => setReach(Number(event.target.value))}
          />
        </label>
        <label className="flex min-h-11 items-center gap-2">
          <input
            type="checkbox"
            checked={dark}
            onChange={(event) => setDark(event.target.checked)}
          />
          Dark
        </label>
        <label className="flex min-h-11 items-center gap-2">
          Side
          <select
            value={side}
            onChange={(event) =>
              setSide(
                SIDES.find((name) => name === event.target.value) ?? "bottom",
              )
            }
            className="rounded-(--butterui-radius) border border-butterui-border bg-butterui-surface px-2 py-1"
          >
            {SIDES.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label className="flex min-h-11 items-center gap-2">
          Badge
          <select
            value={badge}
            onChange={(event) =>
              setBadge(
                BADGE_NAMES.find((name) => name === event.target.value) ??
                  "none",
              )
            }
            className="rounded-(--butterui-radius) border border-butterui-border bg-butterui-surface px-2 py-1"
          >
            <option>none</option>
            {BADGE_NAMES.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label className="flex min-h-11 items-center gap-2">
          <input
            type="checkbox"
            checked={rtl}
            onChange={(event) => setRtl(event.target.checked)}
          />
          Right to left
        </label>
      </div>

      <section className="flex w-full flex-col items-center gap-2 py-16">
        <Dock aria-label="Apps" side={side} magnify={magnify} reach={reach}>
          {[
            { name: "Files", icon: <FolderIcon /> },
            { name: "Mail", icon: <MailIcon /> },
            { name: "Calendar", icon: <CalendarIcon /> },
            { name: "Photos", icon: <ImageIcon /> },
          ].map(({ name, icon }) => (
            <DockItem
              key={name}
              label={name}
              icon={icon}
              active={open.includes(name)}
              badge={
                badge !== "none" && name === "Mail" ? (
                  <DockBadge className={BADGE_COLORS[badge]}>12</DockBadge>
                ) : undefined
              }
              onClick={() => toggle(name)}
            />
          ))}
          <DockItem label="Music (disabled)" icon={<MusicIcon />} disabled />
          <DockItem label="Home (link)" icon={<HouseIcon />} href="#top" />
          <DockSeparator />
          <DockItem
            label="Trash (aria-disabled)"
            icon={<Trash2Icon />}
            aria-disabled
          />
        </Dock>
        <p className="mt-4 text-butterui-muted text-sm">
          Open apps have a bar under them. Tab in, then use the arrow keys, Home
          and End. Escape hides the name.
        </p>
      </section>
    </div>
  );
}
