# ButterUI

Copy-paste React (18 and 19) + Tailwind 4 components with motion, published at butterui.dev. People paste these files straight into their apps, so every file has to stand on its own.

## Commands

- `pnpm dev` starts the site at localhost:3000
- `pnpm typecheck` checks types
- `pnpm lint` checks formatting and lint rules, `pnpm format` fixes them
- `pnpm test` runs the unit tests
- `pnpm build` makes the production build

## Hard rules

- TypeScript strict. No `any` in public APIs. Export prop types.
- Colors only through `--butterui-*` tokens. No hex in components.
- Never animate layout. Prefer transform and opacity, with the shared springs. Small paint-only animations, such as an SVG progress ring, are fine.
- Every animation is interruptible and respects reduced motion.
- Native elements, keyboard support, visible focus. WCAG 2.2 AA.
- Components handle UI and UI states only. Async UI shows idle, pending, success and error, and the app runs the task.
- `"use client"` only where state, effects or browser APIs need it.
- No new dependency without approval.
- `components/` never imports from `src/`.
- Keep components small and simple, like shadcn/ui. Shared code goes in `components/shared/`. App logic (network, offline) stays out.
- A published component name never changes. People's imports and docs links point at it.

## Where to look

- `CONTRIBUTING.md`, section "Code standards", before writing code
- `ARCHITECTURE.md` for folders and adding a component
- `DESIGN.md` for tokens, type and motion
