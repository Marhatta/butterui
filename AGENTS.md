# ButterUI

Copy-paste React 19 + Tailwind 4 components with motion, published at butterui.dev. People paste these files straight into their apps, so every file has to stand on its own.

## Commands

Not scaffolded yet. Add dev, typecheck, lint, test and registry:build here once they exist.

## Hard rules

- TypeScript strict. No `any` in public APIs. Export prop types.
- Colors only through `--butterui-*` tokens. No hex in components.
- Animate transform and opacity only, with the shared springs.
- Every animation is interruptible and respects reduced motion.
- Native elements, keyboard support, visible focus. WCAG 2.2 AA.
- Async UI covers idle, pending, success, error, retry and cancel.
- `"use client"` only where state, effects or browser APIs need it.
- No new dependency without approval.
- `registry/` never imports from `src/`.
- A published component name never changes. Install commands point at it.

## Where to look

- `docs/code-standards.md` before writing code
- `docs/architecture.md` for folders, the registry, and adding a component
- `docs/design.md` for tokens, type and motion
