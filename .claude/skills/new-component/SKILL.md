---
name: new-component
description: Create the files for a new ButterUI component after its spec.md is approved. Run only when someone asks for it by name.
disable-model-invocation: true
---

# New component

Adds one component: its folder, its registry entry, its docs page and its index lines. Nothing else.

Takes the component name as the argument, in kebab-case: `/new-component async-button`.

## Preconditions

Stop and say which one fails if any of these is not true:

- `registry/components/<name>/spec.md` exists and the maintainer has approved it.
- The name doesn't already exist in the root `registry.json`. Published names never change, so a clash is a naming conversation, not a rename.
- The person you're working with has said go for this component in this session.

## Steps

> TODO after scaffolding: once `scripts/new-component` exists, run it here and use the steps below only to check its output. Command: `<fill in>`.

1. **List the files you'll create** and wait for go. That list is the whole change:

   ```
   registry/components/<name>/
     registry.json
     <name>.tsx
     use-<name>.ts      only if the spec's state machine is large
     demo.tsx
     <name>.test.tsx
   content/docs/components/<name>.mdx
   ```
   Plus one line in the root `registry.json` and one line in the `llms.txt` source.

2. **Registry entry** (`registry/components/<name>/registry.json`), shadcn registry item format:
   - `name`: the kebab-case name.
   - `type`: `registry:ui`.
   - `dependencies`: `motion` and anything the spec approved. Nothing else.
   - `registryDependencies`: our own items as `@butterui/<item>`. A bare name means shadcn's item, which is almost never what we want.
   - `files`: paths relative to this `registry.json`, each with a `target` under `components/butter/`.
   - `meta.useWhen` and `meta.avoidWhen`: copied from the spec.
   - `categories`: reuse ones already used in existing entries. Folders stay flat.

3. **Component file.** Start from the spec's props type and state union. Load the `butter-motion` skill before writing animation code. Follow `docs/code-standards.md`. The file must work when pasted into an app that has only `lib/butter-motion.ts` and `lib/utils.ts`: no imports from `src/`, no imports between component folders unless declared in `registryDependencies`.

4. **Demo.** Shows every state from the spec, with controls to force slow and failing paths.

5. **Tests.** One test per state transition in the spec's table. Async: cancel, stale result, double submit, unmount mid-request.

6. **Docs page.** Follow the `docs-voice` skill. Order: live demo, install (copy and CLI), usage, props table, states, keyboard map, tokens, reduced-motion note.

7. **Index lines.** Root `registry.json` gets one entry pointing to the item file. `llms.txt` gets one line: name, one-sentence purpose, `useWhen`.

## After

> TODO after scaffolding: fill in the real commands.
> - typecheck: `<fill in>`
> - lint: `<fill in>`
> - test: `<fill in>`
> - registry build: `<fill in>`

Run them, show the output, and hand over to the `done-check` skill. Don't call the component done here.
