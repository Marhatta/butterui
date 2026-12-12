---
name: new-component
description: Create the files for a new ButterUI component after its spec.md is approved. Run only when someone asks for it by name.
disable-model-invocation: true
---

# New component

Adds one component: its folder and its docs page. Nothing else.

Takes the component name as the argument, in kebab-case: `/new-component async-button`.

## Preconditions

Stop and say which one fails if any of these is not true:

- `registry/components/<name>/spec.md` exists and the maintainer has approved it.
- No other component or docs page already uses the name. Published names never change, so a clash is a naming conversation, not a rename.
- The person you're working with has said go for this component in this session.

## Steps

> TODO after scaffolding: once `scripts/new-component` exists, run it here and use the steps below only to check its output. Command: `<fill in>`.

1. **List the files you'll create** and wait for go. That list is the whole change:

   ```
   registry/components/<name>/
     <name>.tsx
     use-<name>.ts      only if the spec's state machine is large
     demo.tsx
     <name>.test.tsx
   content/docs/components/<name>.mdx
   ```

2. **Component file.** Start from the spec's props type and state union. Load the `butter-motion` skill before writing animation code. Follow `docs/code-standards.md`. The file must work when pasted into an app that has only `lib/butter-motion.ts` and `lib/utils.ts`: no imports from `src/`, no imports between component folders unless the docs page lists the other component as a file to copy.

3. **Demo.** Shows every state from the spec, with controls to force slow and failing paths.

4. **Tests.** One test per state transition in the spec's table. Async: cancel, stale result, double submit, unmount mid-request.

5. **Docs page.** Follow the `docs-voice` skill. Order: live demo, install (dependencies, then the files to copy), usage, props table, states, keyboard map, tokens, reduced-motion note. The frontmatter holds:
   - `category`: reuse one already used by another page.
   - `useWhen` and `avoidWhen`: copied from the spec. The nav and `llms.txt` are built from these.

## After

> TODO after scaffolding: fill in the real commands.
> - typecheck: `<fill in>`
> - lint: `<fill in>`
> - test: `<fill in>`

Run them, show the output, and hand over to the `done-check` skill. Don't call the component done here.
