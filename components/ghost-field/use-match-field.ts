import { type RefObject, useLayoutEffect, useRef } from "react";

// Everything that changes where a letter lands.
const TEXT_STYLES = [
  "border-bottom-width",
  "border-left-width",
  "border-right-width",
  "border-top-width",
  "direction",
  "font-family",
  "font-feature-settings",
  "font-kerning",
  "font-size",
  "font-stretch",
  "font-style",
  "font-variant-caps",
  "font-variant-ligatures",
  "font-variant-numeric",
  "font-variation-settings",
  "font-weight",
  "letter-spacing",
  "line-height",
  "padding-bottom",
  "padding-left",
  "padding-right",
  "padding-top",
  "tab-size",
  "text-indent",
  "text-transform",
  "word-spacing",
];

/**
 * Lays an element exactly over a field's text.
 *
 * Browsers don't say where the text in a field ends. So the layer holds an
 * invisible copy of the text, in the same place, size and font. Whatever comes
 * after the copy then starts right at the caret.
 */
export function useMatchField(
  fieldRef: RefObject<HTMLInputElement | HTMLTextAreaElement | null>,
) {
  const layerRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLSpanElement>(null);

  // Runs after every render, before the browser paints, so the text never
  // shows in the wrong place first.
  useLayoutEffect(() => {
    const field = fieldRef.current;
    const layer = layerRef.current;
    const copy = copyRef.current;
    if (!field || !layer || !copy) return;

    function match() {
      if (!field || !layer || !copy) return;
      const fieldStyle = getComputedStyle(field);
      for (const name of TEXT_STYLES) {
        layer.style.setProperty(name, fieldStyle.getPropertyValue(name));
      }

      // A textarea's scrollbar takes room from the text. The layer gives up the
      // same room, so lines wrap at the same word. On right-to-left pages the
      // scrollbar is on the left, so the layer also starts later.
      let scrollbar = 0;
      let start = 0;
      if (field instanceof HTMLTextAreaElement) {
        const border = layer.offsetWidth - layer.clientWidth;
        scrollbar = field.offsetWidth - field.clientWidth - border;
        start = field.clientLeft - layer.clientLeft;
      }
      layer.style.left = `${field.offsetLeft + start}px`;
      layer.style.top = `${field.offsetTop}px`;
      layer.style.width = `${field.offsetWidth - scrollbar}px`;
      layer.style.height = `${field.offsetHeight}px`;

      copy.textContent = field.value;
      layer.scrollLeft = field.scrollLeft;
      layer.scrollTop = field.scrollTop;
    }

    match();
    field.addEventListener("scroll", match);
    // Test tools such as jsdom don't have ResizeObserver.
    const resize =
      "ResizeObserver" in window ? new ResizeObserver(match) : undefined;
    resize?.observe(field, { box: "border-box" });

    return () => {
      field.removeEventListener("scroll", match);
      resize?.disconnect();
    };
  });

  return { layerRef, copyRef };
}
