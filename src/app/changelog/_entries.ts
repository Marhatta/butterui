/*
 * What changed, newest first. The changelog page and its RSS feed both read
 * this list, so add a release here once.
 */

export type Entry = {
  /** Year, month and day, such as "2026-12-16". */
  date: string;
  title: string;
  body: string;
  /** The docs page to read more. */
  href: string;
};

export const entries: Entry[] = [
  {
    date: "2026-12-30",
    title: "Product tour",
    body: "Shows people around your app. A light glides from part to part, and a card says what each one is for. Steps can wait until people press the button or fill in the field themselves, and can open a menu first. It works on top of dialogs, and turns into a sheet on phones.",
    href: "/docs/components/product-tour",
  },
  {
    date: "2026-12-30",
    title: "Add components with one command",
    body: "Run npx shadcn@latest add marhatta/butterui/dock, or any other component, and its files and packages are added for you. Copying by hand still works.",
    href: "/docs/installation",
  },
  {
    date: "2026-12-29",
    title: "Notification inbox",
    body: "A bell with an unread count, and a panel with what people missed. They can filter, mark as read, remove with a swipe and undo. It keeps its place when new ones arrive, and turns into a sheet on phones.",
    href: "/docs/components/notification-inbox",
  },
  {
    date: "2026-12-29",
    title: "Better on phones",
    body: "Slide a finger along the dock: icons grow under it and show their names, and lifting opens the one you're on. Buttons in the task tray, async button, autosave field and ghost field now react the moment you touch them. To update, copy the files again. The dock has a new one, use-dock-touch.ts.",
    href: "/docs/components/dock",
  },
  {
    date: "2026-12-28",
    title: "Follow tail",
    body: "A scroll area for logs, chats and AI answers. It stays at the newest content, pauses when people scroll up, and shows how much is new. It can mark where people left off, say when there was an error, and let them read a long answer from its start.",
    href: "/docs/components/follow-tail",
  },
  {
    date: "2026-12-27",
    title: "Ghost field",
    body: "A text field that offers the next words in faint text after the caret. Tab adds them, Escape hides them. It works on one line or many.",
    href: "/docs/components/ghost-field",
  },
  {
    date: "2026-12-17",
    title: "Dock",
    body: "A row or column of icons that grow as the pointer comes near, like the macOS dock. It has badges, sits on any screen edge, works with the keyboard, and stays still with reduced motion.",
    href: "/docs/components/dock",
  },
  {
    date: "2026-12-16",
    title: "Task tray",
    body: "A list of background tasks, such as uploads, with progress, pause, cancel and retry. It shrinks to a small pill and can be moved between corners.",
    href: "/docs/components/task-tray",
  },
  {
    date: "2026-12-15",
    title: "Autosave field",
    body: "A text field that saves when you pause typing, and shows saving, saved or failed.",
    href: "/docs/components/autosave-field",
  },
  {
    date: "2026-12-13",
    title: "Async button",
    body: "A button that shows idle, pending, success and error, and blocks double clicks.",
    href: "/docs/components/async-button",
  },
];

/** "16 December 2026", the same on the server and in every time zone. */
export function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(date));
}
