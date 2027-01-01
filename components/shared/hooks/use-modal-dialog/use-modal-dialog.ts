import { useIsPresent } from "motion/react";
import { type RefObject, useLayoutEffect } from "react";

/**
 * Opens the dialog above the page, and lets go of the page as soon as it starts
 * to close. An open dialog blocks everything behind it, so without this, people
 * would press things during the closing animation and nothing would happen.
 */
export function useModalDialog(
  dialog: RefObject<HTMLDialogElement | null>,
  opener: RefObject<HTMLElement | null>,
) {
  // False while it animates out. True again if people reopen it halfway.
  const isPresent = useIsPresent();

  // A layout effect, because its cleanup runs while the dialog is still on the
  // page. After that, closing it would no longer give focus back.
  useLayoutEffect(() => {
    const element = dialog.current;
    // Browsers can't open a dialog that isn't on the page, such as when your app
    // draws into an element it hasn't added yet.
    if (!element?.isConnected) return;

    if (isPresent) {
      // Safari doesn't focus a button on click. The dialog gives focus back to
      // whatever had it before, so that has to be the button that opened it.
      if (document.activeElement === document.body) opener.current?.focus();
      element.showModal();
      return () => element.close();
    }

    // Closed, but still animating out. A popover also sits above the page, and
    // doesn't block it. Safari 16 has none, so there the panel goes at once.
    if (!("showPopover" in element)) return;
    // Nothing in it can be pressed or focused from here on.
    element.inert = true;
    element.popover = "manual";
    element.showPopover();

    return () => {
      element.hidePopover();
      element.removeAttribute("popover");
      element.inert = false;
    };
  }, [dialog, opener, isPresent]);
}
