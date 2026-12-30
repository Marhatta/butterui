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
- Think as the senior engineer who will paste it and as the person who will use it. List five to eight real use cases, what would annoy people on the hundredth use (phones, keyboard, undo, slow networks, long content), and which features are must have, nice to have or left out. "Is it useful enough?" in the `library-review` skill explains how. Put the short result in your proposal, so the choice is made before any code.
- Plan for every browser and for phones from the start. Say how each action works by touch, what moves on a phone in place of each hover effect (fill in the table under "Phones and touch" in the `butter-motion` skill), and which newer CSS or browser features need a fallback. "Does it work in every browser and on phones?" in the `library-review` skill has the list. The oldest versions we support are in `CONTRIBUTING.md`.
- For each hard part, such as a drag, a dropdown or a date picker, choose how to build it. Go down this list and stop at the first one that works:
  1. The browser, such as `<dialog>`. Check that our oldest browsers have it.
  2. The packages people already install: `motion`, `lucide-react`, `clsx` and `tailwind-merge`.
  3. Our own code, if it's small and we can test it fully.
  4. A new package, if the problem is hard and easy to get wrong.

  When you think a new package makes sense, say so in the proposal, even if nobody asked. "Would a package do this better?" in the `library-review` skill lists what to say. If none does, say that in one line. Never add one without a yes.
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
       <real-app>.tsx           real-world examples, also shown in /lab/<name>
   ```

   Keep it simple, like a shadcn/ui component: the smallest API that does the component's job well. Anything that is the app's job (network, offline, retry timing) stays out. Text that changes from one use to the next is a prop (`pendingLabel`, `successLabel`, `errorLabel` for status text). Fixed words are plain text in the file. No `words` object and no prop only for translation. Single responsibility: give each job its own file from the start (each component part, hook, helper and settings table), named for that job, with the main file re-exporting the parts. If people may want to style a piece inside the component (a badge, an icon tile), make it its own small component with `className`, passed in a prop that also accepts a plain value (see `DockBadge` in `components/dock/`). Explain every hard part (maths, a browser quirk, a non-obvious trick) with a short comment in plain words: what it does and why. No formula derivations or long examples. No `<part>ClassName` props or CSS-variable overrides. About 200 lines is a sign a file does too much. Code two components share goes in `components/shared/` (hooks in `components/shared/hooks/`, each with its own `use-*.test.ts`). Every file a user copies starts with the component's name, or `use-`, so two components never clash.

2. **Component file.** Load the `butter-motion` skill before writing animation code. Follow the code standards in `CONTRIBUTING.md`. The file must work when pasted into an app that has done the Installation setup (`components/butterui/butter-motion.ts`, `lib/utils.ts`, and `lucide-react`; its own hooks sit next to it, shared ones in `components/butterui/hooks/`): no imports from `src/`, no imports between component folders unless the docs page lists the other component as a file to copy.

3. **Demo.** Shows every state, with controls to force slow and failing paths. It also feeds `/lab/<name>`.

4. **Tests.**
   - `<name>.test.tsx`: one test for each status, plus presses while busy. Helpers are in `tests/helpers.ts`. Turn on Reduce Motion with `reducedMotion.on = true` from `tests/motion.ts`.
   - `<name>.browser.test.tsx`: axe in light and dark, focus ring, 44px tap area, reduced motion, high contrast. Helpers are in `tests/browser/helpers.ts`. Copy the async-button file as the model.

5. **Docs page.** Follow the `docs-voice` skill, and the section order under "Docs page" in `CONTRIBUTING.md`. Copy the layout of `components/async-button/docs.mdx`. In Get the code, the Manual tab links to Installation for the one-time setup, then lists the packages, the Files (the main file open, helper files folded) and the Shared hooks (folded), each saying where to save it under `components/butterui/`. Customization ends with a Text table: which text is a prop. Icons come from `lucide-react`. The frontmatter holds `title`, `description` and `status: new`. `<UseWhen>` comes right after the preview, one sentence each for `use` and `avoid`. List the page in `docs/meta.json`. List its files in a `registry.json` in the component's folder, like the other components have, and add that file to `include` in the `registry.json` at the root.

   **Phone preview.** Look at the component at 1000px and at 390px wide. If it changes shape, such as a panel that becomes a sheet, people on a laptop would never know, so show them:
   - Add `src/app/preview/<name>/page.tsx`: the component in a small app that fills a phone's screen. Copy `notification-inbox` there as the model.
   - Pass `phone` to the first `ComponentPreview` in `docs.mdx`. It adds a Desktop / Phone switch.
   - If something needs a finger, such as a swipe, say it in `phoneNote`. The frame runs on a laptop, so touch doesn't work in it.

   If it looks the same, or is only narrower, leave the switch out.

6. **Browsers and phones.** Before you hand over, open `/lab/<name>` in Chrome, Safari and Firefox, and at phone size with touch on. Tap, hold and slide on everything, and watch what moves. Go through "Does it work in every browser and on phones?" in the `library-review` skill and fix what fails. List what you couldn't check, such as a real phone, with short steps to try it.

## After

Run these and show the output:

- `pnpm typecheck`
- `pnpm lint`
- `pnpm test`
- `pnpm check:fresh` and `pnpm check:llms`

Then hand over to the `done-check` skill. Don't call the component done here.
