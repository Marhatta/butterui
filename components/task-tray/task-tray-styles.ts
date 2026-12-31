/**
 * Every button shrinks a little while it's pressed. Phones have no hover, so
 * this is how people feel that a tap worked. With reduced motion it dims.
 */
export const pressStyles =
  "transition-[scale] duration-150 active:scale-96 motion-reduce:transition-none motion-reduce:active:scale-100 motion-reduce:active:opacity-70";

export const focusStyles =
  "focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:outline-offset-2";

/** The same ring inside the edge, for what touches the side of the tray. */
export const insetFocusStyles =
  "focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:-outline-offset-2";
