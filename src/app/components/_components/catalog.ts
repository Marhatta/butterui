import type { ComponentType } from "react";
// The same live examples as the top of each docs page. One file for both.
import ButtonPreview from "@/components/async-button/examples/preview";
import AutosavePreview from "@/components/autosave-field/examples/preview";
import DockPreview from "@/components/dock/examples/preview";
import FollowTailPreview from "@/components/follow-tail/examples/preview";
import GhostPreview from "@/components/ghost-field/examples/preview";
import NotificationPreview from "@/components/notification-inbox/examples/preview";
import TourPreview from "@/components/product-tour/examples/preview";
import TrayPreview from "@/components/task-tray/examples/preview";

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
  /** Other words people may type to find it. Only search reads these. */
  keywords: string[];
  category: (typeof categories)[number];
  Preview: ComponentType;
  /** Shrinks a preview that is too big for its tile. 1 if left out. */
  scale?: number;
  /** Shows the top of a preview that is taller than the tile, not the middle. */
  isTall?: boolean;
};

/** Every component in the gallery. A new one only needs a line here. */
export const catalog: Entry[] = [
  {
    name: "Async button",
    href: "/docs/components/async-button",
    line: "Shows the work, then the result.",
    keywords: ["loading", "spinner", "submit", "save", "pending"],
    category: "Buttons",
    Preview: ButtonPreview,
    scale: 1,
  },
  {
    name: "Autosave field",
    href: "/docs/components/autosave-field",
    line: "Saves when you pause typing.",
    keywords: ["input", "text", "draft", "form", "debounce"],
    category: "Forms",
    Preview: AutosavePreview,
    scale: 0.8,
  },
  {
    name: "Task tray",
    href: "/docs/components/task-tray",
    line: "Progress, pause, cancel and retry.",
    keywords: ["upload", "download", "progress", "queue", "toast", "jobs"],
    category: "Feedback",
    Preview: TrayPreview,
    scale: 0.66,
  },
  {
    name: "Dock",
    href: "/docs/components/dock",
    line: "Icons that grow near the pointer.",
    keywords: ["menu", "toolbar", "macos", "launcher", "icons", "magnify"],
    category: "Navigation",
    Preview: DockPreview,
    scale: 0.8,
  },
  {
    name: "Ghost field",
    href: "/docs/components/ghost-field",
    line: "Suggests the next words as you type.",
    keywords: [
      "autocomplete",
      "completion",
      "suggestion",
      "input",
      "textarea",
      "ai",
    ],
    category: "Forms",
    Preview: GhostPreview,
    scale: 0.8,
  },
  {
    name: "Follow tail",
    href: "/docs/components/follow-tail",
    line: "Stays at the newest content.",
    keywords: ["scroll", "log", "chat", "stream", "ai", "live", "feed"],
    category: "Feedback",
    Preview: FollowTailPreview,
    scale: 0.45,
  },
  {
    name: "Notification inbox",
    href: "/docs/components/notification-inbox",
    line: "A bell, and what people missed.",
    keywords: ["bell", "alerts", "unread", "badge", "popover", "activity"],
    category: "Feedback",
    Preview: NotificationPreview,
    scale: 0.8,
  },
  {
    name: "Product tour",
    href: "/docs/components/product-tour",
    line: "Shows people around, step by step.",
    keywords: [
      "onboarding",
      "guide",
      "walkthrough",
      "spotlight",
      "hint",
      "tip",
      "coach",
    ],
    category: "Navigation",
    Preview: TourPreview,
    scale: 0.5,
    isTall: true,
  },
];
