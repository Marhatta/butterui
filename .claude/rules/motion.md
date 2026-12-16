---
paths:
  - "components/**/*.tsx"
  - "components/shared/butter-motion.ts"
  - "src/**/*.tsx"
---

# Motion rules

- Use butterSpring, butterSnappy or butterFloat, and butterShake for failures. No one-off easing values.
- Never animate layout (size, position, margin). Prefer transform and opacity. Small paint-only animations, such as an SVG progress ring, are fine. Use layout animation instead of animating size.
- Every animation can be interrupted and reverses from where it is.
- Reduced motion: snap or skip, never a smaller bounce.
- `will-change` only on continuously animating elements.
