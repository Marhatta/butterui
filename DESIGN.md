# Design

ButterUI uses warm white in light mode, graphite in dark mode, and gold as a sparing accent.

## Color

| Token | Light (warm white) | Dark (graphite) |
|---|---|---|
| Page | `#F7F5F0` | `#0C0C0B` |
| Surface | `#FFFEFB` | `#131312` |
| Raised | `#EFECE4` | `#1D1D1A` |
| Text | `#1C1A16` | `#F3F1EC` |
| Muted | `#6B675E` | `#938F86` |
| Line | `rgba(60,45,10,.09)` | `rgba(255,248,230,.08)` |
| Accent ink (small text, code highlights) | `#8F6000` | `#EFCB68` |
| Accent fill (progress, logo, gold word) | `#E6AD14` | `#EFCB68` |
| Danger (errors) | `#8F2414` | `#FFB4A5` |
| Ring (keyboard focus) | `#A67800` | `#EFCB68` |
| Gold word gradient | `#B17600 → #E3A912 → #C58A08` | `#F7DD8A → #EFC65A → #F3D273` |
| Primary button | gold `#E6AD14`, ink text | gold `#EFCB68`, near-black text |

In light mode, bright gold is used only for large type, fills and the logo, because it lacks contrast on warm white at small sizes. Small text and code highlights use the deeper accent ink, and focus rings use a mid gold. Text tokens keep at least 4.5:1 contrast on page, surface and raised, and the ring keeps at least 3:1.

Gold is our main color. It fills the primary button and marks progress, focus rings and small highlights. On the website it also marks the headline accent word and the logo. Avoid background glows, blurs, gradients and neon. The one exception is the primary button, which has a very soft light from above and a warm shadow. A subtle cursor glow on cards is fine. Corners are rounded.

## Type

| Role | Font | Notes |
| --- | --- | --- |
| Headlines | Fraunces | the hero and page titles outside the docs, upright, weight 400, `font-heading`. The one italic is in the hero. Page titles end with the gold dot. Section titles on the home page use Geist, weight 600, except the last one, which is on the butter again |
| UI and body | Geist | website only: text, labels, navigation, buttons, and every heading in the docs |
| Code | Geist Mono | code blocks and inline code only |
| Wordmark | Instrument Sans Semibold, converted to outlines | gold dot on the `i`, in the accent fill. Use the SVG, never live text |
| Icon | b and a dot | dark on butter gold at favicon sizes, on a still picture of the butter at 180px and up. The dot is dark here, because gold vanishes on gold |

Sizes: 14, 16, 18, 20, `text-title` and the hero headline. Weights: 400, 500, 600.

The docs use fewer sizes, so a page stays calm to read: 30 for the title, 20 for sections, 16 for smaller headings, 15 for text, 14 for code, tables and navigation, 13 for sidebar group names, and 12 for tags. Titles and headings are 600, group names and labels are 500, text and links in the sidebar are 400. Text is a little softer than the headings. The page sits on a light sheet (surface), and the top bar and sidebar on the page color around it.

Components use `font-sans`, so they inherit the host app's fonts. ButterUI's fonts are only used on the website.

## Header

On the home page the header is a small pill on top of the butter. It is solid: near black in dark, like the app under it, and white in light. A see-through dark bar turns brown on gold. The site starts in the theme of the person's device. One button switches it, remembers the choice, and shows a sun in light and a moon in dark. Every other page has the same links in a bar across the top.

## Tokens

All color values live in `components/shared/tokens.css`. To rebrand, change these variables.

```css
:root {
  --butterui-background: #f7f5f0;
  --butterui-surface: #fffefb;
  --butterui-raised: #efece4;
  --butterui-foreground: #1c1a16;
  --butterui-primary: #e6ad14;
  --butterui-primary-foreground: #1c1a16;
  --butterui-danger: #8f2414;
  --butterui-success: #2e7d32;
  --butterui-muted: #6b675e;
  --butterui-border: rgb(60 45 10 / 0.09);
  --butterui-accent: #8f6000;      /* small text, code highlights */
  --butterui-accent-fill: #e6ad14; /* progress, logo, large type */
  --butterui-ring: #a67800;
  --butterui-radius: 0.5rem;
}

.dark {
  --butterui-background: #0c0c0b;
  --butterui-surface: #131312;
  --butterui-raised: #1d1d1a;
  --butterui-foreground: #f3f1ec;
  --butterui-primary: #efcb68;
  --butterui-primary-foreground: #0c0c0b;
  --butterui-danger: #ffb4a5;
  --butterui-success: #86d98f;
  --butterui-muted: #938f86;
  --butterui-border: rgb(255 248 230 / 0.08);
  --butterui-accent: #efcb68;
  --butterui-accent-fill: #efcb68;
  --butterui-ring: #efcb68;
}
```

Colors are registered with `@theme inline` so dark mode and user overrides apply at runtime:

```css
@theme inline {
  --color-butterui-background: var(--butterui-background);
  --color-butterui-surface: var(--butterui-surface);
  --color-butterui-raised: var(--butterui-raised);
  --color-butterui-foreground: var(--butterui-foreground);
  --color-butterui-primary: var(--butterui-primary);
  --color-butterui-primary-foreground: var(--butterui-primary-foreground);
  --color-butterui-danger: var(--butterui-danger);
  --color-butterui-success: var(--butterui-success);
  --color-butterui-muted: var(--butterui-muted);
  --color-butterui-border: var(--butterui-border);
  --color-butterui-accent: var(--butterui-accent);
  --color-butterui-accent-fill: var(--butterui-accent-fill);
  --color-butterui-ring: var(--butterui-ring);
}
```

To use your existing shadcn theme, map each ButterUI token to your own. Any token you don't map falls back to the ButterUI default:

```css
:root {
  --butterui-background: var(--background);
  --butterui-surface: var(--card);
  --butterui-foreground: var(--foreground);
  --butterui-muted: var(--muted-foreground);
  --butterui-border: var(--border);
  --butterui-ring: var(--ring);
  /* …and the rest */
}
```

## Motion

All components use these shared springs instead of per-component values.

```ts
// components/shared/butter-motion.ts

export const butterSpring = {
  type: "spring" as const,
  stiffness: 300,
  damping: 25,
  mass: 0.8,
};

export const butterFloat = {
  type: "spring" as const,
  stiffness: 120,
  damping: 14,
  mass: 1,
};

export const butterSnappy = {
  type: "spring" as const,
  stiffness: 450,
  damping: 40,
  mass: 1,
};

// A side to side "no" for failures, used with keyframes
export const butterShake = {
  duration: 0.4,
  ease: "easeInOut" as const,
};

export const MOTION_INTENSITY = 1;

export const reducedMotionFallback = {
  type: "tween" as const,
  duration: 0,
};
```

- Animations are interruptible. A spring reverses from its current position without snapping or restarting.
- Gestures are velocity-aware. A fast flick dismisses, a slow release snaps back.
- Never animate layout: width, height, top, left or margin. Changing them makes the browser work out the whole page again on every frame, which stutters. Use motion's `layout` prop for size changes.
- Prefer `transform` and `opacity`. The graphics chip draws them, away from JavaScript, so they stay smooth while the app is busy.
- Small paint-only animations are fine, such as the line of a small SVG progress ring. They only redraw that one element.
- `will-change` only on elements that animate continuously.
- With reduced motion enabled, animations jump to their end state or are skipped.

Performance target: springs hold 60fps on a 2020 mid-range phone. Drag holds 60fps or falls back to a snap.
