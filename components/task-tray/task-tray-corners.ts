import type { TrayCorner } from "./task-tray-types";

/** What changes with the corner that a draggable tray sits in. */
export const CORNERS: Record<
  TrayCorner,
  {
    /** What people call it. On a right-to-left page, start is on the right. */
    name: string;
    rtlName: string;
    /** Where the "Move" button goes next. It goes around the screen. */
    next: TrayCorner;
    className: string;
  }
> = {
  "top-start": {
    name: "top left",
    rtlName: "top right",
    next: "top-end",
    className: "start-0 top-0",
  },
  "top-end": {
    name: "top right",
    rtlName: "top left",
    next: "bottom-end",
    className: "end-0 top-0",
  },
  "bottom-end": {
    name: "bottom right",
    rtlName: "bottom left",
    next: "bottom-start",
    className: "end-0 bottom-0",
  },
  "bottom-start": {
    name: "bottom left",
    rtlName: "bottom right",
    next: "top-start",
    className: "start-0 bottom-0",
  },
};
