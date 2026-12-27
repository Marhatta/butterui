import type { ComponentType } from "react";
import {
  AutosavePreview,
  ButtonPreview,
  DockPreview,
  TrayPreview,
} from "./previews";

/** The groups, in the order the gallery shows them. */
export const categories = [
  "Buttons",
  "Forms",
  "Feedback",
  "Navigation",
] as const;

export type Entry = {
  name: string;
  href: string;
  line: string;
  category: (typeof categories)[number];
  Preview: ComponentType;
};

/** Every component in the gallery. A new one only needs a line here. */
export const catalog: Entry[] = [
  {
    name: "Async button",
    href: "/docs/components/async-button",
    line: "A button that shows the work, then the result.",
    category: "Buttons",
    Preview: ButtonPreview,
  },
  {
    name: "Autosave field",
    href: "/docs/components/autosave-field",
    line: "A field that saves when you pause typing.",
    category: "Forms",
    Preview: AutosavePreview,
  },
  {
    name: "Task tray",
    href: "/docs/components/task-tray",
    line: "Background work, with progress, pause, cancel and retry.",
    category: "Feedback",
    Preview: TrayPreview,
  },
  {
    name: "Dock",
    href: "/docs/components/dock",
    line: "Icons that grow as the pointer comes near.",
    category: "Navigation",
    Preview: DockPreview,
  },
];
