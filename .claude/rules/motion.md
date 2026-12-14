---
paths:
  - "components/**/*.tsx"
  - "components/shared/butter-motion.ts"
  - "src/**/*.tsx"
---

# Motion rules

- Use butterSpring, butterSnappy or butterFloat, and butterShake for failures. No one-off easing values.
- Animate transform and opacity only. Use layout animation instead of animating size.
- Every animation can be interrupted and reverses from where it is.
- Reduced motion: snap or skip, never a smaller bounce.
- `will-change` only on continuously animating elements.
