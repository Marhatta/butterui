import type { ReactNode } from "react";
import {
  NotifyingVisual,
  SearchingVisual,
  UndoingVisual,
  UploadingVisual,
  VerifyingVisual,
} from "./moment-visuals";
import { SavingDemo } from "./saving-demo";

export type Moment = {
  id: string;
  label: string;
  title: string;
  body: string;
  /** The components that handle this moment. */
  parts: string[];
  /** Docs page, once the component is out. Without it, it shows "Coming soon". */
  href?: string;
  visual: ReactNode;
};

/** The everyday moments the library is built around, one tab each. */
export const moments: Moment[] = [
  {
    id: "saving",
    label: "Saving",
    title: "Saves that say so",
    body: "The button shows the work, then the result. It keeps its size, blocks double clicks and tells screen readers what happened. Try it.",
    parts: ["Async button"],
    href: "/docs/components/async-button",
    visual: <SavingDemo />,
  },
  {
    id: "uploading",
    label: "Uploading",
    title: "Uploads you can follow",
    body: "Drop files, see each one queue, move and finish. Slow and failed files get a clear note and a retry, not a silent spinner.",
    parts: ["File dropzone", "Task tray"],
    visual: <UploadingVisual />,
  },
  {
    id: "undoing",
    label: "Undoing",
    title: "Room to change your mind",
    body: "Delete right away, then undo for a few seconds. The timer waits while the pointer or keyboard focus is on the toast.",
    parts: ["Undo toast"],
    visual: <UndoingVisual />,
  },
  {
    id: "verifying",
    label: "Verifying",
    title: "Codes that are easy to type",
    body: "Paste the whole code or type it digit by digit. A wrong code shakes once, clears and says why.",
    parts: ["Code input"],
    visual: <VerifyingVisual />,
  },
  {
    id: "searching",
    label: "Searching",
    title: "Results without the jitter",
    body: "Results update as you type, without the list jumping around. A small spinner shows when the app is still looking.",
    parts: ["Search field"],
    visual: <SearchingVisual />,
  },
  {
    id: "notifying",
    label: "Notifying",
    title: "News that waits its turn",
    body: "Messages stack, wait their turn and leave on their own. Failures stay until someone acts on them.",
    parts: ["Toast"],
    visual: <NotifyingVisual />,
  },
];
