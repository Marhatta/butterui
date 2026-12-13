---
name: new-component
description: Build a new ButterUI component, with its spec, tests and demo, in one step. Run only when someone asks for it by name.
disable-model-invocation: true
---

# New component

Builds one component: spec, code, tests, demo and docs page together. Nothing else.

Takes the component name as the argument, in kebab-case: `/new-component async-button`.

## Before you start

- Check that no other component or docs page uses the name. A name cannot change after release.
- List the files you will create and wait for go. This is the only approval step before the review.

## Steps

> TODO after scaffolding: once `scripts/new-component` exists, run it here and use the steps below only to check its output. Command: `<fill in>`.

1. **Files.**

   ```
   registry/components/<name>/
     spec.md
     <name>.tsx
     demo.tsx
     <name>.test.tsx
   content/docs/components/<name>.mdx
   ```

   Write `spec.md` first, using the `component-spec` skill, and carry on without stopping. Every file a user copies starts with the component's name, or `use-`, so two components never clash.

2. **Component file.** Follow the spec. Load the `butter-motion` skill before writing animation code. Follow `docs/code-standards.md`. The file must work when pasted into an app that has only `lib/butter-motion.ts` and `lib/utils.ts`: no imports from `src/`, no imports between component folders unless the docs page lists the other component as a file to copy.

3. **Demo.** Shows every state from the spec, with controls to force slow and failing paths.

4. **Tests.** One test for each status in the spec, plus presses while busy.

5. **Docs page.** Follow the `docs-voice` skill. Order: live demo, install (dependencies, then the files to copy), usage, props table, states, keyboard map, tokens, reduced-motion note. The frontmatter holds:
   - `category`: reuse one already used by another page.
   - `useWhen` and `avoidWhen`: copied from the spec. The nav and `llms.txt` are built from these.

## After

> TODO after scaffolding: fill in the real commands.
> - typecheck: `<fill in>`
> - lint: `<fill in>`
> - test: `<fill in>`

Run them, show the output, and hand over to the `done-check` skill. Don't call the component done here.
