/*
 * What changed, newest first. The changelog page, its RSS feed and "What's new"
 * in the docs all read this list, so add a release here once. Don't change
 * an id later: browsers remember the newest one they saw, and links use it.
 */

export type Entry = {
  /** Unique, and part of its address: /changelog#dock. */
  id: string;
  /** Year, month and day, such as "2026-12-16". */
  date: string;
  /** A small label beside the date. */
  tag: "Component" | "Improvement";
  title: string;
  body: string;
  /** Only when there's a docs page about this change. The entry links to it. */
  href?: string;
  /**
   * Only for what people can see at a glance. scripts/changelog-pictures.mjs
   * makes it, in three sizes: dock.webp is 1600 pixels wide, dock-800.webp is
   * 800 and dock-400.webp is 400.
   */
  image?: { src: string; alt: string };
};

export const entries: Entry[] = [
  {
    id: "changelog-widget",
    date: "2027-01-01",
    tag: "Component",
    title: "Changelog widget",
    body: "A \"What's new\" button for your own app. A gold dot shows when you shipped something, and a small panel shows what it was, with dates, pictures and links. On phones it's a sheet. The same list also makes your full changelog page. The one at the top of the docs is the same component.",
    href: "/docs/components/changelog-widget",
    image: {
      src: "/changelog/changelog-widget.webp",
      alt: "A notes app with a What's new panel. It says that dark mode is here, with a picture.",
    },
  },
  {
    id: "product-tour",
    date: "2026-12-30",
    tag: "Component",
    title: "Product tour",
    body: "Shows people around your app. A light glides from part to part, and a card says what each one is for. Steps can wait until people press the button or fill in the field themselves, and can open a menu first. It works on top of dialogs, and turns into a sheet on phones.",
    href: "/docs/components/product-tour",
    image: {
      src: "/changelog/product-tour.webp",
      alt: "A darkened email app with a light on one of its pictures, and a card that explains it.",
    },
  },
  {
    id: "add-with-one-command",
    date: "2026-12-30",
    tag: "Improvement",
    title: "Add components with one command",
    body: "Run npx shadcn@latest add https://butterui.dev/r/dock.json, or any other component, and its files and packages are added for you. Copying by hand still works.",
    href: "/docs/installation",
  },
  {
    id: "notification-inbox",
    date: "2026-12-29",
    tag: "Component",
    title: "Notification inbox",
    body: "A bell with an unread count, and a panel with what people missed. They can filter, mark as read, remove with a swipe and undo. It keeps its place when new ones arrive, and turns into a sheet on phones.",
    href: "/docs/components/notification-inbox",
    image: {
      src: "/changelog/notification-inbox.webp",
      alt: "An app with two unread notifications in a panel under the bell.",
    },
  },
  {
    id: "better-on-phones",
    date: "2026-12-29",
    tag: "Improvement",
    title: "Better on phones",
    body: "Slide a finger along the dock: icons grow under it and show their names, and lifting opens the one you're on. Buttons in the task tray, async button, autosave field and ghost field now react the moment you touch them. To update, copy the files again. The dock has a new one, use-dock-touch.ts.",
  },
  {
    id: "follow-tail",
    date: "2026-12-28",
    tag: "Component",
    title: "Follow tail",
    body: "A scroll area for logs, chats and AI answers. It stays at the newest content, pauses when people scroll up, and shows how much is new. It can mark where people left off, say when there was an error, and let them read a long answer from its start.",
    href: "/docs/components/follow-tail",
    image: {
      src: "/changelog/follow-tail.webp",
      alt: "A chat with an AI tool that fixes a test. A button at the bottom says there is 1 new step.",
    },
  },
  {
    id: "ghost-field",
    date: "2026-12-27",
    tag: "Component",
    title: "Ghost field",
    body: "A text field that offers the next words in faint text after the caret. Tab adds them, Escape hides them. It works on one line or many.",
    href: "/docs/components/ghost-field",
  },
  {
    id: "dock",
    date: "2026-12-17",
    tag: "Component",
    title: "Dock",
    body: "A row or column of icons that grow as the pointer comes near, like the macOS dock. It has badges, sits on any screen edge, works with the keyboard, and stays still with reduced motion.",
    href: "/docs/components/dock",
    image: {
      src: "/changelog/dock.webp",
      alt: "A dock with six icons, most of them colorful. Calendar is under the pointer, so it's bigger and shows its name.",
    },
  },
  {
    id: "task-tray",
    date: "2026-12-16",
    tag: "Component",
    title: "Task tray",
    body: "A list of background tasks, such as uploads, with progress, pause, cancel and retry. It shrinks to a small pill and can be moved between corners.",
    href: "/docs/components/task-tray",
    image: {
      src: "/changelog/task-tray.webp",
      alt: "A small card with three uploads. One is on its way, one failed and one is done.",
    },
  },
  {
    id: "autosave-field",
    date: "2026-12-15",
    tag: "Component",
    title: "Autosave field",
    body: "A text field that saves when you pause typing, and shows saving, saved or failed.",
    href: "/docs/components/autosave-field",
  },
  {
    id: "async-button",
    date: "2026-12-13",
    tag: "Component",
    title: "Async button",
    body: "A button that shows idle, pending, success and error, and blocks double clicks.",
    href: "/docs/components/async-button",
  },
];
