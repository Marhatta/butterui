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
- List the files you will create and wait for go. This is the only approval step before the review.

## Steps

> TODO after scaffolding: once `scripts/new-component` exists, run it here and use the steps below only to check its output. Command: `<fill in>`.

1. **Files.**

   ```
   components/<name>/
     <name>.tsx
     <name>.test.tsx
     docs.mdx
     examples/
       demo.tsx
       preview.tsx
   ```

   Keep it simple, like a shadcn/ui component: the smallest API that does the component's job well. Anything that is the app's job (network, offline, retry timing) stays out. If the file passes about 200 lines, move hooks into their own files in the component folder. Code two components share goes in `components/shared/` (hooks in `components/shared/hooks/`). Every file a user copies starts with the component's name, or `use-`, so two components never clash.

2. **Component file.** Load the `butter-motion` skill before writing animation code. Follow the code standards in `CONTRIBUTING.md`. The file must work when pasted into an app that has done the Installation setup (`lib/butter-motion.ts`, `lib/utils.ts`, and `lucide-react`; its own hooks sit next to it): no imports from `src/`, no imports between component folders unless the docs page lists the other component as a file to copy.

3. **Demo.** Shows every state, with controls to force slow and failing paths.

4. **Tests.** One test for each status, plus presses while busy.

5. **Docs page.** Follow the `docs-voice` skill. Copy the layout of `components/async-button/docs.mdx`. The Manual install tab links to Installation for the one-time setup, then lists the packages and a Files section: the component, then each hook it imports, each in its own copy block saying where to save it. Icons come from `lucide-react`. The frontmatter holds:
   - `useWhen` and `avoidWhen`: one sentence each. The page shows them in a box under the title.

## After

> TODO after scaffolding: fill in the real commands.
> - typecheck: `<fill in>`
> - lint: `<fill in>`
> - test: `<fill in>`

Run them, show the output, and hand over to the `done-check` skill. Don't call the component done here.
