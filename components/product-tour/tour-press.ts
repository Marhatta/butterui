import { focusablesIn } from "./tour-focus";

/** What a press on the target lands on: a button inside it, or itself. */
export function pressableIn(target: Element) {
  return focusablesIn(target)[0] ?? (target as HTMLElement);
}

export function canPress(target: Element) {
  return !pressableIn(target).closest(':disabled, [aria-disabled="true"]');
}

/**
 * Presses the target for people. Returns false if it can't be pressed now, such
 * as a disabled button.
 *
 * It sends the whole row of events that a real press sends, because many menus
 * open on "pointerdown" and don't listen for a click.
 */
export function pressTarget(target: Element) {
  if (!canPress(target)) return false;
  const element = pressableIn(target);

  const options = { bubbles: true, cancelable: true, composed: true };
  const pointer = { ...options, isPrimary: true, pointerType: "mouse" };
  element.dispatchEvent(new PointerEvent("pointerdown", pointer));
  element.dispatchEvent(new MouseEvent("mousedown", options));
  element.dispatchEvent(new PointerEvent("pointerup", pointer));
  element.dispatchEvent(new MouseEvent("mouseup", options));
  element.click();
  return true;
}
