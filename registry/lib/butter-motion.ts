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
 * A quick shake from side to side, like shaking your head to say "no". Use for
 * something that failed, with keyframes: `animate={{ x: [0, -6, 6, -4, 4, 0] }}`.
 * A spring cannot do this, because it needs several turns.
 */
export const butterShake = {
  duration: 0.4,
  ease: "easeInOut" as const,
};

/**
 * Scales how far things move. Multiply distances by it: 1 is the default, and
 * lower values make motion more subtle.
 */
export const MOTION_INTENSITY = 1;

/**
 * Use in place of a spring when the user prefers reduced motion. A duration of 0
 * jumps straight to the end state.
 *
 * Why: movement on screen can make some people dizzy or sick, for example
 * people with a vestibular (inner ear) disorder. "Reduce motion" in their system
 * settings asks apps to stop it.
 *
 *   const reducedMotion = useReducedMotion();
 *   <motion.div transition={reducedMotion ? reducedMotionFallback : butterSpring} />
 *
 * It only removes the movement in between, so a press or hover effect would
 * still jump in size. Turn those off too:
 *
 *   whileTap={reducedMotion ? undefined : { scale: 0.96 }}
 */
export const reducedMotionFallback = {
  type: "tween" as const,
  duration: 0,
};
