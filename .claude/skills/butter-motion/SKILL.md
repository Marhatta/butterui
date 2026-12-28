---
name: butter-motion
description: ButterUI's motion rules. Use whenever writing or reviewing animation code, choosing a spring, handling gestures or drag, or dealing with reduced motion in a ButterUI component.
---

# Butter motion

Motion is the product. If it stutters, snaps back wrong or ignores reduced motion, the component isn't done, however good it looks in a still frame.

Springs live in `components/shared/butter-motion.ts`. Import them; never inline stiffness or damping numbers in a component. If none of the three fits, say so and propose a change to the shared file instead.

## Picking a spring

| Spring | Feel | Use for |
| --- | --- | --- |
| `butterSnappy` | fast, almost no overshoot | state changes the user caused: press, toggle, check, tab switch, icon swap |
| `butterShake` | side to side, like a head shake | something failed. Keyframes on `x`, not a spring |
| `butterSpring` | quick with a touch of give | most enter/exit and layout moves: toasts, popovers, list items, height changes done with `layout` |
| `butterFloat` | slow, soft overshoot | ambient or celebratory moments: success settle, a progress ring finishing, hero demo flourishes. Use sparingly |

When in doubt, `butterSpring`. If something feels sluggish, the fix is usually `butterSnappy`, not tweaking numbers.

Multiply durations or distances by `MOTION_INTENSITY` where it makes sense, so the Physics Playground can drive it.

## Rules

1. **Never animate layout, prefer transform and opacity.** Never animate `width`, `height`, `top`, `left` or `margin`: they make the browser lay out the page again on every frame. For size changes use motion's `layout` prop, which animates with transforms. Transform and opacity run on the graphics chip, so they stay smooth while JavaScript is busy. Small paint-only animations are fine, such as `pathLength` on a small SVG progress ring. Never animate large paints such as `box-shadow` or `filter` on big areas.
2. **Interruptible.** A spring reversing mid-flight must continue from where it is, with its current velocity. No keyframe arrays for anything the user can reverse, no `await animation.finished` chains that block input, no restarting from zero.
3. **Never block input on animation.** The component's state changes immediately; motion catches up. A user who clicks twice fast gets the second result, not a queued animation.
4. **Gestures carry velocity.** On drag release, read velocity: a fast flick dismisses or advances, a slow release snaps back. Snap with `butterSpring`.
5. **`will-change` only on things that animate continuously** (a drag, a looping progress indicator). Remove it when done.
6. **Exit animations need `AnimatePresence`** with stable keys. Never key on array index for lists that reorder.
7. **Budget:** 60 fps on a 2020 mid-range phone. Test with 4x CPU throttling in DevTools. If drag can't hold it, fall back to snapping.

## Phones and touch

Many people will only ever see a component on a phone. "It doesn't move on touch" is not a design. Before you write code, fill in this table and put it in the proposal:

| With a mouse | On a phone | With a keyboard |
| --- | --- | --- |
| What moves, and what starts it | What moves instead, and which touch starts it | The same for focus |

1. **Every press answers the finger.** Anything people can tap reacts the moment they touch it, before they let go. Usually it shrinks a little (`scale: 0.96`). A finger covers a small target, so growing or lifting it can be easier to see.
2. **Hover needs a partner.** Tailwind's `hover:` does nothing on a touch screen, and neither does code that checks for `pointerType === "mouse"`. For each hover effect, choose what replaces it: press, hold, slide a finger, or always show it. Words that only show on hover, such as an icon's name, are the worst case: phone users never see them.
3. **Use what touch is good at.** Ask if a slide, a swipe or a drag would feel natural here. The thing follows the finger exactly, and the spring starts when the finger lifts. Every gesture also has a plain tap that does the same.
4. **Don't fight scrolling.** Set `touch-action` so the page still scrolls in the other direction. If a press turns into a scroll, undo the press effect and don't fire the click. Handle `pointercancel` like letting go.
5. **Nothing stays stuck.** After the finger lifts, the effect goes back to rest. Tap once and look.
6. **No motion is a choice you explain.** If something stays still on touch on purpose, say why on the docs page, and still give it rule 1.

The iPhone only shows CSS `:active` when the page listens for touches. React apps normally do, but check press effects on a real iPhone.

Touch in Playwright doesn't turn `:active` on, so a test can't see a CSS press effect that way. Turn the state on in DevTools (Force element state) to check how it looks, then tap it on a real phone. Effects that use pointer events, such as Motion's `whileTap` or the dock's slide, can be tested with touch.

## Reduced motion

It's a first-class mode, not a fallback to tack on at the end.

- Read it with motion's `useReducedMotion()`. Don't read `matchMedia` at module scope (SSR).
- Swap the transition for `reducedMotionFallback`. Position and scale changes snap; opacity fades may stay if they're short and help comprehension.
- Nothing essential can be conveyed by motion alone. A success state needs text or an icon, not just a bounce.
- Describe it on the docs page under Motion, and test it. In fast tests set `reducedMotion.on = true` (from `tests/motion.ts`). In `*.browser.test.tsx` also use `setMedia({ reducedMotion: "reduce" })` for CSS. Check the demo with the OS setting on.

## Review checklist

When reviewing motion code, check in this order: hardcoded spring numbers, animated layout properties, a reversal mid-animation (click, then click again at 50%), input blocked during animation, what happens on touch (press, hold, slide, let go), reduced motion on, 4x throttle.
