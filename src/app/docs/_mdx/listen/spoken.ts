const ROLES: Record<string, string> = {
  BUTTON: "button",
  A: "link",
  INPUT: "edit text",
  TEXTAREA: "edit text",
};

/** The text in an element, without what is hidden from screen readers. */
function textOf(node: Node): string {
  if (node instanceof Text) return node.data;
  if (!(node instanceof Element)) return "";
  if (node.getAttribute("aria-hidden") === "true") return "";
  const { display, visibility } = getComputedStyle(node);
  if (display === "none" || visibility === "hidden") return "";
  return [...node.childNodes].map(textOf).join("");
}

const tidy = (text: string) => text.replace(/\s+/g, " ").trim();

/** About what a screen reader says when `element` has focus, or is under the mouse. */
export function spokenFocus(element: Element) {
  const isField =
    element instanceof HTMLInputElement ||
    element instanceof HTMLTextAreaElement;
  const label = isField ? element.labels?.[0] : element;
  const name = element.getAttribute("aria-label") ?? (label && textOf(label));
  const bar = element.closest('[role="toolbar"]')?.getAttribute("aria-label");

  return [
    tidy(name ?? ""),
    isField && element.value,
    element.getAttribute("role") ?? ROLES[element.tagName],
    bar && `in ${bar}, toolbar`,
  ]
    .filter(Boolean)
    .join(", ");
}

/** What a live region says after it changed. Screen readers read it by themselves. */
export const spokenChange = (region: Element) => tidy(textOf(region));
