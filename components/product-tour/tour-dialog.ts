import { isVisible } from "./tour-target";

const DIALOG = 'dialog, [role="dialog"], [role="alertdialog"]';

/**
 * Finds the open dialog or menu that the tour has to move into. An open dialog
 * turns off everything outside it, so people couldn't press Next there.
 *
 * Null when none is open, or when the tour's `home` is already inside it.
 */
export function findOpenDialog(
  target: Element | null | undefined,
  home: Element,
) {
  // The easy case: the target itself is in a dialog or a menu.
  const container = target?.closest(`${DIALOG}, [role="menu"], [popover]`);
  // It may have closed since, and taken the target along.
  if (container?.isConnected)
    return container.contains(home) ? null : container;

  // The target is on the page, or there is none, but a dialog can still be open.
  // Browsers know which <dialog> is on top. Other dialogs, such as the ones in
  // shadcn/ui, are found by what they do: they hide the page from screen readers.
  const isPageHidden = home.closest('[aria-hidden="true"], [inert]');
  const openDialogs = document.querySelectorAll(
    isPageHidden ? DIALOG : "dialog:modal",
  );
  const topDialog = Array.from(openDialogs).findLast(
    (dialog) => !dialog.closest("[data-tour-layer]") && isVisible(dialog),
  );
  return topDialog && !topDialog.contains(home) ? topDialog : null;
}
