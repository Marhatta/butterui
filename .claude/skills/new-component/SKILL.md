---
name: new-component
description: Build a new ButterUI component, with its tests, demo and docs page, in one step. Run only when someone asks for it by name.
disable-model-invocation: true
---

# New component

Builds one component: code, tests, demo and docs page together. Nothing else.

Takes the component name as the argument, in kebab-case: `/new-component async-button`.

## Before you start

- Check that no other component or docs page uses the name. A name cannot change after release.
- Read how two or three good libraries build the same thing (React Aria, Primer, Base UI) and try to do better, especially when things fail or are slow.
- List the files you will create and wait for go. This is the only approval step before the review.

## Steps

1. **Files.**

   ```
   components/<name>/
     <name>.tsx
     <name>.test.tsx            behaviour, fast, jsdom
     <name>.browser.test.tsx    real Chrome: axe, focus, tap area, reduced motion
     docs.mdx
     examples/
       demo.tsx
       preview.tsx
   ```

   Keep it simple, like a shadcn/ui component: the smallest API that does the component's job well. Anything that is the app's job (network, offline, retry timing) stays out. If the file passes about 200 lines, move hooks into their own files in the component folder. Code two components share goes in `components/shared/` (hooks in `components/shared/hooks/`, each with its own `use-*.test.ts`). Every file a user copies starts with the component's name, or `use-`, so two components never clash.

2. **Component file.** Load the `butter-motion` skill before writing animation code. Follow the code standards in `CONTRIBUTING.md`. The file must work when pasted into an app that has done the Installation setup (`lib/butter-motion.ts`, `lib/utils.ts`, and `lucide-react`; its own hooks sit next to it): no imports from `src/`, no imports between component folders unless the docs page lists the other component as a file to copy.

3. **Demo.** Shows every state, with controls to force slow and failing paths. It also feeds `/lab/<name>`.

4. **Tests.**
   - `<name>.test.tsx`: one test for each status, plus presses while busy. Helpers are in `tests/helpers.ts`. Turn on Reduce Motion with `reducedMotion.on = true` from `tests/motion.ts`.
   - `<name>.browser.test.tsx`: axe in light and dark, focus ring, 44px tap area, reduced motion, high contrast. Helpers are in `tests/browser/helpers.ts`. Copy the async-button file as the model.

5. **Docs page.** Follow the `docs-voice` skill. Copy the layout of `components/async-button/docs.mdx`. The Manual install tab links to Installation for the one-time setup, then lists the packages and a Files section: the component, then each hook it imports, each in its own copy block saying where to save it. Icons come from `lucide-react`. The frontmatter holds `title`, `description`, `useWhen` and `avoidWhen` (one sentence each; the page shows them in a box under the title).

## After

Run these and show the output:

- `pnpm typecheck`
- `pnpm lint`
- `pnpm test`
- `pnpm check:fresh` and `pnpm check:llms`

Then hand over to the `done-check` skill. Don't call the component done here.
