/**
 * A spring with no bounce, for large page blocks such as a section fading up.
 * Big things that overshoot look wobbly, so the landing page uses this for
 * them. Small parts, like the gold dot, keep the shared springs.
 *
 * visualDuration is roughly how long it takes to look finished, in seconds.
 */
export const smoothSpring = {
  type: "spring" as const,
  visualDuration: 0.7,
  bounce: 0,
};
