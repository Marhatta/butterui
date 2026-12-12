/*
 * Shared springs. Components import these instead of setting their own values,
 * so everything moves the same way.
 *
 * stiffness: how hard the spring pulls. Higher is faster.
 * damping: how quickly it settles. Lower gives more overshoot.
 * mass: how heavy the element feels. Higher is slower to start and stop.
 *
 * `as const` keeps `type` as the exact value "spring", not any string, which
 * Motion's transition types require.
 */

/**
 * The default. Quick, with a slight overshoot. Use for most enter, exit and
 * layout moves, such as toasts, popovers and list items.
 */
export const butterSpring = {
  type: "spring" as const,
  stiffness: 300,
  damping: 25,
  mass: 0.8,
};

/**
 * Slow, with a soft overshoot. Use sparingly, for moments such as a success
 * state settling.
 */
export const butterFloat = {
  type: "spring" as const,
  stiffness: 120,
  damping: 14,
  mass: 1,
};

/**
 * Fast, with almost no overshoot. Use for direct responses to the user, such as
 * a press, toggle or tab switch.
 */
export const butterSnappy = {
  type: "spring" as const,
  stiffness: 450,
  damping: 40,
  mass: 1,
};

/**
 * Scales how far things move. Multiply distances by it: 1 is the default, and
 * lower values make motion more subtle.
 */
export const MOTION_INTENSITY = 1;

/**
 * Use in place of a spring when the user prefers reduced motion. A duration of 0
 * jumps straight to the end state.
 */
export const reducedMotionFallback = {
  type: "tween" as const,
  duration: 0,
};
