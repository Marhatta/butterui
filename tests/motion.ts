/**
 * Pretends the "Reduce Motion" system setting is on or off.
 *
 * Motion reads that setting once and caches it, so changing it in the middle
 * of a test run does not reach the component. Instead, both setup files swap
 * Motion's `useReducedMotion` for one that reads this value, and set it back
 * to off after each test.
 */
export const reducedMotion = { on: false };
