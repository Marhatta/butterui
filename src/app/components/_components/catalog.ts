import type { ComponentType, ReactNode } from "react";
// The same live examples as the top of each docs page. One file for both.
import ButtonPreview from "@/components/async-button/examples/preview";
import AutosavePreview from "@/components/autosave-field/examples/preview";
import ChangelogPreview from "@/components/changelog-widget/examples/preview";
import DockPreview from "@/components/dock/examples/preview";
import FollowTailPreview from "@/components/follow-tail/examples/preview";
import GhostPreview from "@/components/ghost-field/examples/preview";
import NotificationPreview from "@/components/notification-inbox/examples/preview";
import TourPreview from "@/components/product-tour/examples/preview";
import TrayPreview from "@/components/task-tray/examples/preview";
import {
  AgentScene,
  DesktopScene,
  NewTaskScene,
  NotesScene,
  PublishScene,
  SettingsScene,
  TeamScene,
  TourScene,
  UploadScene,
} from "./gallery/scenes";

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
  /** Where the component sits in its tile, such as the bottom of a screen. */
  Scene: ComponentType<{ children: ReactNode }>;
  /** Shrinks the whole scene. 1 if left out. */
  scale?: number;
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
    Scene: PublishScene,
  },
  {
    name: "Autosave field",
    href: "/docs/components/autosave-field",
    line: "Saves when you pause typing.",
    keywords: ["input", "text", "draft", "form", "debounce"],
    category: "Forms",
    Preview: AutosavePreview,
    Scene: SettingsScene,
  },
  {
    name: "Task tray",
    href: "/docs/components/task-tray",
    line: "Progress, pause, cancel and retry.",
    keywords: ["upload", "download", "progress", "queue", "toast", "jobs"],
    category: "Feedback",
    Preview: TrayPreview,
    Scene: UploadScene,
    scale: 0.8,
  },
  {
    name: "Dock",
    href: "/docs/components/dock",
    line: "Icons that grow near the pointer.",
    keywords: ["menu", "toolbar", "macos", "launcher", "icons", "magnify"],
    category: "Navigation",
    Preview: DockPreview,
    Scene: DesktopScene,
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
    Scene: NewTaskScene,
  },
  {
    name: "Follow tail",
    href: "/docs/components/follow-tail",
    line: "Stays at the newest content.",
    keywords: ["scroll", "log", "chat", "stream", "ai", "live", "feed"],
    category: "Feedback",
    Preview: FollowTailPreview,
    Scene: AgentScene,
    scale: 0.68,
  },
  {
    name: "Notification inbox",
    href: "/docs/components/notification-inbox",
    line: "A bell, and what people missed.",
    keywords: ["bell", "alerts", "unread", "badge", "popover", "activity"],
    category: "Feedback",
    Preview: NotificationPreview,
    Scene: TeamScene,
  },
  {
    name: "Changelog widget",
    href: "/docs/components/changelog-widget",
    line: "What's new, in a small panel.",
    keywords: [
      "what's new",
      "release notes",
      "updates",
      "news",
      "announcement",
      "popover",
    ],
    category: "Feedback",
    Preview: ChangelogPreview,
    Scene: NotesScene,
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
    Scene: TourScene,
    scale: 0.53,
  },
];
