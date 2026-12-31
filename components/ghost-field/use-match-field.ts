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
  const typedCopyRef = useRef<HTMLSpanElement>(null);

  // Runs after every render, before the browser paints, so the text never
  // shows in the wrong place first.
  useLayoutEffect(() => {
    const field = fieldRef.current;
    const layer = layerRef.current;
    const typedCopy = typedCopyRef.current;
    if (!field || !layer || !typedCopy) return;

    function matchField() {
      if (!field || !layer || !typedCopy) return;
      const fieldStyle = getComputedStyle(field);
      for (const name of TEXT_STYLES) {
        layer.style.setProperty(name, fieldStyle.getPropertyValue(name));
      }

      // A textarea's scrollbar takes room from the text. The layer gives up the
      // same room, so lines wrap at the same word. On right-to-left pages the
      // scrollbar is on the left, so the layer also starts later.
      let scrollbarWidth = 0;
      let leftOffset = 0;
      if (field instanceof HTMLTextAreaElement) {
        // An element's full width is its border, its scrollbar and the rest.
        // `clientWidth` is only the rest. The layer has no scrollbar, so what's
        // missing there is the border. In the field, it's both.
        const border = layer.offsetWidth - layer.clientWidth;
        scrollbarWidth = field.offsetWidth - field.clientWidth - border;
        leftOffset = field.clientLeft - layer.clientLeft;
      }
      layer.style.left = `${field.offsetLeft + leftOffset}px`;
      layer.style.top = `${field.offsetTop}px`;
      layer.style.width = `${field.offsetWidth - scrollbarWidth}px`;
      layer.style.height = `${field.offsetHeight}px`;

      typedCopy.textContent = field.value;
      layer.scrollLeft = field.scrollLeft;
      layer.scrollTop = field.scrollTop;
    }

    matchField();
    field.addEventListener("scroll", matchField);
    // Test tools such as jsdom don't have ResizeObserver.
    const resizeObserver =
      "ResizeObserver" in window ? new ResizeObserver(matchField) : undefined;
    resizeObserver?.observe(field, { box: "border-box" });

    return () => {
      field.removeEventListener("scroll", matchField);
      resizeObserver?.disconnect();
    };
  });

  return { layerRef, typedCopyRef };
}
