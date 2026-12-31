import type { ReactNode } from "react";

/** A CSS selector, such as `"#export"`, or a function that returns the element. */
export type TourTarget = string | (() => Element | null);

export type TourSide = "top" | "right" | "bottom" | "left";

/** Undoes what `prepare` did, such as closing the menu again. */
export type TourCleanup = () => void;

/** What `prepare` gives back: nothing, or a function that undoes it. Like a React effect. */
// biome-ignore lint/suspicious/noConfusingVoidType: only `void` accepts an arrow function that returns nothing
type TourPrepared = void | TourCleanup;

export type TourStep = {
  /** Different for each step, or Next gets stuck. Keep it the same over time. Your app can save it to resume here. */
  id: string;
  title: ReactNode;
  /** The text below the title. Can hold links, lists or your own controls. */
  content?: ReactNode;
  /** A picture or a video above the title. */
  media?: ReactNode;
  /** Classes for the card on this step, such as `w-130` for a wide video. */
  className?: string;
  /** What to light up. Without it, the card sits in the middle of the screen. */
  target?: TourTarget;
  /** The side of the target the card should sit on. It moves to another side when there's no room. */
  side?: TourSide;
  /**
   * Gets the page ready before the step shows, such as opening a menu. Return a
   * function to undo it when people leave the step. Can be async: the tour
   * waits for the promise, and shows that it's loading.
   */
  prepare?: () => TourPrepared | Promise<unknown>;
  /**
   * Lets people do the step themselves. "click" moves on when they press the
   * target, or presses it for them when they choose Next. "click-only" never
   * presses it for them, for a button that pays or deletes. "value" keeps Next
   * locked until the field in the target is filled in. A function keeps Next
   * locked until it returns true, and then moves on. Return "pending" while your
   * app is working, to show that. It runs on every frame, so only read something
   * in it.
   */
  waitFor?: "click" | "click-only" | "value" | (() => boolean | "pending");
  /** What people have to do, on a step with `waitFor`. A short default if left out. */
  hint?: ReactNode;
  /** The words on the button that moves on. "Next", and "Done" on the last step, if left out. */
  nextLabel?: ReactNode;
  /** Your own buttons in place of Back and Next. Use `TourButton` and `useTour`. */
  actions?: ReactNode;
};

/** A box with round corners, in pixels from the top left of the screen. */
export type TourBox = {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
};
